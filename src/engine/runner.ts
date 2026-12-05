// Script runner. Pure functions over the save: every call returns a new save plus a list of
// effects (for toasts and analytics). The store persists the save after every call.
import { config, shards, scriptById, missionById } from '../content';
import type { Guy, Scene, Script, LeafStepKind } from './types';
import type { ChatMsg, RunState, Save } from '../state/save';
import { program, type Instr, type LeafStep } from './compile';
import { missionPerks, commonBonus, rollFreeShard, addShard, type Rng } from '../gacha/gacha';
import { earn, spend, startNextTimer } from '../economy/economy';

export type Fx =
  | { type: 'interest'; guy: Guy; amount: number; multiplier: number }
  | { type: 'bonus'; credits?: number; soul?: number }
  | { type: 'unlock'; feature: 'safehouse' | 'speakeasy' }
  | { type: 'note'; text: string }
  | { type: 'step'; scriptId: string; sceneId: string; index: number; kind: LeafStepKind }
  | { type: 'choice'; choiceId: string; optionId: string; correct?: boolean }
  | { type: 'clue'; clueId: string; app: string }
  | { type: 'freeShard'; guy: Guy; shardId: string; tier: string }
  | { type: 'reroll'; oldId: string; newId: string; soulAfter: number }
  | { type: 'missionComplete'; id: string }
  | { type: 'perk'; shardId: string; currency: 'credits' | 'soul'; amount: number }
  | { type: 'scriptEnd'; id: string }
  | { type: 'imagePick'; target: string; optionId: string };

export interface Result { save: Save; fx: Fx[] }

/** Steps that wait for the player. Everything else runs instantly. */
const INTERACTIVE = new Set<LeafStepKind>(['line', 'msg', 'voice', 'photo', 'radio', 'lockscreen', 'notif', 'choice', 'deduction', 'present', 'imagePick', 'evidence', 'exhibit', 'surge', 'zoom', 'design', 'end']);

export function getScript(id: string): Script {
  const s = scriptById(id);
  if (!s) throw new Error(`unknown script ${id}`);
  return s;
}

export function currentScene(save: Save): Scene | null {
  if (!save.run) return null;
  return getScript(save.run.scriptId).scenes[save.run.sceneIdx] ?? null;
}

export function currentInstr(save: Save): Extract<Instr, { op: 'step' }> | null {
  const scene = currentScene(save);
  if (!scene || !save.run) return null;
  const ins = program(scene)[save.run.pc];
  return ins && ins.op === 'step' ? ins : null;
}

export function currentStep(save: Save): LeafStep | null {
  return currentInstr(save)?.step ?? null;
}

function pushChat(save: Save, msg: ChatMsg, thread?: string): Save {
  // Nia's own lines and narration belong to whichever conversation is open.
  if (!msg.to && (msg.from === 'nia' || msg.kind === 'system' || msg.kind === 'inner')) {
    const to = thread ?? threadPartner(save);
    if (to) msg = { ...msg, to };
  }
  const run = save.run ? { ...save.run, chat: [...save.run.chat, msg] } : null;
  let phone = save.phone;
  if (thread) phone = { ...phone, threads: { ...phone.threads, [thread]: [...(phone.threads[thread] ?? []), msg] } };
  return { ...save, run, phone };
}

/** Who Nia is texting in the current phone scene: the last contact who wrote in it. */
function threadPartner(save: Save): string | undefined {
  const chat = save.run?.chat ?? [];
  for (let i = chat.length - 1; i >= 0; i--) {
    const m = chat[i];
    if (m.from !== 'nia' && m.kind !== 'system' && m.kind !== 'inner' && m.kind !== 'radio' && !['narration', 'nia_inner'].includes(m.from)) return m.from;
  }
  return undefined;
}

function addNote(save: Save, id: string, text: string): Save {
  if (save.phone.notes.some((n) => n.id === id)) return save;
  return { ...save, phone: { ...save.phone, notes: [...save.phone.notes, { id, text }] } };
}

/** Apply interest. (Shard perks pay currency on missions now, they no longer scale interest.) */
function applyInterest(save: Save, interest: Partial<Record<Guy, number>> | undefined, fx: Fx[]): Save {
  if (!interest) return save;
  let s = save;
  for (const [g, base] of Object.entries(interest) as [Guy, number][]) {
    const multiplier = 1;
    const amount = base;
    s = { ...s, interest: { ...s.interest, [g]: s.interest[g] + amount } };
    if (s.run) s = { ...s, run: { ...s.run, earned: { ...s.run.earned, interest: { ...s.run.earned.interest, [g]: (s.run.earned.interest[g] ?? 0) + amount } } } };
    fx.push({ type: 'interest', guy: g, amount, multiplier });
  }
  return s;
}

