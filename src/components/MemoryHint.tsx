import { useEffect, useRef, useState } from 'react';
import { hints } from '../content';
import { useGame } from '../state/store';
import * as R from '../engine/runner';
import { track } from '../analytics/analytics';

const IDLE_MS = 30_000;
const HIDDEN = new Set(['title', 'cinematic']);

/** Pick what the Memory should say about the current screen. */
function useHint(): { key: string; text: string } | null {
  const screen = useGame((s) => s.screen);
  const app = useGame((s) => s.phoneApp);
  const save = useGame((s) => s.save);
  const store = useGame((s) => s.storeEntry);
  if (HIDDEN.has(screen)) return null;
  if (store) return { key: 'store', text: hints.screens.store };
  if (screen === 'mission' && save.run) {
    if (save.pendingFree) return null;
    const scene = R.currentScene(save);
    const step = R.currentStep(save);
    if (step?.kind === 'surge') return null;
    // A scene hint wins, except where the step needs a specific instruction.
    const stepHint = step ? hints.steps[step.kind] : undefined;
    const specific = step && ['lockscreen', 'evidence', 'exhibit', 'imagePick', 'end'].includes(step.kind);
    if (scene && hints.scenes[scene.id] && !specific) return { key: `scene.${scene.id}`, text: hints.scenes[scene.id] };
    if (stepHint) return { key: `step.${step!.kind}`, text: stepHint };
    const m = hints.missions[save.run.scriptId];
    return m ? { key: `mission.${save.run.scriptId}`, text: m } : null;
  }
  if (screen === 'phone' && app && hints.screens[`phone.${app}`]) return { key: `phone.${app}`, text: hints.screens[`phone.${app}`] };
  const t = hints.screens[screen];
  return t ? { key: screen, text: t } : null;
}

export function MemoryHint() {
  const hint = useHint();
  const screen = useGame((s) => s.screen);
  const inMission = useGame((s) => s.screen === 'mission');
  const onPhone = useGame((s) => s.screen === 'phone');
  const [open, setOpen] = useState(false);
  const [idle, setIdle] = useState(false);
  const timer = useRef<number>(0);

  useEffect(() => {
    const reset = () => {
      setIdle(false);
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setIdle(true), IDLE_MS);
    };
    reset();
    const evs = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const;
    evs.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    return () => { clearTimeout(timer.current); evs.forEach((e) => window.removeEventListener(e, reset)); };
  }, []);
  // Close the bubble when the context changes.
  useEffect(() => setOpen(false), [hint?.key]);

  if (!hint) return null;
  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!open) track('hint_open', { screen, hint: hint.key, idle });
    setOpen(!open);
  };
  return (
    <div className={`memory-hint ${inMission ? 'raised' : onPhone ? 'phone' : ''}`} onClick={(e) => e.stopPropagation()}>
      {open && (
        <div className="memory-bubble" role="dialog" aria-label="The Memory says" onClick={() => setOpen(false)}>
          <div className="who">The Memory says…</div>
          <p>{hint.text}</p>
        </div>
      )}
      <button className={`memory-orb ${idle && !open ? 'idle' : ''}`} aria-label="The Memory: what's happening here?" onClick={toggle}>
        <span className="core" />
      </button>
    </div>
  );
}
