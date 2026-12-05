// Exports every line of player-facing text to docs/script.md for editing.
// Usage: node scripts/export-script.mjs
// IDs in [brackets] map each block back to its content file, so edits can be applied line by line.
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const j = async (p) => JSON.parse(await readFile(p, 'utf8'));
const chars = await j('content/characters.json');
const missions = await Promise.all(['m1', 'm2', 'm3'].map((m) => j(`content/missions/${m}.json`)));
const safehouse = await j('content/safehouse.json');
const prologue = await j('content/prologue.json');
const contacts = await j('content/phone/contacts.json');
const idle = await j('content/phone/idle.json');
const small = await j('content/phone/smalltalk.json');
const hints = await j('content/hints.json');
const shards = await j('content/shards.json');
const speakeasy = await j('content/speakeasy.json');
const studio = await j('content/studio.json');

const out = [];
const w = (s = '') => out.push(s);
const NAME = { nia: 'Nia', nia_inner: 'Your thoughts', narration: 'Narration' };
const who = (id) => NAME[id] ?? (id === 'allan' ? 'Your Dad (Allan)' : chars[id]?.short ?? id);
const q = (t) => String(t).replace(/\n/g, ' / ');

function effects(o) {
  const e = [];
  for (const [g, n] of Object.entries(o.interest ?? {})) e.push(`${chars[g].short} ${n < 0 ? "−" + -n : "+" + n}`);
  if (o.bonus?.credits) e.push(`+${o.bonus.credits} credits`);
  if (o.bonus?.soul) e.push(`+${o.bonus.soul} soul`);
  for (const f of o.flags ?? []) e.push(`sets ${f}`);
  if (o.correct) e.push('correct');
  if (o.goto) e.push(`→ ${o.goto}`);
  return e.length ? `  _(${e.join(', ')})_` : '';
}

function clue(c, pad) {
  w(`${pad}- Clue: **${c.title}** [clue ${c.id}]`);
  for (const l of c.lines ?? []) w(`${pad}    - \`${l}\``);
  if (c.transcript) w(`${pad}    - Transcript: ${q(c.transcript)}`);
  if (c.profile) w(`${pad}    - Profile: @${c.profile.handle} · ${c.profile.name} · “${c.profile.bio}”`);
  for (const p of c.posts ?? []) w(`${pad}    - Post: ${q(p.caption)}`);
  for (const r of c.reply ?? []) w(`${pad}    - **${who(r.from)}:** ${q(r.text)}`);
  if (c.reveal) w(`${pad}    - Case note: ${q(c.reveal)}`);
}

function steps(list, pad = '') {
  for (const s of list) {
    switch (s.kind) {
      case 'line': w(`${pad}- **${who(s.who)}:** ${q(s.text)}`); break;
      case 'msg': w(`${pad}- Text, **${who(s.from)}:** ${q(s.text)}`); break;
      case 'voice': w(`${pad}- Voice note, **${who(s.from)}:** ${q(s.text)}`); break;
      case 'photo': w(`${pad}- Photo from **${who(s.from)}**${s.caption ? `: ${q(s.caption)}` : ''}`); break;
      case 'radio': w(`${pad}- Radio: ${q(s.text)}`); break;
      case 'notif': w(`${pad}- Notification, **${who(s.from)}:** ${q(s.text)}${s.replyText ? `\n${pad}  - **Nia replies:** ${q(s.replyText)}` : ''}`); break;
      case 'note': w(`${pad}- Case note: ${q(s.text)}`); break;
      case 'lockscreen': w(`${pad}- _(Lock screen ${s.time}, ${s.countdown} left)_`); break;
      case 'bg': w(`${pad}- _[image ${s.shot === '@room' ? 'the safe house as the player designed it' : s.shot}]_`); break;
      case 'zoom': w(`${pad}- _(push in on the front door: ${s.shot} → ${s.to})_`); break;
      case 'design': w(`${pad}- _(player designs the safe house: wall, floor, sofa, all free)_`); break;
      case 'countdown': w(`${pad}- _(countdown ${s.value})_`); break;
      case 'unlock': w(`${pad}- _(unlocks ${s.feature})_`); break;
      case 'surge': w(`${pad}- _(memory surge: ${chars[s.guy].short})_`); break;
      case 'end': w(`${pad}- _(end${s.actEnd ? ' of Act One' : ''})_`); break;
      case 'evidence': w(`${pad}- **Evidence:** ${s.prompt} [${s.id}]`); for (const c of s.clues) clue(c, pad + '  '); break;
      case 'exhibit': w(`${pad}- **${s.prompt ?? 'Show'}:**`); clue(s.clue, pad + '  '); break;
      case 'imagePick': w(`${pad}- **Pick:** ${s.prompt} [${s.id}]`); for (const o of s.options) w(`${pad}  - ${o.label}`); break;
      case 'if':
        w(`${pad}- **If ${s.flag}:**`); steps(s.then, pad + '  ');
        if (s.else) { w(`${pad}- **Otherwise:**`); steps(s.else, pad + '  '); }
        break;
      case 'choice': case 'deduction': case 'present': {
        const label = { choice: 'Choice', deduction: 'Deduction', present: 'Show in any order' }[s.kind];
        w(`${pad}- **${label}** [${s.id}]${s.prompt ? `: ${s.prompt}` : ''}`);
        for (const o of s.options) {
          w(`${pad}  - **${o.id}.** “${q(o.text)}”${effects(o)}`);
          if (o.reply) w(`${pad}    - **${who(o.reply.from)}:** ${q(o.reply.text)}`);
          if (o.then) steps(o.then, pad + '    ');
        }
        break;
      }
      default: w(`${pad}- _(${s.kind})_`);
    }
  }
}

