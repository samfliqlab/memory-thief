// Loads every content file and validates it with Zod. A writer's typo shows up as a clear
// message naming the file and the path inside it, instead of a broken game.
import { z } from 'zod';
import m1 from '../../content/missions/m1.json';
import m2 from '../../content/missions/m2.json';
import m3 from '../../content/missions/m3.json';
import shardsJson from '../../content/shards.json';
import charactersJson from '../../content/characters.json';
import configJson from '../../content/config.json';
import safehouseJson from '../../content/safehouse.json';
import idleJson from '../../content/phone/idle.json';
import contactsJson from '../../content/phone/contacts.json';
import smalltalkJson from '../../content/phone/smalltalk.json';
import studioJson from '../../content/studio.json';
import hintsJson from '../../content/hints.json';
import speakeasyJson from '../../content/speakeasy.json';
import manifestJson from '../../content/media-manifest.json';
import {
  MissionSchema, ShardsSchema, CharactersSchema, ConfigSchema, SafehouseSchema, IdleSchema, ContactsSchema, SmalltalkSchema, HintsSchema, StudioSchema,
  SpeakeasySchema, ManifestSchema, type Mission, type Step, type Script, type Shard, type Guy, GUYS,
} from './schema';

export class ContentError extends Error {}

function parse<T>(file: string, schema: z.ZodType<T>, data: unknown): T {
  const r = schema.safeParse(data);
  if (!r.success) {
    const issues = r.error.issues.slice(0, 5).map((i) => `  ${i.path.join('.') || '(root)'}: ${i.message}`).join('\n');
    throw new ContentError(`content/${file} is invalid:\n${issues}`);
  }
  return r.data;
}

export const config = parse('config.json', ConfigSchema, configJson);
export const missions: Mission[] = [
  parse('missions/m1.json', MissionSchema, m1),
  parse('missions/m2.json', MissionSchema, m2),
  parse('missions/m3.json', MissionSchema, m3),
];
export const shards: Shard[] = parse('shards.json', ShardsSchema, shardsJson);
export const characters = parse('characters.json', CharactersSchema, charactersJson);
export const safehouse = parse('safehouse.json', SafehouseSchema, safehouseJson);
export const idle = parse('phone/idle.json', IdleSchema, idleJson);
export const contacts = parse('phone/contacts.json', ContactsSchema, contactsJson);
export const hints = parse('hints.json', HintsSchema, hintsJson);
export const smalltalk = parse('phone/smalltalk.json', SmalltalkSchema, smalltalkJson);
export const studio = parse('studio.json', StudioSchema, studioJson);
export const speakeasy = parse('speakeasy.json', SpeakeasySchema, speakeasyJson);
export const manifest = parse('media-manifest.json', ManifestSchema, manifestJson);

export const shotInfo = new Map(manifest.shots.map((s) => [s.code, s]));
export const shardById = new Map(shards.map((s) => [s.id, s]));
export const missionById = new Map(missions.map((m) => [m.id, m]));

export const inviteScripts: Record<Guy, Script> = Object.fromEntries(
  GUYS.map((g) => [g, { id: safehouse.invites[g].id, scenes: safehouse.invites[g].scenes }]),
) as Record<Guy, Script>;

export function scriptById(id: string): Script | undefined {
  return missionById.get(id) ?? Object.values(inviteScripts).find((s) => s.id === id);
}

/** Walk every step, including nested branches. */
export function* walkSteps(steps: Step[]): Generator<Step> {
  for (const s of steps) {
    yield s;
    if (s.kind === 'if') { yield* walkSteps(s.then); if (s.else) yield* walkSteps(s.else); }
    if (s.kind === 'choice' || s.kind === 'deduction' || s.kind === 'present') for (const o of s.options) if (o.then) yield* walkSteps(o.then);
  }
}

/** Cross-file checks Zod can't do on its own. Returns a list of problems (empty = fine). */
export function crossCheck(): string[] {
  const problems: string[] = [];
  const choiceIds = new Set<string>();
  const scripts: Script[] = [...missions, ...Object.values(inviteScripts)];
  for (const script of scripts) {
    const sceneIds = new Set(script.scenes.map((s) => s.id));
    for (const scene of script.scenes) for (const step of walkSteps(scene.steps)) {
      const where = `${script.id} ${scene.id}`;
      if ((step.kind === 'bg' || step.kind === 'photo' || step.kind === 'surge') && !step.shot.startsWith('@') && !shotInfo.has(step.shot)) problems.push(`${where}: shot ${step.shot} missing from media-manifest.json`);
      if (step.kind === 'zoom') for (const c of [step.shot, step.to]) if (!shotInfo.has(c)) problems.push(`${where}: zoom shot ${c} missing from manifest`);
      if (step.kind === 'imagePick') for (const o of step.options) if (!shotInfo.has(o.shot)) problems.push(`${where}: shot ${o.shot} missing from manifest`);
      if (step.kind === 'evidence') for (const c of step.clues) {
        if (c.shot && !shotInfo.has(c.shot)) problems.push(`${where}: clue shot ${c.shot} missing from manifest`);
        for (const p of c.posts ?? []) if (!shotInfo.has(p.shot)) problems.push(`${where}: post shot ${p.shot} missing from manifest`);
      }
      if (step.kind === 'choice' || step.kind === 'deduction' || step.kind === 'present') {
        if (choiceIds.has(step.id)) problems.push(`${where}: duplicate choice id ${step.id}`);
        choiceIds.add(step.id);
        for (const o of step.options) if (o.goto && !sceneIds.has(o.goto)) problems.push(`${where}: goto ${o.goto} is not a scene in ${script.id}`);
      }
    }
  }
  for (const s of shards) if (s.media.image && !shotInfo.has(s.media.image)) problems.push(`shard ${s.id}: image ${s.media.image} missing from manifest`);
  return problems;
}

/** How a character appears in Nia's phone (contacts, threads, notifications). */
export const phoneName = (id: string) => characters[id]?.contact ?? characters[id]?.short ?? id;