function applyBonus(save: Save, bonus: { credits?: number; soul?: number } | undefined, fx: Fx[]): Save {
  if (!bonus) return save;
  let s = earn(save, bonus);
  if (s.run) s = { ...s, run: { ...s.run, earned: { ...s.run.earned, credits: s.run.earned.credits + (bonus.credits ?? 0), soul: s.run.earned.soul + (bonus.soul ?? 0) } } };
  fx.push({ type: 'bonus', ...bonus });
  return s;
}

/** Run instant instructions until the next step that waits for the player. */
function settle(save: Save, fx: Fx[]): Save {
  let s = save;
  for (let guard = 0; guard < 10_000; guard++) {
    if (!s.run) return s;
    const script = getScript(s.run.scriptId);
    const scene = script.scenes[s.run.sceneIdx];
    if (!scene) return s; // past the last scene: the UI shows the summary via endOfScript
    const prog = program(scene);
    const ins = prog[s.run.pc];
    const run = s.run;
    if (!ins) {
      // next scene; the background carries over, the phone chat log does not
      s = { ...s, run: { ...run, sceneIdx: run.sceneIdx + 1, pc: 0, chat: [] } };
      continue;
    }
    if (ins.op === 'jump') { s = { ...s, run: { ...run, pc: ins.to } }; continue; }
    if (ins.op === 'retry') { s = { ...s, run: { ...run, pc: ins.to } }; continue; }
    if (ins.op === 'again') {
      const list = prog[ins.to] as Extract<Instr, { op: 'step' }>;
      const st = list.step as Extract<LeafStep, { kind: 'present' }>;
      const done = (run.tried[st.id] ?? []).length >= st.options.length;
      s = { ...s, run: { ...run, pc: done ? list.after! : ins.to } };
      continue;
    }
    if (ins.op === 'ifNot') { s = { ...s, run: { ...run, pc: s.flags[ins.flag] ? run.pc + 1 : ins.to } }; continue; }
    if (ins.op === 'gotoScene') {
      const idx = script.scenes.findIndex((sc) => sc.id === ins.scene);
      s = { ...s, run: { ...run, sceneIdx: idx, pc: 0, chat: [] } };
      continue;
    }
    const step = ins.step;
    if (!INTERACTIVE.has(step.kind) || ((step.kind === 'surge' || step.kind === 'design') && run.replay)) { // replays skip the free shard and the safe-house intro design
      if (step.kind === 'bg') s = { ...s, run: { ...run, bg: step.shot } };
      else if (step.kind === 'countdown') s = { ...s, countdown: step.value };
      else if (step.kind === 'note') { s = addNote(s, step.id, step.text); fx.push({ type: 'note', text: step.text }); }
      else if (step.kind === 'unlock') { s = { ...s, unlocked: { ...s.unlocked, [step.feature]: true } }; fx.push({ type: 'unlock', feature: step.feature }); }
      s = { ...s, run: { ...s.run!, pc: s.run!.pc + 1 } };
      continue;
    }
    // Reached a step that waits for the player.
    fx.push({ type: 'step', scriptId: run.scriptId, sceneId: scene.id, index: run.pc, kind: step.kind });
    s = { ...s, run: { ...s.run!, lastStep: `${scene.id}#${run.pc}` } };
    if (scene.mode === 'phone') {
      if (step.kind === 'msg') s = pushChat(s, { from: step.from, text: step.text }, step.from);
      if (step.kind === 'voice') s = pushChat(s, { from: step.from, text: step.text, kind: 'voice', media: step.audio }, step.from);
      if (step.kind === 'photo') s = pushChat(s, { from: step.from, text: step.caption ?? '', kind: 'photo', media: step.shot }, step.from);
      if (step.kind === 'radio') s = pushChat(s, { from: 'dispatch', text: step.text, kind: 'radio', media: step.audio });
      if (step.kind === 'line') s = pushChat(s, { from: step.who, text: step.text, kind: step.who === 'nia_inner' ? 'inner' : step.who === 'narration' ? 'system' : 'msg' });
    }
    if (step.kind === 'lockscreen') s = { ...s, countdown: step.countdown };
    return s;
  }
  throw new Error('runner loop guard tripped');
}

