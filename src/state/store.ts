import { create } from 'zustand';
import { config, shards, idle, missionById, studio } from '../content';
import * as Studio from '../studio/studio';
import type { Guy } from '../content/schema';
import { newSave, type Save } from './save';
import * as R from '../engine/runner';
import { pull as gachaPull, addShard, commonBonus, mulberry32, type PullResult } from '../gacha/gacha';
import { canAfford, convertToSoul, earn, fakeDoorTap, productCredits, skipTimer, spend } from '../economy/economy';
import { analytics, track } from '../analytics/analytics';
import * as Small from '../phone/smalltalk';

const KEY = 'memory-thief.save.v1';

export type Screen = 'title' | 'cinematic' | 'hub' | 'mission' | 'wall' | 'safehouse' | 'store' | 'phone' | 'speakeasy' | 'endcard';
export interface Toast { id: number; text: string; accent?: string }
export interface StoreRequest { entry: string }

interface UI {
  screen: Screen;
  storeEntry: string | null;      // open store sheet (null = closed)
  phoneApp: string | null;        // app opened from the hub phone
  sub: string | null;             // sub-view of a screen (safe house: design / dress), for the Memory's hints
  reveal: { results: PullResult[]; source: 'wall' | 'speakeasy' } | null;
  viewing: string | null;         // shard id in the full viewer
  toasts: Toast[];
  summary: { missionId: string; earned: Save['run'] extends infer T ? T extends { earned: infer E } ? E : never : never; shardId?: string; perks: { shardId: string; currency: 'credits' | 'soul'; amount: number }[] } | null;
  fakeDoor: { granted: boolean } | null;
  purchased: { productId: string; credits: number } | null;
}

interface State extends UI {
  save: Save;
  sessionId: string;
  set: (p: Partial<UI>) => void;
  go: (screen: Screen) => void;
  toast: (text: string, accent?: string) => void;
  apply: (r: R.Result) => void;
  // story
  startMission: (id: string) => void;
  /** After the first-run prologue: the pilot, which then leads into Mission 1. */
  finishPrologue: () => void;
  replayMission: (id: string) => void;
  startInvite: (guy: Guy) => void;
  next: () => void;
  choose: (optionId: string) => void;
  openClue: (clueId: string) => void;
  pickImage: (optionId: string) => void;
  beginSurge: () => void;
  rerollFree: () => boolean;
  keepFree: () => void;
  finish: () => void;
  // economy
  openStore: (entry: string) => void;
  buyTap: (productId: string) => void;
  convert: (soul: number) => boolean;
  skipTimer: (missionId: string) => void;
  pull: (count: 1 | 10) => boolean;
  orderCrude: () => boolean;
  /** Design ('room') or Dress (a guy): put option optId in slot i, paying if needed. False = can't afford (store opens). */
  placePiece: (owner: 'room' | Guy, i: number, optId: string, free?: boolean) => boolean;
  signupReminder: (phone: string) => void;
  markRead: (contact: string) => void;
  smallDeliver: () => void;
  smallAnswer: (guy: Guy, option: 0 | 1) => void;
  smallStart: (guy: Guy, option: 0 | 1) => void;
  addMyNote: (text: string) => void;
  deleteMyNote: (id: string) => void;
  resetPrototype: () => void;
  // debug
  debug: { addSoul: (n: number) => void; addCredits: (n: number) => void; reset: () => void; skipTimers: () => void; jump: (id: string) => void; toggleTest: () => void };
}

/** Keep only the current safe-house fields from an older save (the old style / outfit fields are dropped). */
function pick(sh: Partial<Save['safehouse']> | undefined): Partial<Save['safehouse']> {
  if (!sh || typeof sh.design !== 'string') return {};
  return sh;
}

