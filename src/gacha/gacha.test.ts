import { describe, expect, it } from 'vitest';
import { config, shards } from '../content';
import type { Config } from '../content/schema';
import { addShard, commonBonus, missionPerks, mulberry32, pull, rollFreeShard, rollTier, superRareChance } from './gacha';

const fresh = () => ({ sinceSuperRare: 0, sinceRare: 0 });

describe('base rates', () => {
  it('match 1% / 7% / 92% within tolerance over 100k independent rolls', () => {
    const rng = mulberry32(42);
    const n = 100_000;
    const c = { common: 0, rare: 0, superRare: 0 };
    for (let i = 0; i < n; i++) c[rollTier(fresh(), config, rng).tier]++;
    expect(c.superRare / n).toBeCloseTo(0.01, 2);
    expect(Math.abs(c.rare / n - 0.07)).toBeLessThan(0.003);
    expect(Math.abs(c.common / n - 0.92)).toBeLessThan(0.003);
  });

  it('over 100k consecutive pulls with pity, Super Rare lands between base rate and the hard-pity floor', () => {
    const rng = mulberry32(7);
    const r = pull({ pity: fresh(), owned: {} }, 100_000, shards, config, rng);
    const sr = r.results.filter((x) => x.tier === 'superRare').length / 100_000;
    const rare = r.results.filter((x) => x.tier !== 'common').length / 100_000;
    expect(sr).toBeGreaterThan(0.01);          // pity only ever helps
    expect(sr).toBeLessThan(0.03);
    expect(sr).toBeGreaterThanOrEqual(1 / 70); // at least one per 70 pulls
    expect(rare).toBeGreaterThanOrEqual(0.1);  // at least one rare-or-better per 10
  });
});

describe('pity', () => {
  const unlucky = () => 0.999999; // never rolls rare or better on its own

  it('hard pity guarantees a Super Rare on pull 70, never later', () => {
    let pity = fresh();
    for (let i = 1; i <= 70; i++) {
      const r = rollTier(pity, config, unlucky);
      pity = r.pity;
      if (i < 70) expect(r.tier).not.toBe('superRare');
      else expect(r.tier).toBe('superRare');
    }
    expect(pity.sinceSuperRare).toBe(0);
  });

  it('soft pity raises the Super Rare chance by 6 points per pull after pull 60', () => {
    expect(superRareChance(60, config)).toBe(0.01);
    expect(superRareChance(61, config)).toBeCloseTo(0.07);
    expect(superRareChance(65, config)).toBeCloseTo(0.31);
    expect(superRareChance(69, config)).toBeCloseTo(0.55);
    expect(superRareChance(70, config)).toBe(1);
  });

  it('every 10th pull without a rare is at least rare', () => {
    let pity = fresh();
    for (let i = 1; i <= 40; i++) {
      const r = rollTier(pity, config, unlucky);
      pity = r.pity;
      expect(r.tier === 'common').toBe(i % 10 !== 0);
    }
  });

  it('a 10-pull always contains at least one rare, from any pity state', () => {
    const rng = mulberry32(99);
    for (let t = 0; t < 5000; t++) {
      const start = { sinceSuperRare: Math.floor(rng() * 69), sinceRare: Math.floor(rng() * 10) };
      const r = pull({ pity: start, owned: {} }, 10, shards, config, rng);
      expect(r.results.some((x) => x.tier !== 'common')).toBe(true);
    }
  });

  it('pity counter is global and persists across pulls', () => {
    const rng = mulberry32(1);
    const a = pull({ pity: fresh(), owned: {} }, 5, shards, config, () => 0.999999);
    const b = pull({ pity: a.pity, owned: a.owned }, 5, shards, config, () => 0.999999);
    expect(b.pity.sinceSuperRare).toBe(10);
    void rng;
  });

  it('testMode compresses pity to 15/20 without changing base rates', () => {
    expect(superRareChance(1, config, true)).toBe(config.rates.superRare);
    expect(superRareChance(20, config, true)).toBe(1);
    expect(superRareChance(16, config, true)).toBeCloseTo(0.07);
    let pity = fresh();
    let at = 0;
    for (let i = 1; i <= 20 && !at; i++) { const r = rollTier(pity, config, () => 0.999999, true); pity = r.pity; if (r.tier === 'superRare') at = i; }
    expect(at).toBe(20);
  });
});

