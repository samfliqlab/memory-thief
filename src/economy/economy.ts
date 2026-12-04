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
  if (m?.completedAt) return 'complete';
  if (s.run?.scriptId === id) return 'inProgress';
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
