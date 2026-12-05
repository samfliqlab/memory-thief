import { describe, expect, it } from 'vitest';
import { missions, inviteScripts, shards } from '../content';
import { newSave, type Save } from '../state/save';
import { commonBonus, missionPerks, mulberry32 } from '../gacha/gacha';
import * as R from './runner';

/** Play a script to the end, choosing with `pick`. Returns the final save and every step seen. */
function play(save: Save, id: string, pick: (opts: string[], tried: string[]) => string, reload = false, started = false) {
  let s = started ? save : R.startScript(save, id).save;
  const seen: string[] = [];
  const rng = mulberry32(3);
  for (let guard = 0; guard < 2000; guard++) {
    if (reload) s = JSON.parse(JSON.stringify(s)); // every step survives a reload
    if (s.pendingFree) { s = R.keepFree(s).save; continue; }
    const step = R.currentStep(s);
    if (!step || step.kind === 'end') return { save: R.finishScript(s).save, seen, endStep: step };
    seen.push(step.kind);
    switch (step.kind) {
      case 'choice': case 'deduction': case 'present': {
        const tried = s.run!.tried[step.id] ?? [];
        s = R.choose(s, pick(step.options.map((o) => o.id).filter((o) => !tried.includes(o)), tried)).save;
        break;
      }
      case 'evidence': for (const c of step.clues) s = R.openClue(s, c.id).save; expect(R.evidenceDone(s)).toBe(true); s = R.next(s).save; break;
      case 'imagePick': s = R.pickImage(s, step.options[0].id).save; break;
      case 'surge': s = R.beginSurge(s, rng).save; break;
      default: s = R.next(s).save;
    }
  }
  throw new Error(`dead end in ${id}`);
}

const first = (o: string[]) => o[0];
const last = (o: string[]) => o[o.length - 1];

describe('missions play end to end with no dead ends', () => {
  for (const m of missions) {
    for (const [name, pick] of [['first options', first], ['last options', last]] as const) {
      it(`${m.id} (${name})`, () => {
        const r = play(newSave(0, 'p'), m.id, pick);
        expect(r.save.run).toBeNull();
        expect(r.save.missions[m.id].completedAt).toBeTruthy();
        expect(r.seen).toContain('surge');
      });
    }
  }
  for (const [g, script] of Object.entries(inviteScripts)) {
    it(`safe house invite ${g}`, () => {
      const r = play(newSave(0, 'p'), script.id, first);
      expect(r.save.safehouse.lastInvite[g as 'brett']).toBeTruthy();
    });
  }
});

describe('the free shard', () => {
  it('is always the mission guy', () => {
    for (const m of missions) {
      for (let seed = 0; seed < 30; seed++) {
        let s = R.startScript(newSave(0, 'p'), m.id).save;
        while (R.currentStep(s)?.kind !== 'surge') {
          const step = R.currentStep(s)!;
          if (step.kind === 'present') s = R.choose(s, step.options.find((o) => !(s.run!.tried[step.id] ?? []).includes(o.id))!.id).save;
          else if (step.kind === 'choice' || step.kind === 'deduction') s = R.choose(s, step.options.find((o) => o.correct)?.id ?? step.options[0].id).save;
          else if (step.kind === 'evidence') { for (const c of step.clues) s = R.openClue(s, c.id).save; s = R.next(s).save; }
          else if (step.kind === 'imagePick') s = R.pickImage(s, step.options[0].id).save;
          else s = R.next(s).save;
        }
        s = R.beginSurge(s, mulberry32(seed)).save;
        const pf = s.pendingFree!;
        expect(pf.guy).toBe(m.rewards.freeShardGuy);
        expect(pf.shardId.startsWith(`s${m.lead[0]}`)).toBe(true);
        const before = s.pity;
        s = R.rerollFree(s, mulberry32(seed + 100)).save;
        expect(s.pendingFree!.guy).toBe(m.lead);
        expect(s.pity).toEqual(before);
      }
    }
  });
});

describe('save and resume', () => {
  it('reloading after every step resumes at the same step (m1, m2, m3)', () => {
    let save = newSave(0, 'p');
    for (const m of missions) save = play(save, m.id, first, true).save;
    expect(save.actComplete).toBe(true);
  });
});

/** Credits the M1 free shard pays: its mission multiplier, or (a new common) its one-time flat bonus. */
const perkCredits = (s: Save) =>
  missionPerks(s.owned, 'brett', shards, { credits: 300, soul: 0 }).reduce((a, p) => a + p.amount, 0) +
  commonBonus(Object.keys(s.owned).map((id) => ({ shard: shards.find((x) => x.id === id)!, isNew: true }))).reduce((a, p) => a + p.amount, 0);

