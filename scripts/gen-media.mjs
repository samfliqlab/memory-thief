// Generates draft art for every shot in content/media-manifest.json through Runware.
// Usage: node scripts/gen-media.mjs [--force] [--only CODE,CODE] [--group shard]
// Needs RUNWARE_API_KEY (in the Claude cloud environment the proxy supplies it).
// Skips any shot whose public/media/<code>.webp already exists, so re-running fills gaps.
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { runware, download } from './runware.mjs';

const args = process.argv.slice(2);
const force = args.includes('--force');
const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : null;
const group = args.includes('--group') ? args[args.indexOf('--group') + 1] : null;
const MODEL = 'google:nano-banana@2.1';
const SIZES = { portrait: [768, 1376], square: [1024, 1024] };

const manifest = JSON.parse(await readFile('content/media-manifest.json', 'utf8'));
const refsPath = 'art/refs/uploaded.json';
const refs = JSON.parse(await readFile(refsPath, 'utf8'));

async function ensureRef(name, file) {
  if (refs[name]) return refs[name];
  const b64 = (await readFile(file)).toString('base64');
  const mime = file.endsWith('.webp') ? 'image/webp' : 'image/jpeg';
  const [r] = await runware([{ taskType: 'imageUpload', image: `data:${mime};base64,${b64}` }]);
  refs[name] = r.imageUUID;
  await writeFile(refsPath, JSON.stringify(refs, null, 2));
  return r.imageUUID;
}
const exists = (p) => access(p).then(() => true, () => false);

await mkdir('public/media', { recursive: true });
await mkdir('art/raw', { recursive: true });
const todo = [];
for (const shot of manifest.shots) {
  if (only && !only.includes(shot.code)) continue;
  if (group && shot.group !== group) continue;
  if (shot.group === 'app' && !only) continue; // app icon is made once into public/icon-*.png
  if (!force && (await exists(`public/media/${shot.code}.webp`))) continue;
  todo.push(shot);
}
console.log(`${todo.length} shots to generate`);

async function gen(shot) {
  const referenceImages = [];
  for (const g of shot.refs) referenceImages.push(await ensureRef(g, `art/refs/${g}.webp`));
  for (const s of shot.sceneRefs) referenceImages.push(await ensureRef(`scene:${s}`, `art/scene-refs/${s}.jpg`));
  const [width, height] = SIZES[shot.size] ?? SIZES.portrait;
  const task = {
    taskType: 'imageInference', model: MODEL, width, height, numberResults: 1, outputFormat: 'JPG',
    positivePrompt: `${manifest.style}\n\n${shot.prompt}`,
  };
  if (referenceImages.length) task.referenceImages = referenceImages;
  const [r] = await runware([task]);
  const raw = `art/raw/${shot.code}.jpg`;
  await download(r.imageURL, raw);
  const scale = shot.size === 'square' ? 'scale=720:720' : 'scale=720:-2';
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-vf', scale, '-c:v', 'libwebp', '-quality', '74', `public/media/${shot.code}.webp`]);
  console.log('ok', shot.code);
}

const queue = [...todo];
const failed = [];
await Promise.all(Array.from({ length: 4 }, async () => {
  while (queue.length) {
    const shot = queue.shift();
    try { await gen(shot); } catch (e) { failed.push(shot.code); console.error('FAIL', shot.code, String(e).slice(0, 300)); }
  }
}));
if (failed.length) { console.error('Failed:', failed.join(',')); process.exitCode = 1; }