export function startScript(save: Save, scriptId: string, now = Date.now(), opts: { replay?: boolean } = {}): Result {
  const fx: Fx[] = [];
  const run: RunState = { replay: opts.replay || undefined, scriptId, sceneIdx: 0, pc: 0, bg: null, chat: [], tried: {}, opened: {}, earned: { credits: 0, soul: 0, interest: {} }, lastStep: '' };
  let s: Save = { ...save, run };
  if (missionById.has(scriptId) && !opts.replay) s = { ...s, missions: { ...s.missions, [scriptId]: { ...s.missions[scriptId], startedAt: s.missions[scriptId]?.startedAt ?? now } } };
  s = settle(s, fx);
  return { save: s, fx };
}

/** Advance past a passive step (line, msg, lockscreen, notif...). */
export function next(save: Save): Result {
  const fx: Fx[] = [];
  if (!save.run) return { save, fx };
  let s = save;
  const step = currentStep(s);
  if (step?.kind === 'notif' && step.replyText) s = pushChat(s, { from: 'nia', text: step.replyText }, step.from);
  s = { ...s, run: { ...s.run!, pc: s.run!.pc + 1 } };
  return { save: settle(s, fx), fx };
}

export function choose(save: Save, optionId: string): Result {
  const fx: Fx[] = [];
  const ins = currentInstr(save);
  if (!ins || (ins.step.kind !== 'choice' && ins.step.kind !== 'deduction' && ins.step.kind !== 'present')) throw new Error('not at a choice');
  const step = ins.step;
  const opt = step.options.find((o) => o.id === optionId);
  if (!opt) throw new Error(`unknown option ${optionId}`);
  let s = save;
  const scene = currentScene(s)!;
  if (scene.mode === 'phone') s = pushChat(s, { from: 'nia', text: opt.text }, threadPartner(s));
  fx.push({ type: 'choice', choiceId: step.id, optionId, correct: step.kind === 'deduction' ? !!opt.correct : opt.correct });
  if ((step.kind === 'deduction' && !opt.correct) || step.kind === 'present') {
    s = { ...s, run: { ...s.run!, tried: { ...s.run!.tried, [step.id]: [...(s.run!.tried[step.id] ?? []), optionId] } } };
  }
  if (!s.run!.replay) {
    s = applyInterest(s, opt.interest, fx);
    s = applyBonus(s, opt.bonus, fx);
  }
  if (opt.flags?.length) s = { ...s, flags: { ...s.flags, ...Object.fromEntries(opt.flags.map((f) => [f, true])) } };
  s = { ...s, run: { ...s.run!, pc: ins.targets![optionId] } };
  return { save: settle(s, fx), fx };
}

export function openClue(save: Save, clueId: string): Result {
  const fx: Fx[] = [];
  const step = currentStep(save);
  if (step?.kind !== 'evidence') throw new Error('not at evidence');
  const clue = step.clues.find((c) => c.id === clueId)!;
  const already = save.run!.opened[step.id] ?? [];
  if (already.includes(clueId)) return { save, fx };
  let s: Save = { ...save, run: { ...save.run!, opened: { ...save.run!.opened, [step.id]: [...already, clueId] } } };
  if (clue.reveal) { s = addNote(s, `clue.${clueId}`, clue.reveal); fx.push({ type: 'note', text: clue.reveal }); }
  if (!s.phone.seenClues.includes(clueId)) s = { ...s, phone: { ...s.phone, seenClues: [...s.phone.seenClues, clueId] } };
  for (const r of clue.reply ?? []) s = pushChat(s, { from: r.from, text: r.text, kind: r.from === 'narration' ? 'system' : 'msg' }, r.from === 'narration' ? undefined : r.from);
  fx.push({ type: 'clue', clueId, app: clue.app });
  return { save: s, fx };
}

export function evidenceDone(save: Save): boolean {
  const step = currentStep(save);
  if (step?.kind !== 'evidence') return false;
  const opened = save.run!.opened[step.id] ?? [];
  return step.clues.every((c) => opened.includes(c.id));
}

export function pickImage(save: Save, optionId: string): Result {
  const fx: Fx[] = [];
  const step = currentStep(save);
  if (step?.kind !== 'imagePick') throw new Error('not at imagePick');
  const opt = step.options.find((o) => o.id === optionId)!;
  let s: Save = { ...save, run: { ...save.run!, bg: opt.shot } };
  fx.push({ type: 'imagePick', target: step.target, optionId });
  const r = next(s);
  return { save: r.save, fx: [...fx, ...r.fx] };
}

// ---- Memory surge: free shard, keep or reroll ----