describe('choices, flags and rewards', () => {
  it('m1: pointing at the dealer earns the bonus; dodging Brett costs interest', () => {
    // first options: c1 a +2, c2 a +3, c3 a +3 (+100 credits), c4 a -1 = 7
    const r = play(newSave(0, 'p'), 'm1', first);
    expect(r.save.interest.brett).toBe(7);
    expect(r.save.flags.honest).toBe(true);
    expect(r.save.wallet.credits).toBe(500 + 300 + 100 + perkCredits(r.save));
  });

  it('phone replies Nia picks land in that contact\'s thread', () => {
    const r = play(newSave(0, 'p'), 'm1', first);
    const brett = r.save.phone.threads.brett!;
    expect(brett.some((m) => m.from === 'nia' && m.text === "I have memories I don't think I should have, Bretty. I'm not sure what's real anymore.")).toBe(true);
    // story dialogue is not a text message
    expect(brett.some((m) => m.text.startsWith('You\'re staring'))).toBe(false);
  });

  it('m1: keeping it vague skips the bonus', () => {
    // last options: c1 b +1, c2 b +2, c3 b +0 = 3
    const r = play(newSave(0, 'p'), 'm1', last);
    expect(r.save.interest.brett).toBe(3);
    expect(r.save.flags.honest).toBeUndefined();
    expect(r.save.wallet.credits).toBe(500 + 300 + perkCredits(r.save));
  });

  it('m2: correct read gives +20 bonus soul, speakeasy unlocks, Ask Dad note lands', () => {
    const r = play(newSave(0, 'p'), 'm2', first);
    expect(r.save.wallet.soul).toBe(60 + 40 + 20);
    expect(r.save.unlocked.speakeasy).toBe(true);
    expect(r.save.phone.notes.some((n) => n.text.includes('Ask Dad'))).toBe(true);
  });

  it('m3: unlocks the safe house (still clay) and ends Act One', () => {
    const r = play(newSave(0, 'p'), 'm3', first);
    expect(r.save.unlocked.safehouse).toBe(true);
    expect(r.save.safehouse.design).toBe('000');
    expect(r.save.actComplete).toBe(true);
    expect(r.endStep).toMatchObject({ kind: 'end', actEnd: true });
  });

  it('m3: the move-in design waits for the player, but replays skip it', () => {
    let s = R.startScript(newSave(0, 'p'), 'm3').save;
    for (let i = 0; i < 40 && R.currentStep(s)?.kind !== 'design'; i++) s = R.currentStep(s)?.kind === 'choice' ? R.choose(s, 'a').save : R.next(s).save;
    expect(R.currentStep(s)?.kind).toBe('design');
    let rp = R.startReplay(newSave(0, 'p'), 'm3').save;
    const kinds: string[] = [];
    for (let i = 0; i < 40 && R.currentScene(rp)?.id !== 'm3.s3'; i++) { kinds.push(R.currentStep(rp)!.kind); rp = R.currentStep(rp)?.kind === 'choice' ? R.choose(rp, 'a').save : R.next(rp).save; }
    expect(R.currentScene(rp)?.id).toBe('m3.s3');
    expect(kinds).toContain('zoom');
    expect(kinds).not.toContain('design');
  });

  it('if-steps branch on flags', () => {
    const base = newSave(0, 'p');
    const told = play({ ...base, flags: { told_brett: true } }, 'sh.brett', first);
    const hid = play(base, 'sh.brett', first);
    expect(told.seen.length).toBe(hid.seen.length);
    const lineAt = (save: Save) => { let s = R.startScript(save, 'sh.brett').save; s = R.next(R.next(s).save).save; return (R.currentStep(s) as { text: string }).text; };
    expect(lineAt({ ...base, flags: { told_brett: true } })).toMatch(/truth on those steps/);
    expect(lineAt(base)).toMatch(/when you're in trouble/);
  });
});

describe('presenting evidence', () => {
  it('m2: the player picks the order and must show every piece before the read', () => {
    let s = R.startScript(newSave(0, 'p'), 'm2').save;
    for (let g = 0; g < 500 && R.currentStep(s)?.kind !== 'present'; g++) {
      const st = R.currentStep(s)!;
      s = st.kind === 'choice' ? R.choose(s, st.options[0].id).save : R.next(s).save;
    }
    const step = R.currentStep(s)!;
    if (step.kind !== 'present') throw new Error('no present step');
    const order = ['vault_log', 'drain_photo', 'police_radio'];
    const shown: string[] = [];
    for (const id of order) {
      s = R.choose(s, id).save;
      while (R.currentStep(s)?.kind === 'exhibit' || R.currentStep(s)?.kind === 'line') {
        const st = R.currentStep(s)!;
        if (st.kind === 'exhibit') shown.push(st.clue.id);
        s = R.next(s).save;
      }
      if (shown.length < 3) expect(R.currentStep(s)?.kind).toBe('present');
    }
    expect(shown).toEqual(order);
    const after = R.currentStep(s)!;
    expect(after.kind === 'choice' && after.id).toBe('m2.c4');
  });
});

describe('replaying a mission', () => {
  it('plays the mission again without changing the story, then restores the save', () => {
    const done = play(newSave(0, 'p'), 'm1', first).save;
    const before = JSON.stringify({ ...done, run: null });
    let s = R.startReplay(done, 'm1').save;
    expect(s.run!.replay).toBe(true);
    const r = play(s, 'm1', last, false, true);
    expect(r.seen).not.toContain('surge'); // no free shard on a replay
    s = r.save;
    expect(s.replayOf ?? null).toBeNull();
    const after = JSON.parse(JSON.stringify({ ...s, run: null })), was = JSON.parse(before);
    for (const k of Object.keys(was)) expect([k, after[k]]).toEqual([k, was[k]]);
  });
});
