import type { Guy } from '../content/schema';
import { config } from '../content';

export interface ChatMsg { from: string; to?: string; text: string; kind?: 'msg' | 'voice' | 'photo' | 'system' | 'inner' | 'radio'; media?: string; ts?: string }
export interface Pity { sinceSuperRare: number; sinceRare: number }
export interface OwnedShard { level: number; at: number }

export interface RunState {
  scriptId: string;
  sceneIdx: number;
  pc: number;
  bg: string | null;
  chat: ChatMsg[];
  tried: Record<string, string[]>;
  opened: Record<string, string[]>;
  earned: { credits: number; soul: number; interest: Partial<Record<Guy, number>> };
  lastStep: string;
  freeShard?: string;
  /** A replay of a finished mission: no interest, bonuses or free shard, and the save is restored afterwards. */
  replay?: boolean;
}

export interface Save {
  v: 1;
  /** While replaying a mission: the save as it was before, restored when the replay ends. */
  replayOf?: Save | null;
  playerId: string;
  installedAt: number;
  utm: { source: string; campaign: string; adVariant: string };
  cinematic: { seen: boolean; completed: boolean };
  wallet: { credits: number; soul: number };
  interest: Record<Guy, number>;
  flags: Record<string, boolean>;
  missions: Record<string, { startedAt?: number; completedAt?: number; unlockAt?: number }>;
  run: RunState | null;
  owned: Record<string, OwnedShard>;
  pity: Pity;
  pendingFree: { scriptId: string; guy: Guy; shardId: string; rerolls: number } | null;
  fakeDoorGranted: boolean;
  unlocked: { safehouse: boolean; speakeasy: boolean };
  /** design / dress looks are 3 digits, one per slot ('0' = clay). See src/studio/studio.ts. */
  safehouse: { design: string; designOwned: string[]; freeDesignUsed: boolean; dress: Partial<Record<Guy, string>>; fashionOwned: string[]; lastInvite: Partial<Record<Guy, number>> };
  crudeCount: number;
  phone: { threads: Record<string, ChatMsg[]>; unread: Record<string, number>; notes: { id: string; text: string }[]; idleDelivered: string[]; seenClues: string[] };
  /** Side chat: exchanges finished per guy, whether an opener is waiting, when the next one may arrive. */
  small: { done: Record<string, number>; open: Record<string, boolean>; nextAt: Record<string, number>; started?: Record<string, number> };
  /** Nia's own free-text case notes. Private: never sent to analytics. */
  myNotes: { id: string; text: string; at: number }[];
  /** One-time explainers already shown (e.g. speakeasy, mission setups). */
  intros: Record<string, boolean>;
  countdown: string;
  actComplete: boolean;
  reminder: { phone: string; at: number } | null;
  settings: { muted: boolean; testMode: boolean };
}

export function newSave(now = Date.now(), id: string = crypto.randomUUID()): Save {
  return {
    v: 1,
    playerId: id,
    installedAt: now,
    utm: { source: '', campaign: '', adVariant: '' },
    cinematic: { seen: false, completed: false },
    wallet: { ...config.startingWallet },
    interest: { brett: 0, naird: 0, callum: 0 },
    flags: {},
    missions: {},
    run: null,
    owned: {},
    pity: { sinceSuperRare: 0, sinceRare: 0 },
    pendingFree: null,
    fakeDoorGranted: false,
    unlocked: { safehouse: false, speakeasy: false },
    safehouse: { design: '000', designOwned: [], freeDesignUsed: false, dress: {}, fashionOwned: [], lastInvite: {} },
    crudeCount: 0,
    phone: { threads: {}, unread: {}, notes: [], idleDelivered: [], seenClues: [] },
    small: { done: {}, open: {}, nextAt: {}, started: {} },
    myNotes: [],
    intros: {},
    countdown: '46:00:00',
    actComplete: false,
    reminder: null,
    settings: { muted: false, testMode: config.testMode.compressPity },
  };
}
