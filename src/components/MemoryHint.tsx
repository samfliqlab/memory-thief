import { useEffect, useRef, useState } from 'react';
import { hints } from '../content';
import { useGame } from '../state/store';
import * as R from '../engine/runner';
import { track } from '../analytics/analytics';

const IDLE_MS = 30_000;
const POS_KEY = 'memory-thief.orb';
const ORB = 34;
const DRAG_PX = 6;
type Pos = { x: number; y: number }; // orb centre, as a fraction of the game frame

function loadPos(): Pos | null {
  try { const p = JSON.parse(localStorage.getItem(POS_KEY) ?? 'null'); return p && typeof p.x === 'number' && typeof p.y === 'number' ? p : null; } catch { return null; }
}
const HIDDEN = new Set(['title', 'cinematic']);

/** Pick what the Memory should say about the current screen. */
function useHint(): { key: string; text: string } | null {
  const screen = useGame((s) => s.screen);
  const app = useGame((s) => s.phoneApp);
  const save = useGame((s) => s.save);
  const store = useGame((s) => s.storeEntry);
  const sub = useGame((s) => s.sub);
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
  if (sub && hints.screens[`${screen}.${sub}`]) return { key: `${screen}.${sub}`, text: hints.screens[`${screen}.${sub}`] };
  const t = hints.screens[screen];
  return t ? { key: screen, text: t } : null;
}

export function MemoryHint() {
  const hint = useHint();
  const screen = useGame((s) => s.screen);
  const inMission = useGame((s) => s.screen === 'mission' || (s.screen === 'safehouse' && !!s.sub));
  const onPhone = useGame((s) => s.screen === 'phone');
  const [open, setOpen] = useState(false);
  const [idle, setIdle] = useState(false);
  const timer = useRef<number>(0);
  const [pos, setPos] = useState<Pos | null>(loadPos);
  const wrap = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x0: number; y0: number; moved: boolean; id: number } | null>(null);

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
    if (drag.current?.moved) { drag.current = null; return; } // that was a drag, not a tap
    if (!open) track('hint_open', { screen, hint: hint.key, idle });
    setOpen(!open);
  };
  // Drag the orb anywhere in the frame; a short press without moving is still a tap.
  const frame = () => (wrap.current?.offsetParent as HTMLElement | null)?.getBoundingClientRect();
  const onDown = (e: React.PointerEvent) => {
    drag.current = { x0: e.clientX, y0: e.clientY, moved: false, id: e.pointerId };
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId); // keep getting moves after the pointer leaves the orb
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const r = frame();
    if (!d || d.id !== e.pointerId || !r) return;
    if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < DRAG_PX) return;
    if (!d.moved) { d.moved = true; setOpen(false); }
    const half = ORB / 2 + 6;
    const x = Math.min(r.width - half, Math.max(half, e.clientX - r.left)) / r.width;
    const y = Math.min(r.height - half, Math.max(half, e.clientY - r.top)) / r.height;
    setPos({ x, y });
  };
  const onUp = () => {
    const d = drag.current;
    if (!d) return;
    if (d.moved && pos) { try { localStorage.setItem(POS_KEY, JSON.stringify(pos)); } catch { /* private mode */ } }
    if (!d.moved) drag.current = null;
  };
  // A placed orb opens its bubble toward the middle of the screen.
  const style: React.CSSProperties | undefined = pos ? {
    left: `${pos.x * 100}%`, top: `${pos.y * 100}%`, right: 'auto', bottom: 'auto',
    alignItems: pos.x < 0.5 ? 'flex-start' : 'flex-end',
    flexDirection: pos.y < 0.45 ? 'column-reverse' : 'column',
    // Anchor so the orb's centre sits exactly on (x, y), whichever side the bubble opens to.
    transform: `translate(${pos.x < 0.5 ? `${-ORB / 2}px` : `calc(-100% + ${ORB / 2}px)`}, ${pos.y < 0.45 ? `${-ORB / 2}px` : `calc(-100% + ${ORB / 2}px)`})`,
  } : undefined;
  return (
    <div ref={wrap} className={`memory-hint ${pos ? 'placed' : inMission ? 'raised' : onPhone ? 'phone' : ''} ${pos && pos.x < 0.5 ? 'left' : ''}`} style={style} onClick={(e) => e.stopPropagation()}>
      {open && (
        <div className="memory-bubble" role="dialog" aria-label="The Memory says" onClick={() => setOpen(false)}>
          <div className="who">The Memory says…</div>
          <p>{hint.text}</p>
        </div>
      )}
      <button className={`memory-orb ${idle && !open ? 'idle' : ''}`} aria-label="The Memory: what's happening here? Drag to move." onClick={toggle}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <span className="core" />
      </button>
    </div>
  );
}
