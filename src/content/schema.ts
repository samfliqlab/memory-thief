import { z } from 'zod';

export const GUYS = ['brett', 'naird', 'callum'] as const;
export const Guy = z.enum(GUYS);
export type Guy = z.infer<typeof Guy>;

export const CharacterId = z.enum([
  'nia', 'nia_inner', 'narration', 'brett', 'naird', 'callum', 'allan', 'keeper', 'bouncer', 'dispatch', 'unknown',
]);
export type CharacterId = z.infer<typeof CharacterId>;

export const Tier = z.enum(['common', 'rare', 'superRare']);
export type Tier = z.infer<typeof Tier>;

const Interest = z.partialRecord(Guy, z.number().int());
const Bonus = z.object({ credits: z.number().int().optional(), soul: z.number().int().optional() });
const Reply = z.object({ from: CharacterId, text: z.string().min(1) });

// Steps are recursive (choice.then, if.then/else), so declare the type first.
export type Step =
  | { kind: 'bg'; shot: string }
  | { kind: 'line'; who: CharacterId; text: string }
  | { kind: 'choice'; id: string; prompt?: string; options: ChoiceOption[] }
  | { kind: 'deduction'; id: string; prompt?: string; options: ChoiceOption[] }
  /** Player picks the order: each option plays once, then the list comes back until all are used. */
  | { kind: 'present'; id: string; prompt?: string; options: ChoiceOption[] }
  | { kind: 'imagePick'; id: string; prompt: string; target: string; options: { id: string; label: string; shot: string }[] }
  | { kind: 'msg'; from: CharacterId; text: string }
  | { kind: 'voice'; from: CharacterId; audio: string; text: string }
  | { kind: 'photo'; from: CharacterId; shot: string; caption?: string }
  | { kind: 'radio'; audio: string; text: string }
  | { kind: 'evidence'; id: string; prompt: string; clues: Clue[] }
  | { kind: 'exhibit'; prompt?: string; clue: Clue }
  | { kind: 'lockscreen'; time: string; countdown: string }
  | { kind: 'countdown'; value: string }
  | { kind: 'notif'; from: CharacterId; text: string; replyText?: string }
  | { kind: 'note'; id: string; text: string }
  | { kind: 'surge'; guy: Guy; shot: string; flash: string }
  | { kind: 'unlock'; feature: 'safehouse' | 'speakeasy' }
  | { kind: 'zoom'; shot: string; to: string; x: number; y: number }
  | { kind: 'design' }
  | { kind: 'if'; flag: string; then: Step[]; else?: Step[] }
  | { kind: 'end'; actEnd?: boolean };

export type ChoiceOption = {
  id: string;
  text: string;
  interest?: Partial<Record<Guy, number>>;
  flags?: string[];
  reply?: { from: CharacterId; text: string };
  then?: Step[];
  bonus?: { credits?: number; soul?: number };
  goto?: string;
  correct?: boolean;
};

export type Clue = z.infer<typeof ClueSchema>;
const ClueSchema = z.object({
  id: z.string(),
  title: z.string(),
  app: z.enum(['notes', 'photos', 'radio', 'snap', 'podcasts']),
  kind: z.enum(['log', 'photo', 'audio', 'snap']),
  lines: z.array(z.string()).optional(),
  shot: z.string().optional(),
  audio: z.string().optional(),
  transcript: z.string().optional(),
  reveal: z.string().optional(),
  reply: z.array(Reply).optional(),
  profile: z.object({ handle: z.string(), name: z.string(), bio: z.string(), followers: z.string(), avatar: z.string() }).optional(),
  posts: z.array(z.object({ shot: z.string(), caption: z.string(), likes: z.string() })).optional(),
});

const OptionSchema: z.ZodType<ChoiceOption> = z.lazy(() =>
  z.object({
    id: z.string(),
    text: z.string().min(1),
    interest: Interest.optional(),
    flags: z.array(z.string()).optional(),
    reply: Reply.optional(),
    then: z.array(StepSchema).optional(),
    bonus: Bonus.optional(),
    goto: z.string().optional(),
    correct: z.boolean().optional(),
  }).strict(),
);