w('# The Memory Thief: Act One script');
w();
w('Exported from the game content. Edit any text in place and send the file back: the IDs in [brackets] tell me where each line lives. Italic notes in _(brackets)_ are game effects, not text.');
w();
w('Speakers: **Nia** = what she says, **Your thoughts** = Nia\'s inner voice (tagged "Your thoughts..." in game), **Narration** = scene text.');
w();

w('## Prologue');
w();
prologue.lines.forEach((l, i) => w(`${i + 1}. ${l}`));
w();
w(`Last words left on screen: “${prologue.keep}”`);
w();
w('_(Then the pilot plays, then Mission 1.)_');
w();

for (const m of missions) {
  w(`## ${m.title} [${m.id}]`);
  w();
  if (m.goal) w(`**Card:** ${m.goal}`);
  if (m.setup) {
    w(`**Briefing, where:** ${m.setup.where}`);
    for (const p of m.setup.situation) w(`- ${p}`);
  }
  if (m.caseProgress) w(`**Case progress after:** ${m.caseProgress}`);
  if (hints.missions[m.id]) w(`**Memory hint:** ${hints.missions[m.id]}`);
  w();
  for (const sc of m.scenes) {
    w(`### ${sc.title ?? sc.id} [${sc.id}] · ${sc.mode === 'phone' ? 'phone' : 'story'}`);
    if (hints.scenes[sc.id]) w(`_Memory hint: ${hints.scenes[sc.id]}_`);
    w();
    steps(sc.steps);
    w();
  }
}

w('## Safe house visits');
w();
for (const [g, inv] of Object.entries(safehouse.invites)) {
  w(`### ${inv.title} [${inv.id}]`);
  w();
  for (const sc of inv.scenes) steps(sc.steps);
  w();
}

w('## Phone');
w();
w('### Messages already on the phone [contacts.seed]');
for (const m of contacts.seed) w(`- **${m.contactName ?? who(m.from)}** (${m.ts}): ${q(m.text)}`);
w();
w('### Scanner [contacts.radio]');
for (const r of contacts.radio) w(`- **${r.title}:** ${q(r.transcript)}`);
w();
w('### Texts between missions [idle]');
for (const m of idle.messages) w(`- After ${m.after}, **${who(m.from)}:** ${q(m.text)} [${m.id}]`);
w();
w('### Side chat: he texts first [smalltalk]');
w(`_(A new one every ${small.cooldownMinutes} minutes. Flavour only.)_`);
for (const g of ['brett', 'naird', 'callum']) {
  w();
  w(`#### ${chars[g].short}`);
  for (const ex of small[g]) {
    w(`- **${chars[g].short}:** ${q(ex.them)} [${ex.id}]`);
    for (const o of ex.options) w(`  - “${q(o.text)}” → **${chars[g].short}:** ${q(o.reply)}`);
  }
}
w();
w('### Side chat: Nia texts first [smalltalk.starters]');
for (const g of ['brett', 'naird', 'callum']) {
  w();
  w(`#### ${chars[g].short}`);
  for (const st of small.starters[g]) {
    w(`- [${st.id}]`);
    for (const o of st.options) w(`  - “${q(o.text)}” → **${chars[g].short}:** ${q(o.reply)}`);
  }
}
w();

w('## The Underworld speakeasy');
w();
for (const g of speakeasy.greetings) w(`- ${g}`);
w(`- ${speakeasy.firstFree}`);
w();

w('## Memory shards');
w();
for (const g of ['brett', 'naird', 'callum']) {
  w(`### ${chars[g].short}`);
  w();
  for (const s of (shards.shards ?? shards).filter((x) => x.guy === g)) {
    w(`- **${s.title}** (${s.tier === 'superRare' ? 'Super Rare' : s.tier}) [${s.id}]`);
    if (s.line) w(`  - ${q(s.line)}`);
    if (s.voiceText) w(`  - Voice: ${q(s.voiceText)}`);
  }
  w();
}

w('## Design & Dress names');
w();
for (const sl of studio.room.slots) w(`- **Room ${sl.label}:** ${sl.options.map((o) => o.label).join(' · ')}`);
for (const [g, d] of Object.entries(studio.dress)) for (const sl of d.slots) w(`- **${chars[g].short} ${sl.label}:** ${sl.options.map((o) => o.label).join(' · ')}`);
w();

w('## The Memory says (help hints)');
w();
w('### By step');
for (const [k, v] of Object.entries(hints.steps)) w(`- **${k}:** ${v}`);
w();
w('### By screen');
for (const [k, v] of Object.entries(hints.screens)) w(`- **${k}:** ${v}`);
w();

await mkdir('docs', { recursive: true });
await writeFile('docs/script.md', out.join('\n'));
console.log(`docs/script.md: ${out.length} lines`);
