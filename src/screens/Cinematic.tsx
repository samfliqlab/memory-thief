import { useEffect, useRef, useState } from 'react';
import { useGame } from '../state/store';
import { track } from '../analytics/analytics';
import { audio } from '../audio/audio';
import { videoUrl, posterUrl } from '../components/media';

/** Pilot cinematic. Skippable after the first full view, or after 10 seconds. */
export function CinematicScreen() {
  const save = useGame((s) => s.save);
  const { go } = useGame.getState();
  const ref = useRef<HTMLVideoElement>(null);
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(0);
  const [needsTap, setNeedsTap] = useState(false);
  const sent = useRef(new Set<number>());
  const canSkip = save.cinematic.completed || t >= 10;

  useEffect(() => {
    audio.duck('video', true);
    const v = ref.current!;
    v.muted = audio.muted;
    v.play().catch(() => {
      // Autoplay with sound was refused: try muted, and show a tap-for-sound prompt.
      v.muted = true; setNeedsTap(true); v.play().catch(() => {});
    });
    return () => audio.duck('video', false);
  }, []);

  const leave = (skipped: boolean) => {
    const s = useGame.getState().save;
    if (skipped) {
      const pct = dur ? Math.round((t / dur) * 100) : 0;
      track('cinematic_progress', { percent: ([25, 50, 75, 100] as const).find((p) => p >= pct) ?? 100, skipped: true });
    }
    let next = { ...s, cinematic: { seen: true, completed: s.cinematic.completed || !skipped } };
    // First time out of the pilot: the Mayor's reminder lands as a text.
    if (!next.phone.idleDelivered.includes('allan.pilot') && !next.missions.m1?.startedAt) {
      const msg = { from: 'allan', text: "Don't forget. You have less than 48 hours to return the Memory. Start your first mission now!" };
      next = { ...next, phone: { ...next.phone, idleDelivered: [...next.phone.idleDelivered, 'allan.pilot'], threads: { ...next.phone.threads, allan: [...(next.phone.threads.allan ?? []), msg] }, unread: { ...next.phone.unread, allan: (next.phone.unread.allan ?? 0) + 1 } } };
    }
    useGame.setState({ save: next });
    go('hub');
  };

  const onTime = () => {
    const v = ref.current!;
    setT(v.currentTime);
    if (!v.duration) return;
    const pct = (v.currentTime / v.duration) * 100;
    for (const p of [25, 50, 75] as const) if (pct >= p && !sent.current.has(p)) { sent.current.add(p); track('cinematic_progress', { percent: p, skipped: false }); }
  };

  return (
    <div className="screen cinematic">
      <video ref={ref} src={videoUrl('pilot')} poster={posterUrl('pilot-poster')} playsInline preload="auto"
        onLoadedMetadata={(e) => setDur(e.currentTarget.duration)} onTimeUpdate={onTime}
        onEnded={() => { track('cinematic_progress', { percent: 100, skipped: false }); leave(false); }}>
      </video>
      {needsTap && <button className="skip" style={{ left: 16, right: 'auto' }} onClick={() => { const v = ref.current!; v.muted = audio.muted; setNeedsTap(false); }}>Tap for sound</button>}
      {canSkip ? <button className="skip" onClick={() => leave(true)}>Skip</button>
        : <div className="skip" style={{ opacity: .6 }}>Skip in {Math.ceil(10 - t)}</div>}
      <div className="progress-bar"><div style={{ width: `${dur ? (t / dur) * 100 : 0}%` }} /></div>
    </div>
  );
}
