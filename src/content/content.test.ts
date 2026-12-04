import { describe, expect, it } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { missions, shards, crossCheck, walkSteps, manifest } from '.';
import type { Step, ChoiceOption } from './schema';

it('all content files validate and cross-reference cleanly', () => {
  expect(crossCheck()).toEqual([]);
});

it('every shot in the manifest has art (or will fall back to a placeholder)', () => {
  const missing = manifest.shots.filter((s) => s.group !== 'app' && !existsSync(`public/media/${s.code}.webp`)).map((s) => s.code);
  expect(missing).toEqual([]);
});

it('every audio and video file referenced exists', () => {
  const audio = new Set<string>();
  for (const m of missions) for (const sc of m.scenes) for (const st of walkSteps(sc.steps)) if (st.kind === 'evidence') for (const c of st.clues) if (c.audio) audio.add(c.audio);
  for (const s of shards) if (s.media.audio) audio.add(s.media.audio);
  for (const a of audio) expect(existsSync(`public/audio/${a}.mp3`), a).toBe(true);
  for (const s of shards) if (s.media.video) expect(existsSync(`public/video/${s.media.video}.mp4`)).toBe(true);
  for (const id of ['theme', 'investigation', 'underworld', 'tender', 'tension']) expect(existsSync(`public/audio/music-${id}.mp3`), id).toBe(true);
});

it('shard pool is 36: 12 per guy, 8 common, 3 rare, 1 super rare', () => {
  expect(shards.length).toBe(36);
});

/**
 * Every choice and interest value from "The Memory Thief: Act One Mission Scripts" (Dec 4, 2026),
 * with M1's ending reworked per the owner's notes (Nia realises it's Naird; what does she tell Brett?).
 * Format: choiceId: [[option text, interest, flags, bonus]]
 */
const SCRIPT_DOC: Record<string, [string, Record<string, number>, string[], Record<string, number>][]> = {
  'm1.c1': [['What did I say?', { brett: 2 }, [], {}], ['Cold coffee is a crime, Bravetongue.', { brett: 3 }, [], {}], ['Coming.', { brett: 1 }, [], {}]],
  'm1.c2': [['No. Just checking you\'re real.', { brett: 3 }, ['honest'], {}], ['Yes. Left side.', { brett: 2 }, [], {}]],
  'm1.c3': [['A Crude dealer. Naird the Eye, in the Bronx.', { brett: 3 }, [], { credits: 100 }], ['Someone with witch magic. Somewhere in the Bronx.', {}, ['hid_naird'], {}]],
  'm1.c4': [['I\'ve... bought from him.', { brett: 2 }, ['told_brett'], {}], ['Everyone in the Guard knows his name.', {}, ['hid_naird'], {}]],
  'm2.c1': [['Deal.', { brett: 1 }, [], {}], ['You\'d start a war for me?', { brett: 2 }, [], {}]],
  'm2.c2': [['I work with one.', {}, [], {}], ['I\'m here for Naird.', {}, [], {}]],
  'm2.c3': [['Neither. Somebody robbed the Brooklyn Bank.', { naird: 1 }, [], {}], ['Bit of both.', { naird: 3 }, ['flirt_naird'], {}], ['Don\'t call me that.', { naird: 2 }, [], {}]],
  'm2.c4': [['You didn\'t steal it. But you know who bought it.', { naird: 3 }, [], { soul: 20 }], ['You\'re lying.', { naird: 1 }, [], {}]],
  'm2.c5': [['Drink it.', { naird: 2 }, ['drank_crude'], {}], ['Push it back.', { naird: 1 }, [], {}]],
  'm2.c6': [['What do you know about my father?', {}, [], {}], ['Why are you helping me?', { naird: 3 }, [], {}]],
  'm3.c1': [['A witch named Naird knows who bought the residue.', {}, [], {}], ['Father, what does the Guard actually protect?', {}, ['asked_father'], {}]],
  'm3.c2': [['Say nothing.', {}, [], {}], ['Yes, Mayor.', { brett: 2 }, [], {}]],
  'm3.c3': [['He\'s wrong about you too.', { brett: 3 }, [], {}], ['Then help me prove it.', { brett: 2 }, [], {}]],
  'm3.c4': [['Go tonight with Brett.', { brett: 2 }, ['rogue_together'], {}], ['Go alone, Brett on lookout.', {}, ['rogue_alone'], {}]],
  'm3.c5': [['Where would Blackhood hide a stolen memory?', { callum: 2 }, [], {}], ['Do you think he\'s right?', { callum: 3 }, ['challenged_callum'], {}]],
  'm3.c6': [['I need your help.', { callum: 2 }, [], {}], ['I think I know you.', { callum: 3 }, ['told_callum'], {}]],
};

describe('missions match the script doc', () => {
  const found: Record<string, ChoiceOption[]> = {};
  for (const m of missions) for (const sc of m.scenes) for (const st of walkSteps(sc.steps) as Generator<Step>) if (st.kind === 'choice' || st.kind === 'deduction') found[st.id] = st.options;

  it('has exactly the choices in the doc', () => {
    expect(Object.keys(found).sort()).toEqual(Object.keys(SCRIPT_DOC).sort());
  });
  for (const [id, expected] of Object.entries(SCRIPT_DOC)) {
    it(`${id} options, interest, flags and bonuses`, () => {
      const opts = found[id];
      expect(opts.map((o) => o.text)).toEqual(expected.map((e) => e[0]));
      opts.forEach((o, i) => {
        expect(o.interest ?? {}).toEqual(expected[i][1]);
        expect(o.flags ?? []).toEqual(expected[i][2]);
        expect(o.bonus ?? {}).toEqual(expected[i][3]);
      });
    });
  }

  it('rewards and free shard guys match', () => {
    expect(missions.map((m) => [m.id, m.rewards])).toEqual([
      ['m1', { credits: 300, soul: 0, freeShardGuy: 'brett' }],
      ['m2', { credits: 0, soul: 40, freeShardGuy: 'naird' }],
      ['m3', { credits: 200, soul: 40, freeShardGuy: 'callum' }],
    ]);
  });

  it('key lines from the doc are present verbatim', () => {
    const all = JSON.stringify(missions);
    for (const line of [
      "You up? I brought coffee. It's cold. I'm outside.",
      'Twelve hours ago I remembered kissing him. He doesn\'t remember anything.',
      'Nothing taken. Nothing! Well. Almost nothing.',
      'Memory Guard. In my bar. Without a warrant. That\'s either brave or lonely.',
      'Here\'s free advice, Guard. Before you chase thieves, ask your daddy what you\'re really guarding.',
      'You were given one task because it was the only task you could not ruin. A Mateless girl and an elf who confuses honor with usefulness.',
      '...which is why the Unthreaded will always win the argument, even if they lose the war. Questions?',
      'He wrote it. Or someone with his hand did.',
    ]) expect(all.includes(JSON.stringify(line).slice(1, -1)), line).toBe(true);
  });
});

it('the media manifest lists every shot used by the scripts', () => {
  const raw = readFileSync('content/media-manifest.json', 'utf8');
  for (const code of ['M1.01', 'M1.02', 'M1.03', 'M1.04', 'M2.01', 'M2.02', 'M2.03', 'M2.04', 'M2.05', 'M3.01', 'M3.02', 'M3.03', 'M3.04', 'M3.05', 'M3.06', 'M3.07']) expect(raw).toContain(`"${code}"`);
});
