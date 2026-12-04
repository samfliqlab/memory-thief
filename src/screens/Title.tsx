import { useEffect } from 'react';
import { useGame } from '../state/store';
import { audio } from '../audio/audio';
import { Shot } from '../components/Shot';

export function TitleScreen() {
  const save = useGame((s) => s.save);
  const go = useGame((s) => s.go);
  useEffect(() => { audio.play('theme'); }, []);
  const start = () => {
    audio.unlock();
    audio.setMuted(save.settings.muted);
    go(save.cinematic.seen ? 'hub' : 'cinematic');
  };
  return (
    <div className="screen" onClick={start} role="button" aria-label="Tap to begin">
      <div className="shot-layer"><Shot code="KEY.1" push /><div className="vignette" /></div>
      <div className="screen title-screen">
        <h1 className="logo"><em>Act One</em>The Memory<br />Thief</h1>
        <p className="tagline">They told you that you had no soulmate.<br />You remember three.</p>
        <div className="tap-begin">{save.cinematic.seen ? 'Tap to continue' : 'Tap to begin'}</div>
        <div className="age-note">17+ · Romance mystery · Sound on recommended</div>
      </div>
    </div>
  );
}
