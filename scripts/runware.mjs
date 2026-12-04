// Minimal Runware client. Reads RUNWARE_API_KEY from the environment.
// In the Claude cloud environment the proxy injects the key, so any value works there.
import { randomUUID } from 'node:crypto';

const KEY = process.env.RUNWARE_API_KEY || 'proxy-injected';

export async function runware(tasks, { retries = 3 } = {}) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch('https://api.runware.ai/v1', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
      body: JSON.stringify(tasks.map((t) => ({ taskUUID: randomUUID(), ...t }))),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok && !json.errors?.length) return json.data;
    if (attempt >= retries) throw new Error(`Runware ${res.status}: ${JSON.stringify(json.errors ?? json).slice(0, 800)}`);
    await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
  }
}

export async function download(url, path) {
  const { writeFile } = await import('node:fs/promises');
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download ${res.status} ${url}`);
  await writeFile(path, Buffer.from(await res.arrayBuffer()));
}

/** Some tasks (e.g. music) return status "processing"; poll getResponse until done. */
export async function runwareWait(task, { timeoutMs = 600_000 } = {}) {
  const [first] = await runware([{ ...task, deliveryMethod: 'async' }]);
  const hasOutput = (x) => x.audioBase64Data || x.audioURL || x.imageURL || x.videoURL;
  if (hasOutput(first)) return first;
  const id = first.taskUUID;
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    await new Promise((r) => setTimeout(r, 5000));
    const res = await runware([{ taskType: 'getResponse', taskUUID: id }]);
    const done = res.find((x) => x.taskUUID === id && hasOutput(x));
    if (done) return done;
  }
  throw new Error(`timeout waiting for ${id}`);
}
