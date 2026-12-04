import { describe, expect, it } from 'vitest';
import { config } from '../content';
import { newSave } from '../state/save';
import { convertToSoul, fakeDoorTap, missionStatus, skipTimer, startNextTimer, spend } from './economy';

describe('fake door', () => {
  it('grants the gift once per player, not per tap', () => {
    let s = newSave(0, 'p');
    const start = s.wallet.soul;
    for (let i = 0; i < 5; i++) s = fakeDoorTap(s, config).save;
    expect(s.wallet.soul).toBe(start + config.fakeDoorGiftSoul);
    expect(s.fakeDoorGranted).toBe(true);
  });
});

describe('wallet', () => {
  it('starts with 500 credits and 60 soul', () => {
    expect(newSave(0, 'p').wallet).toEqual({ credits: 500, soul: 60 });
  });
  it('converts 100 credits to 1 soul', () => {
    const s = convertToSoul({ ...newSave(0, 'p'), wallet: { credits: 1000, soul: 0 } }, 5, config);
    expect(s.wallet).toEqual({ credits: 500, soul: 5 });
  });
  it('refuses to overspend', () => {
    expect(() => spend(newSave(0, 'p'), { soul: 999 })).toThrow();
  });
});

describe('mission timers', () => {
  it('lock M2 and M3 behind 12-hour timers that credits can skip', () => {
    const t0 = 1_000_000;
    let s = newSave(t0, 'p');
    expect(missionStatus(s, 'm1', t0)).toBe('available');
    expect(missionStatus(s, 'm2', t0)).toBe('locked');
    s = { ...s, missions: { m1: { completedAt: t0 } } };
    s = startNextTimer(s, 'm1', config, t0);
    expect(missionStatus(s, 'm2', t0 + 3600_000)).toBe('timer');
    expect(missionStatus(s, 'm2', t0 + 12 * 3600_000)).toBe('available');
    s = skipTimer(s, 'm2', config);
    expect(missionStatus(s, 'm2', t0)).toBe('available');
    expect(s.wallet.credits).toBe(500 - config.timerSkipCredits);
    expect(missionStatus(s, 'm3', t0)).toBe('locked');
  });
});