function load(): Save {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const s = JSON.parse(raw) as Save; if (s.v === 1) { const d = newSave(); return { ...d, ...s, safehouse: { ...d.safehouse, lastInvite: s.safehouse?.lastInvite ?? {}, ...pick(s.safehouse) } }; } }
  } catch { /* corrupted or blocked storage: start fresh */ }
  const s = newSave();
  try {
    const q = new URLSearchParams(location.search);
    s.utm = { source: q.get('utm_source') ?? '', campaign: q.get('utm_campaign') ?? '', adVariant: q.get('ad_variant') ?? q.get('utm_content') ?? '' };
  } catch { /* ignore */ }
  return s;
}

function persist(s: Save) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ } }

let toastId = 0;

/** New commons with a flat bonus pay their credits once, with a toast at the top. */
function payCommons(save: Save, results: PullResult[], toast: (t: string, a?: string) => void): Save {
  let s = save;
  for (const b of commonBonus(results)) {
    s = earn(s, { credits: b.amount });
    const sh = shards.find((x) => x.id === b.shardId);
    setTimeout(() => toast(`${sh?.title ?? 'Memory'}  +${b.amount} credits`, ACCENT[sh?.guy ?? '']), 2200);
  }
  return s;
}
const ACCENT: Record<string, string> = { brett: 'var(--brett)', naird: 'var(--naird)', callum: 'var(--callum)' };
const NAME: Record<string, string> = { brett: 'Brett', naird: 'Naird', callum: 'Callum' };

