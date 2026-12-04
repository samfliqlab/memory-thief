// Side chat in Messages: canned A/B exchanges per guy. Flavour only, so it never
// touches interest, flags or missions.
import { smalltalk } from '../content';
import type { Save } from '../state/save';
import type { Guy } from '../content/schema';

const GUYS: Guy[] = ['brett', 'naird', 'callum'];

export const isSmallGuy = (c: string): c is Guy => (GUYS as string[]).includes(c);

/** Brett is always around; the others text once you've met them. */
export const hasMet = (s: Save, g: Guy) => g === 'brett' || (s.interest[g] ?? 0) > 0;

export function currentExchange(s: Save, g: Guy) {
  return smalltalk[g][s.small.done[g] ?? 0] ?? null;
}

/** True when a new opener may be delivered now. */
export function due(s: Save, g: Guy, now: number) {
  return hasMet(s, g) && !s.small.open[g] && !!currentExchange(s, g) && now >= (s.small.nextAt[g] ?? 0);
}

function push(s: Save, g: Guy, msgs: { from: string; text: string }[], unread = 0): Save {
  return {
    ...s,
    phone: {
      ...s.phone,
      threads: { ...s.phone.threads, [g]: [...(s.phone.threads[g] ?? []), ...msgs] },
      unread: { ...s.phone.unread, [g]: (s.phone.unread[g] ?? 0) + unread },
    },
  };
}

/** Deliver every opener that is due (each lands as one unread text). */
export function deliverOpeners(s: Save, now: number): Save {
  for (const g of GUYS) {
    if (!due(s, g, now)) continue;
    const ex = currentExchange(s, g)!;
    s = push(s, g, [{ from: g, text: ex.them }], 1);
    s = { ...s, small: { ...s.small, open: { ...s.small.open, [g]: true } } };
  }
  return s;
}

export function answer(s: Save, g: Guy, option: 0 | 1, now: number): Save {
  const ex = currentExchange(s, g);
  if (!ex || !s.small.open[g]) return s;
  const o = ex.options[option];
  s = push(s, g, [{ from: 'nia', text: o.text }, { from: g, text: o.reply }]);
  return {
    ...s,
    small: {
      done: { ...s.small.done, [g]: (s.small.done[g] ?? 0) + 1 },
      open: { ...s.small.open, [g]: false },
      nextAt: { ...s.small.nextAt, [g]: now + smalltalk.cooldownMinutes * 60_000 },
    },
  };
}

/** The two openers Nia can send him right now. None while he's waiting on her reply to his own text. */
export function currentStarter(s: Save, g: Guy) {
  if (!hasMet(s, g) || s.small.open[g]) return null;
  const list = smalltalk.starters[g];
  return list[(s.small.started?.[g] ?? 0) % list.length];
}

/** Nia starts a chat: her line, then his reply. Flavour only. */
export function start(s: Save, g: Guy, option: 0 | 1): Save {
  const st = currentStarter(s, g);
  if (!st) return s;
  const o = st.options[option];
  s = push(s, g, [{ from: 'nia', text: o.text }, { from: g, text: o.reply }]);
  return { ...s, small: { ...s.small, started: { ...s.small.started, [g]: (s.small.started?.[g] ?? 0) + 1 } } };
}
