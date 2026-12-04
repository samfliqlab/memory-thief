// Wallet, timers and the fake-door store. Pure functions over the save.
import type { Config } from '../content/schema';
import type { Save } from '../state/save';

export const canAfford = (s: Save, cost: { credits?: number; soul?: number }) =>
  s.wallet.credits >= (cost.credits ?? 0) && s.wallet.soul >= (cost.soul ?? 0);

export function spend(s: Save, cost: { credits?: number; soul?: number }): Save {
  if (!canAfford(s, cost)) throw new Error('insufficient funds');
  return { ...s, wallet: { credits: s.wallet.credits - (cost.credits ?? 0), soul: s.wallet.soul - (cost.soul ?? 0) } };
}

export function earn(s: Save, gain: { credits?: number; soul?: number }): Save {
  return { ...s, wallet: { credits: s.wallet.credits + (gain.credits ?? 0), soul: s.wallet.soul + (gain.soul ?? 0) } };
}

/** Convert credits to soul at the configured rate (100 credits = 1 soul). */
export function convertToSoul(s: Save, soul: number, cfg: Config): Save {
  return earn(spend(s, { credits: soul * cfg.creditsPerSoul }), { soul });
}

/** A buy tap on the fake-door store. Grants the gift once per player, never per tap. */
export function fakeDoorTap(s: Save, cfg: Config): { save: Save; granted: boolean } {
  if (s.fakeDoorGranted) return { save: s, granted: false };
  return { save: { ...earn(s, { soul: cfg.fakeDoorGiftSoul }), fakeDoorGranted: true }, granted: true };
}

export const MISSION_ORDER = ['m1', 'm2', 'm3'] as const;
export type MissionStatus = 'locked' | 'timer' | 'available' | 'inProgress' | 'complete';

export function missionStatus(s: Save, id: string, now = Date.now()): MissionStatus {
  const m = s.missions[id];
  if (s.run?.scriptId === id) return 'inProgress'; // includes a replay in progress
  if (m?.completedAt) return 'complete';
  const idx = MISSION_ORDER.indexOf(id as (typeof MISSION_ORDER)[number]);
  if (idx <= 0) return 'available';
  const prev = s.missions[MISSION_ORDER[idx - 1]];
  if (!prev?.completedAt) return 'locked';
  if ((m?.unlockAt ?? 0) > now) return 'timer';
  return 'available';
}

/** Called when a mission completes: start the next mission's timer. */
export function startNextTimer(s: Save, completedId: string, cfg: Config, now = Date.now()): Save {
  const idx = MISSION_ORDER.indexOf(completedId as (typeof MISSION_ORDER)[number]);
  const next = MISSION_ORDER[idx + 1];
  if (!next) return s;
  return { ...s, missions: { ...s.missions, [next]: { ...s.missions[next], unlockAt: now + cfg.missionTimerHours * 3600_000 } } };
}

export function skipTimer(s: Save, id: string, cfg: Config): Save {
  return { ...spend(s, { credits: cfg.timerSkipCredits }), missions: { ...s.missions, [id]: { ...s.missions[id], unlockAt: 0 } } };
}

export function formatDuration(ms: number): string {
  const t = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), sec = t % 60;
  return [h, m, sec].map((n) => String(n).padStart(2, '0')).join(':');
}

// Credits are bought with real money (~$1 = 600 credits). Soul can only be earned or converted from credits.
export const CREDIT_PACKS = [
  { id: 'credits_3000', credits: 3000, bonus: 0, price: '$4.99' },
  { id: 'credits_6500', credits: 6000, bonus: 500, price: '$9.99', ribbon: 'Popular' },
  { id: 'credits_13500', credits: 12000, bonus: 1500, price: '$19.99' },
  { id: 'credits_35000', credits: 30000, bonus: 5000, price: '$49.99', ribbon: 'Best value' },
  { id: 'credits_72000', credits: 60000, bonus: 12000, price: '$99.99' },
  { id: 'credits_starter', credits: 1200, bonus: 1200, price: '$1.99', ribbon: 'Once only' },
];

/** Credits granted by a (dummy) purchase. The weekly pass grants its first day now. */
export function productCredits(productId: string): number {
  if (productId === 'pass_weekly') return 1000;
  const p = CREDIT_PACKS.find((x) => x.id === productId);
  return p ? p.credits + p.bonus : 0;
}
