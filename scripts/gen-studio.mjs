// Generates every Design (room) and Dress (guy) state image, plus the swatch thumbnails, from content/studio.json.
// Each state is an edit of its parent (one more slot filled), so the look stays consistent like Aesthetic / Cover Club.
// Usage: node scripts/gen-studio.mjs [--only room|brett|naird|callum|swatches]
// Skips files that already exist. Generated UUIDs are cached in art/studio-uuids.json so later levels can chain.
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { runware, download } from './runware.mjs';

const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : null;
const MODEL = 'google:nano-banana@2.1';
const OUT = 'public/media/studio';
const studio = JSON.parse(await readFile('content/studio.json', 'utf8'));
const refs = JSON.parse(await readFile('art/refs/uploaded.json', 'utf8'));
const uuidPath = 'art/studio-uuids.json';
const uuids = JSON.parse(await readFile(uuidPath, 'utf8').catch(() => '{}'));
const exists = (p) => access(p).then(() => true, () => false);
await mkdir(OUT, { recursive: true });
await mkdir('art/raw/studio', { recursive: true });

let saving = Promise.resolve();
const saveUuids = () => (saving = saving.then(() => writeFile(uuidPath, JSON.stringify(uuids, null, 2))));

async function infer(code, task, size = 'portrait') {
  const out = `${OUT}/${code}.webp`;
  if (uuids[code] && (await exists(out))) return uuids[code];
  const [r] = await runware([{ taskType: 'imageInference', numberResults: 1, outputFormat: 'JPG', ...task }]);
  const raw = `art/raw/studio/${code}.jpg`;
  await download(r.imageURL, raw);
  const scale = size === 'square' ? 'scale=256:256' : 'scale=720:-2';
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-vf', scale, '-c:v', 'libwebp', '-quality', '74', out]);
  uuids[code] = r.imageUUID;
  await saveUuids();
  console.log('ok', code);
  return r.imageUUID;
}

/** All codes for a 3-slot tree, grouped by depth: '000' | 'x00' | 'xy0' | 'xyz'. */
function levels() {
  const L = [['000'], [], [], []];
  for (let a = 1; a <= 3; a++) {
    L[1].push(`${a}00`);
    for (let b = 1; b <= 3; b++) {
      L[2].push(`${a}${b}0`);
      for (let c = 1; c <= 3; c++) L[3].push(`${a}${b}${c}`);
    }
  }
  return L;
}
const parentOf = (d) => (d[2] !== '0' ? `${d[0]}${d[1]}0` : d[1] !== '0' ? `${d[0]}00` : '000');
const changedSlot = (d) => (d[2] !== '0' ? 2 : d[1] !== '0' ? 1 : 0);

async function pool(items, n, fn) {
  const q = [...items];
  const failed = [];
  await Promise.all(Array.from({ length: n }, async () => {
    while (q.length) {
      const it = q.shift();
      for (let attempt = 0; ; attempt++) {
        try { await fn(it); break; } catch (e) {
          if (attempt >= 1) { failed.push(it); console.error('FAIL', it, String(e).slice(0, 300)); break; }
        }
      }
    }
  }));
  return failed;
}

async function tree({ prefix, slots, base, editPrompt, extraRefs = [] }) {
  const L = levels();
  await infer(`${prefix}000`, base);
  const failed = [];
  for (let depth = 1; depth <= 3; depth++) {
    failed.push(...(await pool(L[depth], 6, async (d) => {
      const parent = uuids[`${prefix}${parentOf(d)}`];
      if (!parent) throw new Error(`no parent for ${d}`);
      const slot = slots[changedSlot(d)];
      const opt = slot.options[Number(d[changedSlot(d)]) - 1];
      await infer(`${prefix}${d}`, {
        model: MODEL, width: 768, height: 1376,
        referenceImages: [parent, ...extraRefs],
        positivePrompt: editPrompt(slot, opt),
      });
    })));
  }
  return failed;
}

const want = (k) => !only || only.includes(k);
const failed = [];

if (want('room')) {
  const r = studio.room;
  failed.push(...(await tree({
    prefix: 'RM.',
    slots: r.slots,
    base: { model: MODEL, width: 768, height: 1376, positivePrompt: r.clayPrompt },
    editPrompt: (slot, opt) =>
      `Edit this image. Change ONLY the ${slot.label.toLowerCase()} to ${opt.desc}. ` +
      `Keep the camera, composition, lighting and every other object exactly the same, including anything that is still untextured grey clay. ` +
      `Photoreal interior design render. No people, no text.`,
  })));
}

const POSE = 'Full-body fashion portrait, standing relaxed facing the camera, head to shoes in frame, portrait composition.';
for (const [guy, d] of Object.entries(studio.dress)) {
  if (!want(guy)) continue;
  const ref = refs[guy];
  failed.push(...(await tree({
    prefix: `DR.${d.code}.`,
    slots: d.slots,
    extraRefs: [ref],
    base: {
      model: MODEL, width: 768, height: 1376, referenceImages: [ref],
      positivePrompt:
        `Photoreal editorial photo of the man in the reference image. ${POSE} ` +
        `He wears a plain stone-grey crew-neck t-shirt, plain grey trousers and plain grey sneakers, no jacket, no accessories. ` +
        `Background: ${d.backdrop}. Soft cinematic light, teal-and-amber grade. No text, no logos.`,
    },
    editPrompt: (slot, opt) =>
      `Edit the first image. The man is the same person as in the second image. Change ONLY his ${slot.label.toLowerCase()}: he now wears ${opt.desc}. ` +
      `Keep his face, hair, pose, the rest of his outfit, the background, framing and lighting exactly the same. ${POSE} No text.`,
  })));
}

if (want('swatches')) {
  const jobs = [];
  for (const s of studio.room.slots) for (const o of s.options)
    jobs.push({ code: `SW.R.${s.id}.${o.id}`, prompt: `Interior design material swatch: ${o.desc}. Close-up product shot on a plain soft background, centred, studio light.` });
  for (const [, d] of Object.entries(studio.dress)) for (const s of d.slots) for (const o of s.options)
    jobs.push({ code: `SW.${d.code}.${s.id}.${o.id}`, prompt: `Fashion e-commerce flat lay of ${o.desc.replace(/, worn open$/, '')}, menswear, single item centred on a plain warm grey background, studio light, no person, no text.` });
  failed.push(...(await pool(jobs, 6, (j) =>
    infer(j.code, { model: 'runware:100@1', width: 512, height: 512, steps: 4, positivePrompt: j.prompt }, 'square'),
  )).map((j) => j.code));
}

await saving;
if (failed.length) { console.error('Failed:', failed.join(',')); process.exitCode = 1; }
else console.log('all done');
