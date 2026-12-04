import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { studio } from '../content';
import { newSave } from '../state/save';
import { GUYS } from '../content/schema';
import * as S from './studio';

const rich = () => { const s = newSave(0, 'p'); return { ...s, wallet: { credits: 5000, soul: 50 } }; };
const room = studio.room.slots;

describe('design (safe house room)', () => {
  it('starts from clay and fills slots in order', () => {
    const s = rich();
    expect(s.safehouse.design).toBe('000');
    expect(S.slotOpen('000', 0)).toBe(true);
    expect(S.slotOpen('000', 1)).toBe(false);
    expect(() => S.place(s, 'room', room, 1, '1')).toThrow();
  });

  it('first change is free, then each new piece costs credits or soul; owned pieces are free again', () => {
    let s = rich();
    let r = S.place(s, 'room', room, 0, '2'); // Gilded Rococo, 300 credits, but free
    if (!r.ok) throw new Error('fail');
    expect(r.price.free).toBe(true);
    s = r.save;
    expect(s.wallet).toEqual({ credits: 5000, soul: 50 });
    expect(s.safehouse.design).toBe('200');
    r = S.place(s, 'room', room, 0, '3'); // Witchwood, 3 soul
    if (!r.ok) throw new Error('fail');
    s = r.save;
    expect(s.wallet).toEqual({ credits: 5000, soul: 47 });
    r = S.place(s, 'room', room, 0, '2'); // back to Rococo: owned
    if (!r.ok) throw new Error('fail');
    expect(r.save.wallet).toEqual({ credits: 5000, soul: 47 });
    expect(r.save.safehouse.design).toBe('200');
  });

  it('refuses when short and leaves the save alone', () => {
    const s = { ...newSave(0, 'p'), wallet: { credits: 0, soul: 0 } };
    const free = S.place(s, 'room', room, 0, '1');
    if (!free.ok) throw new Error('first change should be free');
    expect(S.place(free.save, 'room', room, 0, '2')).toEqual({ ok: false, short: 'credits' });
    expect(S.place(free.save, 'room', room, 0, '3')).toEqual({ ok: false, short: 'soul' });
  });
});

describe('dress (the guys)', () => {
  it('always costs, even the first piece, and is kept per guy', () => {
    const s = rich();
    const r = S.place(s, 'brett', studio.dress.brett.slots, 0, '1');
    if (!r.ok) throw new Error('fail');
    expect(r.price.free).toBe(false);
    expect(r.save.wallet.credits).toBe(5000 - 300);
    expect(r.save.safehouse.dress.brett).toBe('100');
    expect(r.save.safehouse.dress.naird).toBeUndefined();
    expect(r.save.safehouse.freeDesignUsed).toBe(false); // fashion never uses the free design change
  });
});

describe('studio art', () => {
  const all = (prefix: string, code: (look: string) => string) => {
    const looks = ['000'];
    for (let a = 1; a <= 3; a++) { looks.push(`${a}00`); for (let b = 1; b <= 3; b++) { looks.push(`${a}${b}0`); for (let c = 1; c <= 3; c++) looks.push(`${a}${b}${c}`); } }
    return looks.filter((l) => !existsSync(`public/media/${code(l)}.webp`)).map((l) => `${prefix} ${l}`);
  };
  it('has every room and outfit state image and every swatch', () => {
    const missing = [...all('room', S.roomShot), ...GUYS.flatMap((g) => all(g, (l) => S.dressShot(studio.dress[g].code, l)))];
    for (const sl of room) for (const o of sl.options) if (!existsSync(`public/media/${S.swatchShot('R', sl.id, o.id)}.webp`)) missing.push(`swatch R ${sl.id} ${o.id}`);
    for (const g of GUYS) for (const sl of studio.dress[g].slots) for (const o of sl.options)
      if (!existsSync(`public/media/${S.swatchShot(studio.dress[g].code, sl.id, o.id)}.webp`)) missing.push(`swatch ${g} ${sl.id} ${o.id}`);
    expect(missing).toEqual([]);
  });
});
