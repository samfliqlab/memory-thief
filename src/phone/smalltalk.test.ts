import { describe, expect, it } from 'vitest';
import { newSave } from '../state/save';
import { smalltalk } from '../content';
import * as Small from './smalltalk';

describe('smalltalk', () => {
  it('only Brett texts before you meet the others', () => {
    const s = Small.deliverOpeners(newSave(0, 'p'), 0);
    expect(s.small.open).toEqual({ brett: true });
    expect(s.phone.threads.brett?.at(-1)?.text).toBe(smalltalk.brett[0].them);
    expect(s.phone.unread.brett).toBe(1);
  });

  it('answering adds both lines, never touches interest or flags, and waits for the cooldown', () => {
    let s = Small.deliverOpeners(newSave(0, 'p'), 0);
    const before = { interest: s.interest, flags: s.flags, wallet: s.wallet };
    s = Small.answer(s, 'brett', 1, 1000);
    const t = s.phone.threads.brett!;
    expect(t.slice(-2)).toEqual([{ from: 'nia', text: smalltalk.brett[0].options[1].text }, { from: 'brett', text: smalltalk.brett[0].options[1].reply }]);
    expect({ interest: s.interest, flags: s.flags, wallet: s.wallet }).toEqual(before);
    expect(Small.deliverOpeners(s, 2000)).toBe(s); // still cooling down
    const later = Small.deliverOpeners(s, 1000 + smalltalk.cooldownMinutes * 60_000);
    expect(later.phone.threads.brett!.at(-1)!.text).toBe(smalltalk.brett[1].them);
  });

  it('Naird and Callum start texting once met', () => {
    const s0 = newSave(0, 'p');
    const s = Small.deliverOpeners({ ...s0, interest: { ...s0.interest, naird: 2 } }, 0);
    expect(s.small.open.naird).toBe(true);
    expect(s.small.open.callum).toBeUndefined();
  });

  it('stops when the pool runs out', () => {
    let s = newSave(0, 'p');
    let t = 0;
    for (let i = 0; i < smalltalk.brett.length; i++) { s = Small.deliverOpeners(s, t); s = Small.answer(s, 'brett', 0, t); t += 1e9; }
    expect(Small.currentExchange(s, 'brett')).toBeNull();
    expect(Small.deliverOpeners(s, t)).toBe(s);
  });
});

describe('starting a chat', () => {
  it('Nia can text first any time; it cycles and never touches the story', () => {
    let s = newSave(0, 'p');
    const before = { interest: s.interest, flags: s.flags, wallet: s.wallet };
    const n = smalltalk.starters.brett.length;
    for (let i = 0; i < n + 1; i++) {
      const st = Small.currentStarter(s, 'brett')!;
      expect(st.id).toBe(smalltalk.starters.brett[i % n].id);
      s = Small.start(s, 'brett', 1);
    }
    const t = s.phone.threads.brett!;
    expect(t[t.length - 2]).toMatchObject({ from: 'nia', text: smalltalk.starters.brett[0].options[1].text });
    expect({ interest: s.interest, flags: s.flags, wallet: s.wallet }).toEqual(before);
    expect(Small.currentStarter(s, 'naird')).toBeNull(); // not met yet
  });
});
