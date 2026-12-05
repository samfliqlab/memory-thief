import { useEffect } from 'react';
import { characters } from '../content';
import { useTypewriter } from './Typewriter';
import { audio } from '../audio/audio';

/** Glass dialogue panel. Tap (or Space/Enter) completes the text, tap again advances. */
export function DialogueBox({ who, text, onNext }: { who: string; text: string; onNext: () => void }) {
  const tw = useTypewriter(text);
  const c = characters[who];
  const kind = who === 'nia_inner' ? 'inner' : who === 'narration' ? 'narration' : 'speech';
  const tap = () => { if (!tw.done) tw.complete(); else { audio.tap(); onNext(); } };
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); tap(); } };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });
  return (
    <>
      <div className="tap-layer" onClick={tap} />
      <div className="dialogue-wrap" onClick={tap}>
        <div className={`dialogue ${kind}`} role="status" aria-live="polite">
          {kind === 'inner' && <div className="nameplate thoughts">Your thoughts...</div>}
          {kind === 'speech' && c?.name && <div className="nameplate" style={{ color: c.accent }}>{c.pov ?? c.short}</div>}
          <p>{tw.shown}<span style={{ opacity: 0 }}>{text.slice(tw.shown.length)}</span></p>
          {tw.done && <div className="advance" />}
        </div>
      </div>
    </>
  );
}
