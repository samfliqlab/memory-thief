import { readFile, writeFile, readdir } from 'node:fs/promises';
import { runware } from './runware.mjs';
const out = {};
for (const f of await readdir('art/refs')) {
  if (!f.endsWith('.webp')) continue;
  const b64 = (await readFile(`art/refs/${f}`)).toString('base64');
  const [r] = await runware([{ taskType: 'imageUpload', image: `data:image/webp;base64,${b64}` }]);
  out[f.replace('.webp', '')] = r.imageUUID;
}
await writeFile('art/refs/uploaded.json', JSON.stringify(out, null, 2));
console.log(out);