export const StepSchema: z.ZodType<Step> = z.lazy(() =>
  z.discriminatedUnion('kind', [
    z.object({ kind: z.literal('bg'), shot: z.string() }).strict(),
    z.object({ kind: z.literal('line'), who: CharacterId, text: z.string().min(1) }).strict(),
    z.object({ kind: z.literal('choice'), id: z.string(), prompt: z.string().optional(), options: z.array(OptionSchema).min(2).max(4) }).strict(),
    z.object({ kind: z.literal('deduction'), id: z.string(), prompt: z.string().optional(), options: z.array(OptionSchema).min(2).max(4) }).strict()
      .refine((s) => s.options.filter((o) => o.correct).length === 1, 'deduction needs exactly one correct option'),
    z.object({ kind: z.literal('present'), id: z.string(), prompt: z.string().optional(), options: z.array(OptionSchema).min(2).max(4) }).strict(),
    z.object({ kind: z.literal('imagePick'), id: z.string(), prompt: z.string(), target: z.string(),
      options: z.array(z.object({ id: z.string(), label: z.string(), shot: z.string() })).length(3) }).strict(),
    z.object({ kind: z.literal('msg'), from: CharacterId, text: z.string().min(1) }).strict(),
    z.object({ kind: z.literal('voice'), from: CharacterId, audio: z.string(), text: z.string() }).strict(),
    z.object({ kind: z.literal('photo'), from: CharacterId, shot: z.string(), caption: z.string().optional() }).strict(),
    z.object({ kind: z.literal('radio'), audio: z.string(), text: z.string() }).strict(),
    z.object({ kind: z.literal('evidence'), id: z.string(), prompt: z.string(), clues: z.array(ClueSchema).min(1) }).strict(),
    z.object({ kind: z.literal('exhibit'), prompt: z.string().optional(), clue: ClueSchema }).strict(),
    z.object({ kind: z.literal('lockscreen'), time: z.string(), countdown: z.string() }).strict(),
    z.object({ kind: z.literal('countdown'), value: z.string() }).strict(),
    z.object({ kind: z.literal('notif'), from: CharacterId, text: z.string(), replyText: z.string().optional() }).strict(),
    z.object({ kind: z.literal('note'), id: z.string(), text: z.string() }).strict(),
    z.object({ kind: z.literal('surge'), guy: Guy, shot: z.string(), flash: z.string() }).strict(),
    z.object({ kind: z.literal('unlock'), feature: z.enum(['safehouse', 'speakeasy']) }).strict(),
    z.object({ kind: z.literal('zoom'), shot: z.string(), to: z.string(), x: z.number().min(0).max(1), y: z.number().min(0).max(1) }).strict(),
    z.object({ kind: z.literal('design') }).strict(),
    z.object({ kind: z.literal('if'), flag: z.string(), then: z.array(StepSchema), else: z.array(StepSchema).optional() }).strict(),
    z.object({ kind: z.literal('end'), actEnd: z.boolean().optional() }).strict(),
  ]),
);

export const SceneSchema = z.object({
  id: z.string(),
  title: z.string().optional(),
  mode: z.enum(['story', 'phone']),
  music: z.string().optional(),
  steps: z.array(StepSchema).min(1),
});
export type Scene = z.infer<typeof SceneSchema>;

export const MissionSchema = z.object({
  id: z.string(),
  title: z.string(),
  type: z.enum(['official', 'secret']),
  typeLabel: z.string(),
  lead: Guy,
  goal: z.string(),
  /** Briefing shown before the mission starts. */
  setup: z.object({ where: z.string(), situation: z.array(z.string()).min(1), who: z.array(CharacterId) }),
  lengthMinutes: z.number(),
  rewards: z.object({ credits: z.number().int(), soul: z.number().int(), freeShardGuy: Guy }),
  caseProgress: z.string(),
  teaser: z.string(),
  countdownAfter: z.string(),
  cover: z.string(),
  scenes: z.array(SceneSchema).min(1),
});
export type Mission = z.infer<typeof MissionSchema>;

