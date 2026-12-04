// Compiles a scene's nested steps (if/then/else, choice branches) into a flat program.
// The player's position is then just (scene index, program counter), which makes
// "save after every step" and "resume where you left off" trivial.
import type { Step, ChoiceOption, Scene } from '../content/schema';

export type LeafStep = Exclude<Step, { kind: 'if' }>;
export type Instr =
  | { op: 'step'; step: LeafStep; path: string; targets?: Record<string, number>; after?: number }
  | { op: 'jump'; to: number }
  | { op: 'ifNot'; flag: string; to: number }
  | { op: 'gotoScene'; scene: string }
  | { op: 'retry'; to: number }
  /** End of a 'present' option: back to the list until every option has been used. */
  | { op: 'again'; to: number };

export function compileScene(scene: Scene): Instr[] {
  const out: Instr[] = [];
  const mode = scene.mode;

  const replyStep = (o: ChoiceOption): LeafStep[] => {
    if (!o.reply) return [];
    return [mode === 'phone' ? { kind: 'msg', from: o.reply.from, text: o.reply.text } : { kind: 'line', who: o.reply.from, text: o.reply.text }];
  };

  function emit(steps: Step[], path: string) {
    steps.forEach((step, i) => {
      const p = path ? `${path}.${i}` : `${i}`;
      if (step.kind === 'if') {
        const test = { op: 'ifNot' as const, flag: step.flag, to: -1 };
        out.push(test);
        emit(step.then, `${p}.then`);
        const skip = { op: 'jump' as const, to: -1 };
        out.push(skip);
        test.to = out.length;
        if (step.else) emit(step.else, `${p}.else`);
        skip.to = out.length;
        return;
      }
      if (step.kind === 'choice' || step.kind === 'deduction' || step.kind === 'present') {
        const instr: Extract<Instr, { op: 'step' }> = { op: 'step', step, path: p, targets: {}, after: -1 };
        const self = out.length;
        out.push(instr);
        const exits: { op: 'jump'; to: number }[] = [];
        for (const o of step.options) {
          const body = [...replyStep(o), ...(o.then ?? [])];
          const wrongDeduction = step.kind === 'deduction' && !o.correct;
          if (!body.length && !o.goto && !wrongDeduction && step.kind !== 'present') continue; // falls straight through to `after`
          instr.targets![o.id] = out.length;
          emit(body, `${p}.${o.id}`);
          if (step.kind === 'present') out.push({ op: 'again', to: self });
          else if (wrongDeduction) out.push({ op: 'retry', to: self });
          else if (o.goto) out.push({ op: 'gotoScene', scene: o.goto });
          else { const j = { op: 'jump' as const, to: -1 }; exits.push(j); out.push(j); }
        }
        instr.after = out.length;
        for (const j of exits) j.to = out.length;
        for (const o of step.options) if (instr.targets![o.id] === undefined) instr.targets![o.id] = out.length;
        return;
      }
      out.push({ op: 'step', step, path: p });
    });
  }
  emit(scene.steps, '');
  return out;
}

const cache = new WeakMap<Scene, Instr[]>();
export function program(scene: Scene): Instr[] {
  let p = cache.get(scene);
  if (!p) { p = compileScene(scene); cache.set(scene, p); }
  return p;
}
