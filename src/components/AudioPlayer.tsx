import { useEffect, useRef, useState } from 'react';
import { audio } from '../audio/audio';
import { audioUrl } from './media';
import { IconPause, IconPlay } from './Icons';

const BARS = 36;
function bars(seed: string) {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return Array.from({ length: BARS }, (_, i) => 0.25 + (((h >> (i % 24)) ^ (i * 2654435761)) % 100) / 133);
}

/** Voice / radio / podcast player with a waveform. Music dips while it plays. */
export function AudioPlayer({ src, variant = 'voice', onEnded, autoPlay = false }: { src: string; variant?: 'voice' | 'radio'; onEnded?: () => void; autoPlay?: boolean }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [p, setP] = useState(0);
  const heights = bars(src);
  useEffect(() => () => audio.duck('voice', false), []);
  useEffect(() => { if (autoPlay) ref.current?.play().catch(() => {}); }, [autoPlay]);
  const toggle = () => { const el = ref.current!; if (el.paused) el.play().catch(() => {}); else el.pause(); };
  return (
    <div className={`player ${variant === 'radio' ? 'radio' : ''}`}>
      <button className="play" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <IconPause /> : <IconPlay />}</button>
      <div className="wave" aria-hidden>
        {heights.map((h, i) => <i key={i} className={i / BARS < p ? 'on' : ''} style={{ height: `${Math.min(100, h * 100)}%` }} />)}
      </div>
      <audio
        ref={ref}
        src={audioUrl(src)}
        preload="metadata"
        muted={audio.muted}
        onPlay={() => { setPlaying(true); audio.duck('voice', true); }}
        onPause={() => { setPlaying(false); audio.duck('voice', false); }}
        onEnded={() => { setPlaying(false); setP(1); audio.duck('voice', false); onEnded?.(); }}
        onTimeUpdate={(e) => { const el = e.currentTarget; if (el.duration) setP(el.currentTime / el.duration); }}
      />
    </div>
  );
}
