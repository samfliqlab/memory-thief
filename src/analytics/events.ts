// Every analytics event and its required fields. `track()` is typed against this map,
// so an event fired without its fields fails the TypeScript build.
export interface EventFields {
  landing_view: Record<string, never>;
  cinematic_progress: { percent: 25 | 50 | 75 | 100; skipped: boolean };
  mission_start: { mission_id: string };
  mission_complete: { mission_id: string };
  step_view: { mission_id: string; scene_id: string; step_index: number };
  choice_made: { choice_id: string; option_id: string; mission_id: string };
  phone_open: { app: string; contact: string };
  evidence_open: { clue_id: string };
  shard_free_shown: { guy: string; tier: string; shard_id: string };
  shard_reroll: { old_shard_id: string; new_shard_id: string; soul_after: number };
  pull: { count: number; soul_spent: number; results: { id: string; tier: string; new: boolean }[]; pity_count: number; source: 'wall' | 'speakeasy'; credits_spent: number };
  shard_view: { shard_id: string; seconds: number; video_completed: boolean };
  buy_tap: { product_id: string; entry_point: string; soul_balance: number; credit_balance: number };
  store_open: { entry_point: string };
  purchase_dummy: { product_id: string; credits: number };
  smalltalk_reply: { guy: string; exchange_id: string; option: number };
  mission_replay: { mission_id: string };
  smalltalk_start: { guy: string; starter_id: string; option: 0 | 1 };
  my_note_add: { length: number };
  mission_brief_view: { mission_id: string };
  hint_open: { screen: string; hint: string; idle: boolean };
  prototype_reset: Record<string, never>;
  timer_shown: { mission_id: string };
  timer_skip_tap: { mission_id: string };
  safehouse_style: { slot: string; option_id: string; credits_spent: number; soul_spent: number; free: boolean };
  safehouse_invite: { guy: string };
  safehouse_outfit: { guy: string; slot: string; option_id: string; credits_spent: number; soul_spent: number; free: boolean };
  crude_order: { credits_spent: number; free: boolean };
  credits_to_soul: { soul: number; credits_spent: number };
  reminder_signup: { channel: 'sms'; top_guy: string };
  session_start: { days_since_install: number };
  session_end: { days_since_install: number; seconds: number };
  quit: { last_screen: string; last_step: string };
}
export type EventName = keyof EventFields;

export const EVENT_NAMES: EventName[] = [
  'landing_view', 'cinematic_progress', 'mission_start', 'mission_complete', 'step_view', 'choice_made', 'phone_open',
  'evidence_open', 'shard_free_shown', 'shard_reroll', 'pull', 'shard_view', 'buy_tap', 'purchase_dummy', 'smalltalk_reply', 'smalltalk_start', 'mission_replay', 'my_note_add', 'mission_brief_view', 'hint_open', 'prototype_reset', 'store_open', 'timer_shown',
  'timer_skip_tap', 'safehouse_style', 'safehouse_invite', 'safehouse_outfit', 'crude_order', 'credits_to_soul',
  'reminder_signup', 'session_start', 'session_end', 'quit',
];

export interface CommonFields {
  player_id: string;
  session_id: string;
  ts: number;
  utm_source: string;
  utm_campaign: string;
  ad_variant: string;
  build_version: string;
  phase: 2;
}
export type AnalyticsEvent = { event: EventName } & CommonFields & Record<string, unknown>;