/** A script is anything the runner can play: missions and safe house invites. */
export type Script = { id: string; scenes: Scene[] };

export const ShardSchema = z.object({
  id: z.string(),
  guy: Guy,
  tier: Tier,
  title: z.string(),
  line: z.string(),
  draft: z.boolean().optional(),
  kind: z.enum(['photo', 'voice', 'video']).optional(),
  voiceText: z.string().optional(),
  scene: z.string().optional(),
  media: z.object({ image: z.string().optional(), audio: z.string().optional(), video: z.string().optional(), poster: z.string().optional() }),
  /** Mission perk for this shard's guy: rare = +pct% of one currency, super rare = ×times, common = flat credits (or none). */
  perk: z.object({ currency: z.enum(['credits', 'soul']), pct: z.number().optional(), times: z.number().optional(), flat: z.number().int().optional() }).strict().optional(),
});
export type Shard = z.infer<typeof ShardSchema>;
export const ShardsSchema = z.array(ShardSchema).superRefine((list, ctx) => {
  for (const g of GUYS) {
    const mine = list.filter((s) => s.guy === g);
    const count = (t: Tier) => mine.filter((s) => s.tier === t).length;
    if (mine.length !== 12 || count('common') !== 8 || count('rare') !== 3 || count('superRare') !== 1)
      ctx.addIssue({ code: 'custom', message: `${g} needs 12 shards: 8 common, 3 rare, 1 super rare` });
  }
  const ids = new Set(list.map((s) => s.id));
  if (ids.size !== list.length) ctx.addIssue({ code: 'custom', message: 'duplicate shard ids' });
  // Perk rules: rares 5-50% (at most 20% of rares above 10%), super rares ×2, half the commons 1-10 flat credits.
  const bad = (id: string, why: string) => ctx.addIssue({ code: 'custom', message: `${id}: ${why}` });
  const rares = list.filter((s) => s.tier === 'rare');
  for (const s of list) {
    const p = s.perk;
    if (s.tier === 'rare' && !(p?.pct && p.pct >= 5 && p.pct <= 50 && !p.times && !p.flat)) bad(s.id, 'rare needs a perk of 5-50 pct');
    if (s.tier === 'superRare' && !(p?.times === 2 && !p.pct && !p.flat)) bad(s.id, 'super rare needs a ×2 perk');
    if (s.tier === 'common' && p && !(p.currency === 'credits' && p.flat && p.flat >= 1 && p.flat <= 10 && !p.pct && !p.times)) bad(s.id, 'common perk must be 1-10 flat credits');
  }
  if (rares.filter((s) => (s.perk?.pct ?? 0) > 10).length > Math.ceil(rares.length * 0.2)) ctx.addIssue({ code: 'custom', message: 'too many rares above 10%' });
  for (const g of GUYS) {
    const commons = list.filter((s) => s.guy === g && s.tier === 'common');
    if (commons.filter((s) => s.perk).length * 2 !== commons.length) ctx.addIssue({ code: 'custom', message: `${g}: exactly half the commons should earn credits` });
  }
});

export const ConfigSchema = z.object({
  buildVersion: z.string(),
  startingWallet: z.object({ credits: z.number(), soul: z.number() }),
  creditsPerSoul: z.number(),
  pullCostSoul: z.number(),
  tenPullCostSoul: z.number(),
  rerollCostSoul: z.number(),
  rates: z.object({ superRare: z.number(), rare: z.number(), common: z.number() }),
  rareGuaranteeEvery: z.number(),
  softPityStart: z.number(),
  hardPity: z.number(),
  softPityStep: z.number(),
  maxShardLevel: z.number(),
  missionTimerHours: z.number(),
  timerSkipCredits: z.number(),
  crudeCostCredits: z.number(),
  firstCrudeFree: z.boolean(),
  fakeDoorGiftSoul: z.number(),
  /** true: store taps complete a pretend purchase and grant the credits (no payment is taken). false: fake-door message. */
  dummyPurchases: z.boolean(),
  inviteCooldownHours: z.number(),
  analytics: z.object({ endpoint: z.string(), batchSize: z.number(), posthogKey: z.string(), posthogHost: z.string() }),
  testMode: z.object({ compressPity: z.boolean(), softPityStart: z.number(), hardPity: z.number() }),
}).refine((c) => Math.abs(c.rates.common + c.rates.rare + c.rates.superRare - 1) < 1e-9, 'rates must sum to 1');
export type Config = z.infer<typeof ConfigSchema>;