describe('free mission shard', () => {
  it('is always the mission guy, never advances pity, and avoids duplicates while new ones exist', () => {
    const rng = mulberry32(5);
    for (const guy of ['brett', 'naird', 'callum'] as const) {
      let owned = {};
      const seen = new Set<string>();
      for (let i = 0; i < 8; i++) {
        const s = rollFreeShard(guy, owned, shards, config, () => 0.5); // 0.5 => common
        expect(s.guy).toBe(guy);
        expect(seen.has(s.id)).toBe(false);
        seen.add(s.id);
        owned = addShard(owned, s, config).owned;
      }
      for (let i = 0; i < 200; i++) expect(rollFreeShard(guy, {}, shards, config, rng).guy).toBe(guy);
    }
  });

  it('reroll excludes the current shard', () => {
    const first = rollFreeShard('naird', {}, shards, config, () => 0.5);
    for (let i = 0; i < 50; i++) expect(rollFreeShard('naird', {}, shards, config, mulberry32(i), first.id).id).not.toBe(first.id);
  });
});

describe('duplicates and multipliers', () => {
  it('a duplicate raises the shard level (capped) instead of adding a copy', () => {
    const s = shards.find((x) => x.tier === 'rare')!;
    let owned = {};
    for (let i = 0; i < 8; i++) owned = addShard(owned, s, config).owned;
    expect((owned as Record<string, { level: number }>)[s.id].level).toBe(config.maxShardLevel);
  });

  it('perks pay only on the guy\'s own missions; strongest multiplier per currency; commons never pay on missions', () => {
    const by = (id: string) => shards.find((x) => x.id === id)!;
    const own = (...ids: string[]) => ids.reduce((o, id) => addShard(o, by(id), config).owned, {} as Record<string, { level: number; at: number }>);
    // sb09 +8% credits, sb10 +35% credits, sb01 +6 flat credits
    expect(missionPerks(own('sb09', 'sb10', 'sb01'), 'brett', shards, { credits: 300, soul: 0 })).toEqual([
      { shardId: 'sb10', currency: 'credits', amount: 105 },
    ]);
    // commons pay their flat credits once, only when new
    expect(commonBonus([{ shard: by('sb01'), isNew: true }, { shard: by('sb01'), isNew: false }, { shard: by('sb09'), isNew: true }])).toEqual([{ shardId: 'sb01', currency: 'credits', amount: 6 }]);
    // a super rare's ×2 beats any rare %
    expect(missionPerks(own('sb10', 'sb12'), 'brett', shards, { credits: 300, soul: 0 })).toEqual([{ shardId: 'sb12', currency: 'credits', amount: 300 }]);
    // nothing for another guy's mission, and nothing on a currency the mission doesn't pay
    expect(missionPerks(own('sb12'), 'naird', shards, { credits: 0, soul: 40 })).toEqual([]);
    expect(missionPerks(own('sb11'), 'brett', shards, { credits: 300, soul: 0 })).toEqual([]);
  });

  it('perk content follows the rules', () => {
    const rares = shards.filter((s) => s.tier === 'rare');
    expect(rares.every((s) => s.perk!.pct! >= 5 && s.perk!.pct! <= 50)).toBe(true);
    expect(rares.filter((s) => s.perk!.pct! > 10).length / rares.length).toBeLessThanOrEqual(0.23);
    expect(shards.filter((s) => s.tier === 'superRare').every((s) => s.perk?.times === 2)).toBe(true);
    const commons = shards.filter((s) => s.tier === 'common');
    expect(commons.filter((s) => s.perk).length).toBe(commons.length / 2);
    expect(commons.every((s) => !s.perk || (s.perk.flat! >= 1 && s.perk.flat! <= 10))).toBe(true);
  });
});

it('config rates sum to 1', () => {
  const c: Config = config;
  expect(c.rates.common + c.rates.rare + c.rates.superRare).toBeCloseTo(1);
});

it('speakeasy pulls (single pulls from the full pool) can land on any of the three guys', () => {
  const rng = mulberry32(9);
  const seen = new Set<string>();
  let state = { pity: { sinceSuperRare: 0, sinceRare: 0 }, owned: {} as Record<string, { level: number; at: number }> };
  for (let i = 0; i < 60; i++) {
    const r = pull(state, 1, shards, config, rng, false);
    r.results.forEach((x) => seen.add(x.shard.guy));
    state = { pity: r.pity, owned: r.owned };
  }
  expect([...seen].sort()).toEqual(['brett', 'callum', 'naird']);
});