export function beginSurge(save: Save, rng: Rng = Math.random): Result {
  const step = currentStep(save);
  if (step?.kind !== 'surge') throw new Error('not at surge');
  if (save.pendingFree) return { save, fx: [] };
  const shard = rollFreeShard(step.guy, save.owned, shards, config, rng);
  return {
    save: { ...save, pendingFree: { scriptId: save.run!.scriptId, guy: step.guy, shardId: shard.id, rerolls: 0 } },
    fx: [{ type: 'freeShard', guy: step.guy, shardId: shard.id, tier: shard.tier }],
  };
}

export function rerollFree(save: Save, rng: Rng = Math.random): Result {
  const p = save.pendingFree;
  if (!p) throw new Error('no pending shard');
  let s = spend(save, { soul: config.rerollCostSoul });
  const shard = rollFreeShard(p.guy, s.owned, shards, config, rng, p.shardId);
  s = { ...s, pendingFree: { ...p, shardId: shard.id, rerolls: p.rerolls + 1 } };
  return {
    save: s,
    fx: [
      { type: 'reroll', oldId: p.shardId, newId: shard.id, soulAfter: s.wallet.soul },
      { type: 'freeShard', guy: p.guy, shardId: shard.id, tier: shard.tier },
    ],
  };
}

export function keepFree(save: Save, now = Date.now()): Result {
  const p = save.pendingFree;
  if (!p) throw new Error('no pending shard');
  const shard = shards.find((x) => x.id === p.shardId)!;
  const added = addShard(save.owned, shard, config, now);
  let s: Save = { ...save, owned: added.owned, pendingFree: null, run: save.run ? { ...save.run, freeShard: shard.id } : null };
  const bonus = commonBonus([{ shard, isNew: added.isNew }]);
  for (const b of bonus) s = earn(s, { credits: b.amount });
  const r = next(s);
  return { save: r.save, fx: [...bonus.map((b) => ({ type: 'perk' as const, ...b })), ...r.fx] };
}

// ---- End of a script ----

export function isLastInScene(save: Save): boolean {
  const scene = currentScene(save);
  if (!scene || !save.run) return true;
  const prog = program(scene);
  for (let pc = save.run.pc + 1; pc < prog.length; pc++) {
    const ins = prog[pc];
    if (ins.op === 'step' && INTERACTIVE.has(ins.step.kind)) return false;
  }
  return true;
}

export function atEnd(save: Save): boolean {
  if (!save.run) return false;
  const step = currentStep(save);
  return step?.kind === 'end' || !currentScene(save);
}

/** Finish the current script: apply mission rewards, start the next timer, clear the run. */
export function finishScript(save: Save, now = Date.now()): Result {
  const fx: Fx[] = [];
  if (!save.run) return { save, fx };
  const id = save.run.scriptId;
  if (save.run.replay) return { save: endReplay(save), fx: [{ type: 'scriptEnd', id }] };
  let s = save;
  const mission = missionById.get(id);
  if (mission) {
    s = earn(s, { credits: mission.rewards.credits, soul: mission.rewards.soul });
    // Shard perks: only the mission lead's shards pay out on his mission.
    for (const p of missionPerks(s.owned, mission.lead, shards, { credits: mission.rewards.credits, soul: mission.rewards.soul })) {
      s = earn(s, { [p.currency]: p.amount });
      fx.push({ type: 'perk', ...p });
    }
    s = { ...s, missions: { ...s.missions, [id]: { ...s.missions[id], completedAt: now } }, countdown: mission.countdownAfter };
    s = startNextTimer(s, id, config, now);
    const step = currentStep(save);
    if (step?.kind === 'end' && step.actEnd) s = { ...s, actComplete: true };
    fx.push({ type: 'missionComplete', id });
  } else {
    const guy = (['brett', 'naird', 'callum'] as Guy[]).find((g) => id === `sh.${g}`);
    if (guy) s = { ...s, safehouse: { ...s.safehouse, lastInvite: { ...s.safehouse.lastInvite, [guy]: now } } };
  }
  fx.push({ type: 'scriptEnd', id });
  return { save: { ...s, run: null }, fx };
}

// ---- Replays ----

/** Start replaying a finished mission. The current save (including any run in progress) is kept aside. */
export function startReplay(save: Save, scriptId: string, now = Date.now()): Result {
  const base = save.replayOf ? endReplay(save) : save;
  return startScript({ ...base, replayOf: { ...base, replayOf: null } }, scriptId, now, { replay: true });
}

/** Put the save back exactly as it was before the replay (settings and wallet changes made meanwhile are kept). */
export function endReplay(save: Save): Save {
  if (!save.replayOf) return { ...save, run: save.run?.replay ? null : save.run };
  return { ...save.replayOf, replayOf: null, settings: save.settings, wallet: save.wallet, owned: save.owned, pity: save.pity, safehouse: save.safehouse, small: save.small };
}