export const useGame = create<State>((set, get) => ({
  save: load(),
  sessionId: crypto.randomUUID(),
  screen: 'title',
  storeEntry: null,
  phoneApp: null,
  sub: null,
  reveal: null,
  viewing: null,
  toasts: [],
  summary: null,
  fakeDoor: null,
  purchased: null,

  set: (p) => set(p),
  go: (screen) => set({ screen, phoneApp: null }),
  toast: (text, accent) => {
    if (get().toasts.some((t) => t.text === text)) return;
    const id = ++toastId;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text, accent }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 2600);
  },

  apply: ({ save, fx }) => {
    set({ save });
    const t = get().toast;
    for (const f of fx) {
      switch (f.type) {
        case 'step': track('step_view', { mission_id: f.scriptId, scene_id: f.sceneId, step_index: f.index }); break;
        case 'choice': track('choice_made', { choice_id: f.choiceId, option_id: f.optionId, mission_id: save.run?.scriptId ?? '' }); break;
        case 'clue': track('evidence_open', { clue_id: f.clueId }); track('phone_open', { app: f.app, contact: '' }); break;
        case 'freeShard': track('shard_free_shown', { guy: f.guy, tier: f.tier, shard_id: f.shardId }); break;
        case 'reroll': track('shard_reroll', { old_shard_id: f.oldId, new_shard_id: f.newId, soul_after: f.soulAfter }); break;
        case 'missionComplete': track('mission_complete', { mission_id: f.id }); break;
        case 'perk': { const sh = shards.find((x) => x.id === f.shardId); t(`${sh?.title ?? 'Memory'}  +${f.amount} ${f.currency}`, ACCENT[sh?.guy ?? '']); break; }
        case 'interest': t(`${NAME[f.guy]} +${f.amount}${f.multiplier > 1 ? `  (×${f.multiplier})` : ''}`, ACCENT[f.guy]); break;
        case 'bonus': t([f.credits ? `+${f.credits} credits` : '', f.soul ? `+${f.soul} soul` : ''].filter(Boolean).join('  ')); break;
        case 'unlock': t(f.feature === 'safehouse' ? 'Safe house unlocked' : 'The Underworld speakeasy is open to you'); break;
        case 'note': t('Case notes updated'); break;
      }
    }
  },

  finishPrologue: () => {
    const s = get().save;
    set({ save: { ...s, cinematic: { ...s.cinematic, seen: true } }, screen: 'cinematic' });
  },
  replayMission: (id) => {
    track('mission_replay', { mission_id: id });
    get().apply(R.startReplay(get().save, id));
    set({ screen: 'mission', summary: null });
  },
  startMission: (id) => {
    let s = get().save;
    if (s.run?.scriptId === id) { set({ screen: 'mission' }); return; }
    if (s.replayOf) { s = R.endReplay(s); set({ save: s }); } // leaving a replay for something else puts the story back
    if (s.run?.scriptId === id) { set({ screen: 'mission' }); return; }
    track('mission_start', { mission_id: id });
    get().apply(R.startScript(s, id));
    set({ screen: 'mission' });
  },
  startInvite: (guy) => {
    track('safehouse_invite', { guy });
    get().apply(R.startScript(get().save, `sh.${guy}`));
    set({ screen: 'mission' });
  },
  next: () => get().apply(R.next(get().save)),
  choose: (id) => get().apply(R.choose(get().save, id)),
  openClue: (id) => get().apply(R.openClue(get().save, id)),
  pickImage: (id) => get().apply(R.pickImage(get().save, id)),
  beginSurge: () => get().apply(R.beginSurge(get().save)),
  rerollFree: () => {
    const s = get().save;
    if (s.wallet.soul < config.rerollCostSoul) { get().openStore('reroll_no_soul'); return false; }
    get().apply(R.rerollFree(s));
    return true;
  },
  keepFree: () => {
    const id = get().save.pendingFree?.shardId;
    get().apply(R.keepFree(get().save));
    if (id) set({ summary: null });
  },
  finish: () => {
    const s = get().save;
    const run = s.run;
    if (!run) return;
    if (run.replay) {
      get().apply(R.finishScript(s));
      set({ screen: 'hub', summary: null });
      get().toast('Replay complete. Your story is unchanged.');
      return;
    }
    const isMission = missionById.has(run.scriptId);
    const shardId = run.freeShard;
    const r = R.finishScript(s);
    get().apply(r);
    const perks = r.fx.flatMap((f) => (f.type === 'perk' ? [{ shardId: f.shardId, currency: f.currency, amount: f.amount }] : []));
    if (isMission) set({ summary: { missionId: run.scriptId, earned: run.earned, shardId, perks } });
    else set({ screen: 'safehouse' });
  },

  openStore: (entry) => { track('store_open', { entry_point: entry }); set({ storeEntry: entry }); },
  buyTap: (productId) => {
    const s = get().save;
    track('buy_tap', { product_id: productId, entry_point: get().storeEntry ?? 'unknown', soul_balance: s.wallet.soul, credit_balance: s.wallet.credits });
    if (config.dummyPurchases) {
      const credits = productCredits(productId);
      track('purchase_dummy', { product_id: productId, credits });
      set({ save: earn(s, { credits }), purchased: { productId, credits } });
      return;
    }
    const r = fakeDoorTap(s, config);
    set({ save: r.save, fakeDoor: { granted: r.granted } });
  },
  convert: (soul) => {
    const s = get().save;
    if (!canAfford(s, { credits: soul * config.creditsPerSoul })) return false;
    track('credits_to_soul', { soul, credits_spent: soul * config.creditsPerSoul });
    set({ save: convertToSoul(s, soul, config) });
    get().toast(`+${soul} soul`);
    return true;
  },
  skipTimer: (id) => {
    track('timer_skip_tap', { mission_id: id });
    const s = get().save;
    if (!canAfford(s, { credits: config.timerSkipCredits })) { get().openStore('timer_skip'); return; }
    set({ save: skipTimer(s, id, config) });
    get().toast('Timer skipped');
  },
  pull: (count) => {
    const s = get().save;
    const cost = count === 10 ? config.tenPullCostSoul : config.pullCostSoul;
    if (s.wallet.soul < cost) { get().openStore('pull_no_soul'); return false; }
    const r = gachaPull({ pity: s.pity, owned: s.owned }, count, shards, config, Math.random, s.settings.testMode);
    const save = payCommons({ ...spend(s, { soul: cost }), pity: r.pity, owned: r.owned }, r.results, get().toast);
    track('pull', { count, soul_spent: cost, credits_spent: 0, source: 'wall', results: r.results.map((x) => ({ id: x.shard.id, tier: x.tier, new: x.isNew })), pity_count: r.pity.sinceSuperRare });
    set({ save, reveal: { results: r.results, source: 'wall' } });
    return true;
  },
  orderCrude: () => {
    const s = get().save;
    const free = config.firstCrudeFree && s.crudeCount === 0;
    const cost = free ? 0 : config.crudeCostCredits;
    if (s.wallet.credits < cost) { get().openStore('speakeasy_no_credits'); return false; }
    const r = gachaPull({ pity: s.pity, owned: s.owned }, 1, shards, config, Math.random, s.settings.testMode);
    const save = payCommons({ ...spend(s, { credits: cost }), pity: r.pity, owned: r.owned, crudeCount: s.crudeCount + 1 }, r.results, get().toast);
    track('crude_order', { credits_spent: cost, free });
    track('pull', { count: 1, soul_spent: 0, credits_spent: cost, source: 'speakeasy', results: r.results.map((x) => ({ id: x.shard.id, tier: x.tier, new: x.isNew })), pity_count: r.pity.sinceSuperRare });
    set({ save, reveal: { results: r.results, source: 'speakeasy' } });
    return true;
  },
  placePiece: (owner, i, optId, free = false) => {
    const s = get().save;
    const slots = owner === 'room' ? studio.room.slots : studio.dress[owner].slots;
    const r = Studio.place(s, owner, slots, i, optId, free);
    if (!r.ok) { get().openStore(`${owner === 'room' ? 'design' : 'fashion'}_no_${r.short}`); return false; }
    const spent = { credits_spent: r.price.credits, soul_spent: r.price.soul, free: r.price.free, move_in: free };
    if (owner === 'room') track('safehouse_style', { slot: slots[i].id, option_id: optId, ...spent });
    else track('safehouse_outfit', { guy: owner, slot: slots[i].id, option_id: optId, ...spent });
    set({ save: r.save });
    return true;
  },
  signupReminder: (phone) => {
    const s = get().save;
    const top = (Object.entries(s.interest) as [Guy, number][]).sort((a, b) => b[1] - a[1])[0][0];
    track('reminder_signup', { channel: 'sms', top_guy: top });
    set({ save: { ...s, reminder: { phone, at: Date.now() } } });
  },
  smallDeliver: () => { const s = get().save; const n = Small.deliverOpeners(s, Date.now()); if (n !== s) set({ save: n }); },
  smallStart: (guy, option) => {
    const s = get().save;
    const st = Small.currentStarter(s, guy);
    if (!st) return;
    track('smalltalk_start', { guy, starter_id: st.id, option });
    set({ save: Small.start(s, guy, option) });
  },
  smallAnswer: (guy, option) => {
    const s = get().save;
    const ex = Small.currentExchange(s, guy);
    if (!ex) return;
    track('smalltalk_reply', { guy, exchange_id: ex.id, option });
    set({ save: Small.answer(s, guy, option, Date.now()) });
  },
  addMyNote: (text) => {
    const t = text.trim();
    if (!t) return;
    const s = get().save;
    // Length only: the note's text stays on the device.
    track('my_note_add', { length: t.length });
    set({ save: { ...s, myNotes: [{ id: `n${Date.now()}`, text: t.slice(0, 2000), at: Date.now() }, ...s.myNotes] } });
  },
  deleteMyNote: (id) => { const s = get().save; set({ save: { ...s, myNotes: s.myNotes.filter((n) => n.id !== id) } }); },
  resetPrototype: () => {
    // Fresh story, same player: keep id, install date and UTM so return-rate stays honest.
    const old = get().save;
    track('prototype_reset');
    analytics.flush(true);
    const fresh = { ...newSave(), playerId: old.playerId, installedAt: old.installedAt, utm: old.utm };
    unsubscribePersist();
    persist(fresh);
    location.replace(location.pathname + location.search);
  },
  markRead: (contact) => { const s = get().save; set({ save: { ...s, phone: { ...s.phone, unread: { ...s.phone.unread, [contact]: 0 } } } }); },

  debug: {
    addSoul: (n) => set((st) => ({ save: { ...st.save, wallet: { ...st.save.wallet, soul: st.save.wallet.soul + n } } })),
    addCredits: (n) => set((st) => ({ save: { ...st.save, wallet: { ...st.save.wallet, credits: st.save.wallet.credits + n } } })),
    reset: () => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } location.href = location.pathname + location.search; },
    skipTimers: () => set((st) => ({ save: { ...st.save, missions: Object.fromEntries(Object.entries(st.save.missions).map(([k, v]) => [k, { ...v, unlockAt: 0 }])) } })),
    jump: (id) => {
      const st = get();
      let s = { ...st.save, run: null, pendingFree: null, replayOf: null };
      const order = ['m1', 'm2', 'm3'];
      const now = Date.now();
      for (const m of order.slice(0, order.indexOf(id))) s = { ...s, missions: { ...s.missions, [m]: { startedAt: now, completedAt: now } } };
      s = { ...s, missions: { ...s.missions, [id]: {} } };
      if (order.indexOf(id) >= 2) s = { ...s, unlocked: { ...s.unlocked, speakeasy: true } };
      set({ save: s, screen: 'hub', summary: null });
      st.toast(`Jumped to ${id}`);
    },
    toggleTest: () => set((st) => ({ save: { ...st.save, settings: { ...st.save.settings, testMode: !st.save.settings.testMode } } })),
  },
}));

