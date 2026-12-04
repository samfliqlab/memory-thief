import { useEffect, useState } from 'react';
import { useGame } from '../state/store';
import { audio } from '../audio/audio';
import { mediaUrl } from '../components/media';
import prologue from '../../content/prologue.json';

export function TitleScreen() {
  const save = useGame((s) => s.save);
  const go = useGame((s) => s.go);
  useEffect(() => {
    audio.setMuted(save.settings.muted);
    audio.play('theme');
    // Browsers block sound until the first touch: start the music on any touch, not only the enter tap.
    const wake = () => audio.unlock();
    window.addEventListener('pointerdown', wake, { once: true });
    return () => window.removeEventListener('pointerdown', wake);
  }, [save.settings.muted]);
  const [prologue, setPrologue] = useState(false);
  const start = () => {
    audio.unlock();
    audio.play('theme');
    if (save.cinematic.seen) go('hub');
    else setPrologue(true); // first time (or after a reset): the prologue, then the pilot
  };
  return (
    <div className={`screen title-orb ${prologue ? 'leaving' : ''}`} onClick={prologue ? undefined : start} role="button" aria-label="Tap to remember">
      {prologue && <Prologue onDone={() => useGame.getState().finishPrologue()} />}
      <div className="orb-stage" aria-hidden>
        <div className="orb-glow" />
        <img className="orb" src={mediaUrl('ORB.1')} alt="" draggable={false} />
        <img className="orb orb-ghost" src={mediaUrl('ORB.1')} alt="" draggable={false} />
      </div>
      <div className="title-foot">
        <h1 className="logo">The Memory Thief</h1>
        <div className="tap-begin">Tap to remember</div>
      </div>
    </div>
  );
}

// Timings in ms. Lines fade in one at a time; then everything but "the Collective Memory" fades,
// that phrase lingers and fades slowly, and we cut to the pilot.
const PROLOGUE = { firstLine: 2200, perLine: 4200, hold: 2600, distill: 2800, linger: 2400, fadeLast: 3200 };

/** The world in four lines, before the pilot. */
function Prologue({ onDone }: { onDone: () => void }) {
  const [shown, setShown] = useState(0);
  const [phase, setPhase] = useState<'lines' | 'distill' | 'gone'>('lines');
  useEffect(() => {
    const P = PROLOGUE;
    const t: number[] = [];
    for (let i = 1; i <= prologue.lines.length; i++) t.push(window.setTimeout(() => setShown(i), P.firstLine + (i - 1) * P.perLine));
    const allIn = P.firstLine + (prologue.lines.length - 1) * P.perLine + 1500 + P.hold;
    t.push(window.setTimeout(() => setPhase('distill'), allIn));
    t.push(window.setTimeout(() => setPhase('gone'), allIn + P.distill + P.linger));
    t.push(window.setTimeout(onDone, allIn + P.distill + P.linger + P.fadeLast + 400));
    return () => t.forEach(clearTimeout);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const n = prologue.lines.length;
  const last = prologue.lines[n - 1];
  const k = last.lastIndexOf(prologue.keep);
  return (
    <div className={`prologue ${phase}`} onClick={(e) => e.stopPropagation()}>
      <div className="pl-text">
        {prologue.lines.map((text, i) => (
          <p key={i} className={`pl-line ${shown > i ? 'in' : ''}`}>
            {i === n - 1 && k >= 0 ? <>{last.slice(0, k)}<span className="pl-keep">{prologue.keep}</span>{last.slice(k + prologue.keep.length)}</> : text}
          </p>
        ))}
      </div>
      <button className="pl-skip" onClick={onDone}>Skip</button>
    </div>
  );
}
