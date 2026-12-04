import { useEffect } from 'react';
import { useGame } from '../state/store';
import { audio } from '../audio/audio';
import { mediaUrl } from '../components/media';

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
  const start = () => {
    audio.unlock();
    go(save.cinematic.seen ? 'hub' : 'cinematic');
  };
  return (
    <div className="screen title-orb" onClick={start} role="button" aria-label="Tap to remember">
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