// Save after every change.
const unsubscribePersist = useGame.subscribe((s, prev) => { if (s.save !== prev.save) persist(s.save); });

/** Deliver idle messages for completed missions (called on session start). */
export function deliverIdle() {
  const st = useGame.getState();
  let s = st.save;
  const due = idle.messages.filter((m) => s.missions[m.after]?.completedAt && !s.phone.idleDelivered.includes(m.id) && Date.now() - (s.missions[m.after]!.completedAt!) > 60_000);
  if (!due.length) return 0;
  for (const m of due) {
    s = { ...s, phone: { ...s.phone, idleDelivered: [...s.phone.idleDelivered, m.id], threads: { ...s.phone.threads, [m.from]: [...(s.phone.threads[m.from] ?? []), { from: m.from, text: m.text }] }, unread: { ...s.phone.unread, [m.from]: (s.phone.unread[m.from] ?? 0) + 1 } } };
  }
  useGame.setState({ save: s });
  return due.length;
}

export function initSession() {
  const st = useGame.getState();
  const days = () => Math.floor((Date.now() - useGame.getState().save.installedAt) / 86_400_000);
  analytics.init(() => {
    const s = useGame.getState().save;
    return { player_id: s.playerId, session_id: st.sessionId, utm_source: s.utm.source, utm_campaign: s.utm.campaign, ad_variant: s.utm.adVariant, build_version: config.buildVersion, phase: 2 };
  });
  const started = Date.now();
  if (!localStorage.getItem('memory-thief.landed')) { track('landing_view'); try { localStorage.setItem('memory-thief.landed', '1'); } catch { /* ignore */ } }
  track('session_start', { days_since_install: days() });
  let ended = false;
  const end = () => {
    if (ended) return;
    ended = true;
    const g = useGame.getState();
    track('session_end', { days_since_install: days(), seconds: Math.round((Date.now() - started) / 1000) });
    track('quit', { last_screen: g.screen, last_step: g.save.run?.lastStep ?? '' });
    analytics.flush(true);
  };
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') end();
    else if (ended) { ended = false; track('session_start', { days_since_install: days() }); deliverIdle(); }
  });
  window.addEventListener('pagehide', end);
  deliverIdle();
}

export { mulberry32, addShard };
