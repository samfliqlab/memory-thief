// Shard gacha. Pure functions; pass an rng for deterministic tests.
import type { Config, Guy, Shard, Tier } from '../content/schema';
import type { OwnedShard, Pity } from '../state/save';

export type Rng = () => number;

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pityParams(cfg: Config, testMode: boolean) {
  return testMode
    ? { softPityStart: cfg.testMode.softPityStart, hardPity: cfg.testMode.hardPity }
    : { softPityStart: cfg.softPityStart, hardPity: cfg.hardPity };
}

/** Super Rare chance for the n-th pull since the last Super Rare (n starts at 1). */
export function superRareChance(n: number, cfg: Config, testMode = false): number {
  const { softPityStart, hardPity } = pityParams(cfg, testMode);
  if (n >= hardPity) return 1;
  if (n > softPityStart) return Math.min(1, cfg.rates.superRare + (n - softPityStart) * cfg.softPityStep);
  return cfg.rates.superRare;
}

/** Roll one paid pull's tier and advance the pity counters. */
export function rollTier(pity: Pity, cfg: Config, rng: Rng, testMode = false): { tier: Tier; pity: Pity } {
  const n = pity.sinceSuperRare + 1;
  const pSR = superRareChance(n, cfg, testMode);
  const r = rng();
  let tier: Tier = r < pSR ? 'superRare' : r < pSR + cfg.rates.rare ? 'rare' : 'common';
  // Rare guarantee: 10 pulls in a row without rare-or-better makes this one at least rare.
  if (tier === 'common' && pity.sinceRare + 1 >= cfg.rareGuaranteeEvery) tier = 'rare';
  return {
    tier,
    pity: {
      sinceSuperRare: tier === 'superRare' ? 0 : n,
      sinceRare: tier === 'common' ? pity.sinceRare + 1 : 0,
    },
  };
}

export function pickShard(pool: Shard[], tier: Tier, guy: Guy | null, rng: Rng, opts: { preferNewFrom?: Record<string, OwnedShard>; exclude?: string } = {}): Shard {
  let candidates = pool.filter((s) => s.tier === tier && (!guy || s.guy === guy));
  if (opts.exclude && candidates.length > 1) candidates = candidates.filter((s) => s.id !== opts.exclude);
  if (opts.preferNewFrom) {
    const fresh = candidates.filter((s) => !opts.preferNewFrom![s.id]);
    if (fresh.length) candidates = fresh;
  }
  if (!candidates.length) throw new Error(`no shard for tier ${tier} guy ${guy}`);
  return candidates[Math.floor(rng() * candidates.length)];
}

export interface PullResult { shard: Shard; tier: Tier; isNew: boolean; level: number }

/** Add a shard to the collection. Duplicates deepen the memory: +1 level (raises its multiplier). */
export function addShard(owned: Record<string, OwnedShard>, shard: Shard, cfg: Config, now = Date.now()) {
  const prev = owned[shard.id];
  const level = prev ? Math.min(cfg.maxShardLevel, prev.level + 1) : 1;
  return { owned: { ...owned, [shard.id]: { level, at: prev?.at ?? now } }, isNew: !prev, level };
}

export function pull(
  state: { pity: Pity; owned: Record<string, OwnedShard> },
  count: number, pool: Shard[], cfg: Config, rng: Rng, testMode = false, now = Date.now(),
) {
  let { pity, owned } = state;
  const results: PullResult[] = [];
  for (let i = 0; i < count; i++) {
    const r = rollTier(pity, cfg, rng, testMode);
    pity = r.pity;
    const shard = pickShard(pool, r.tier, null, rng);
    const added = addShard(owned, shard, cfg, now);
    owned = added.owned;
    results.push({ shard, tier: r.tier, isNew: added.isNew, level: added.level });
  }
  return { results, pity, owned };
}

/** The free mission shard: always the mission's guy, base rates, never touches pity,
 *  and never a duplicate while a new one of that tier exists. */
export function rollFreeShard(guy: Guy, owned: Record<string, OwnedShard>, pool: Shard[], cfg: Config, rng: Rng, exclude?: string): Shard {
  const r = rng();
  const tier: Tier = r < cfg.rates.superRare ? 'superRare' : r < cfg.rates.superRare + cfg.rates.rare ? 'rare' : 'common';
  return pickShard(pool, tier, guy, rng, { preferNewFrom: owned, exclude });
}

/** Short label for a shard's perk, e.g. "+8% credits", "×2 soul", "+6 credits". */
export function perkLabel(perk: Shard['perk']): string | null {
  if (!perk) return null;
  const cur = perk.currency === 'soul' ? 'soul' : 'credits';
  if (perk.times) return `×${perk.times} ${cur}`;
  if (perk.pct) return `+${perk.pct}% ${cur}`;
  if (perk.flat) return `+${perk.flat} ${cur}`;
  return null;
}

export interface PerkPayout { shardId: string; currency: 'credits' | 'soul'; amount: number }

/**
 * Extra mission pay from a guy's owned shards, for his own missions only.
 * Per currency the strongest multiplier counts (×2 from a super rare beats any rare %).
 * Commons never pay here: their flat credits are a one-time bonus (see commonBonus).
 */
export function missionPerks(owned: Record<string, OwnedShard>, guy: Guy, pool: Shard[], base: { credits: number; soul: number }): PerkPayout[] {
  const out: PerkPayout[] = [];
  for (const currency of ['credits', 'soul'] as const) {
    if (base[currency] <= 0) continue;
    let best: { id: string; factor: number } | null = null;
    for (const s of pool) {
      if (s.guy !== guy || !owned[s.id] || s.perk?.currency !== currency) continue;
      const factor = s.perk.times ? s.perk.times : s.perk.pct ? 1 + s.perk.pct / 100 : 1;
      if (factor > 1 && (!best || factor > best.factor)) best = { id: s.id, factor };
    }
    if (best) {
      const amount = Math.round(base[currency] * (best.factor - 1));
      if (amount > 0) out.push({ shardId: best.id, currency, amount });
    }
  }
  return out;
}

/** One-time credits for newly found commons that carry a flat bonus. Duplicates pay nothing. */
export function commonBonus(found: { shard: Shard; isNew: boolean }[]): PerkPayout[] {
  return found.flatMap((f) => (f.isNew && f.shard.perk?.flat ? [{ shardId: f.shard.id, currency: 'credits' as const, amount: f.shard.perk.flat }] : []));
}
