// Generates music beds and voice clips through Runware into public/audio/.
// Usage: node scripts/gen-audio.mjs [--force] [--only id,id]
import { readFile, mkdir, access, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { runware, runwareWait } from './runware.mjs';
// Audio is returned inline (base64): the am.runware.ai download host may not be reachable.
const save = (r, path) => writeFile(path, Buffer.from(r.audioBase64Data, 'base64'));

const args = process.argv.slice(2);
const force = args.includes('--force');
const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : null;
const m = JSON.parse(await readFile('content/audio-manifest.json', 'utf8'));
const shards = JSON.parse(await readFile('content/shards.json', 'utf8'));
const exists = (p) => access(p).then(() => true, () => false);
await mkdir('public/audio', { recursive: true });
await mkdir('art/raw-audio', { recursive: true });
const ff = (a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a]);

async function tts(voice, text, out) {
  const [r] = await runware([{ taskType: 'audioInference', model: 'minimax:speech@2.8', speech: { text, voice }, outputType: 'base64Data' }]);
  await save(r, out);
}

const jobs = [];
for (const t of m.music) jobs.push({ id: t.id, run: async () => {
  const raw = `art/raw-audio/music-${t.id}.mp3`;
  const r = await runwareWait({ taskType: 'audioInference', model: 'minimax:music@2.6', positivePrompt: t.prompt, settings: { instrumental: true }, outputType: 'base64Data' });
  await save(r, raw);
  // gentle fades so the loop point is soft; mono-compatible stereo at 96k for mobile
  const dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raw]).toString());
  ff(['-i', raw, '-af', `afade=t=in:d=2,afade=t=out:st=${Math.max(0, dur - 3)}:d=3,loudnorm=I=-24:TP=-3`, '-b:a', '96k', `public/audio/music-${t.id}.mp3`]);
}});
for (const c of m.clips) jobs.push({ id: c.id, run: async () => {
  const parts = [];
  for (const [i, p] of c.parts.entries()) { const f = `art/raw-audio/${c.id}-${i}.mp3`; await tts(m.voices[p.voice], p.text, f); parts.push(f); }
  const inputs = parts.flatMap((f) => ['-i', f]);
  const concat = `${parts.map((_, i) => `[${i}:a]`).join('')}concat=n=${parts.length}:v=0:a=1[a]`;
  const fx = c.fx === 'radio'
    ? `${concat};[a]highpass=f=500,lowpass=f=2800,acrusher=bits=10:mix=0.25,volume=1.6[v];anoisesrc=c=pink:a=0.035[n];[v][n]amix=inputs=2:duration=first[o]`
    : `${concat};[a]highpass=f=80,acompressor,loudnorm=I=-18[o]`;
  ff([...inputs, '-filter_complex', fx, '-map', '[o]', '-ac', '1', '-b:a', '64k', `public/audio/${c.id}.mp3`]);
}});
for (const s of shards) if (s.media.audio) jobs.push({ id: s.media.audio, run: async () => {
  const raw = `art/raw-audio/${s.media.audio}.mp3`;
  await tts(m.voices[s.guy], s.voiceText, raw);
  ff(['-i', raw, '-af', 'aecho=0.8:0.5:40:0.15,loudnorm=I=-18', '-ac', '1', '-b:a', '64k', `public/audio/${s.media.audio}.mp3`]);
}});

const out = (j) => (m.music.some((t) => t.id === j.id) ? `public/audio/music-${j.id}.mp3` : `public/audio/${j.id}.mp3`);
const todo = [];
for (const j of jobs) {
  if (only && !only.includes(j.id)) continue;
  if (!force && (await exists(out(j)))) continue;
  todo.push(j);
}
console.log(`${todo.length} audio jobs`);
const failed = [];
await Promise.all(Array.from({ length: 3 }, async () => {
  while (todo.length) { const j = todo.shift(); try { await j.run(); console.log('ok', j.id); } catch (e) { failed.push(j.id); console.error('FAIL', j.id, String(e).slice(0, 300)); } }
}));
if (failed.length) { console.error('Failed:', failed.join(',')); process.exitCode = 1; }