export const CharactersSchema = z.record(z.string(), z.object({
  name: z.string(), short: z.string(), /** Name in Nia's phone, if different (Allan is "Dad"). */ contact: z.string().optional(), /** Nameplate in story scenes, if different (Allan is "Your Dad"). */ pov: z.string().optional(), accent: z.string(), avatar: z.string().optional(), species: z.string().optional(),
}));

export const SafehouseSchema = z.object({
  room: z.object({ title: z.string(), baseShot: z.string() }),
  invites: z.record(Guy, z.object({ id: z.string(), title: z.string(), placeholder: z.boolean().optional(), scenes: z.array(SceneSchema) })),
});

/** Design (room) and Dress (guys): slots filled in order, three options each. See content/studio.json. */
const StudioOption = z.object({ id: z.enum(['1', '2', '3']), label: z.string(), desc: z.string(),
  price: z.object({ credits: z.number().int().positive().optional(), soul: z.number().int().positive().optional() }).strict()
    .refine((p) => (p.credits ? 1 : 0) + (p.soul ? 1 : 0) === 1, 'price is credits or soul') }).strict();
const StudioSlot = z.object({ id: z.string(), label: z.string(), options: z.array(StudioOption).length(3) }).strict();
export const StudioSchema = z.object({
  _note: z.string().optional(),
  room: z.object({ title: z.string(), clayPrompt: z.string(), slots: z.array(StudioSlot).length(3) }).strict(),
  dress: z.record(Guy, z.object({ code: z.string(), backdrop: z.string(), slots: z.array(StudioSlot).length(3) }).strict()),
}).strict();
export type Studio = z.infer<typeof StudioSchema>;
export type StudioSlot = z.infer<typeof StudioSlot>;
export type StudioOption = z.infer<typeof StudioOption>;

export const IdleSchema = z.object({
  draft: z.boolean().optional(),
  messages: z.array(z.object({ id: z.string(), after: z.string(), from: CharacterId, text: z.string() })),
});
export const ContactsSchema = z.object({
  order: z.array(CharacterId),
  seed: z.array(z.object({ from: CharacterId, text: z.string(), ts: z.string(), contactName: z.string().optional() })),
  radio: z.array(z.object({ id: z.string(), title: z.string(), audio: z.string(), transcript: z.string() })),
});
const SmallEx = z.object({ id: z.string(), them: z.string(), options: z.array(z.object({ text: z.string(), reply: z.string() })).length(2) });
const Starter = z.object({ id: z.string(), options: z.array(z.object({ text: z.string(), reply: z.string() })).length(2) }).strict();
export const SmalltalkSchema = z.object({ _note: z.string().optional(), cooldownMinutes: z.number(), brett: z.array(SmallEx), naird: z.array(SmallEx), callum: z.array(SmallEx),
  /** Nia texts first, any time: two options, he answers. They cycle. */
  starters: z.object({ brett: z.array(Starter).min(1), naird: z.array(Starter).min(1), callum: z.array(Starter).min(1) }) });
export const HintsSchema = z.object({
  _note: z.string().optional(),
  missions: z.record(z.string(), z.string()),
  scenes: z.record(z.string(), z.string()),
  steps: z.record(z.string(), z.string()),
  screens: z.record(z.string(), z.string()),
});
export const SpeakeasySchema = z.object({ title: z.string(), shot: z.string(), draft: z.boolean().optional(), greetings: z.array(z.string()), firstFree: z.string() });
export const ManifestSchema = z.object({
  style: z.string(),
  shots: z.array(z.object({ code: z.string(), group: z.string(), description: z.string(), prompt: z.string() }).passthrough()),
}).passthrough();
