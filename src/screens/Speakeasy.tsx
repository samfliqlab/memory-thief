import { useEffect, useMemo } from 'react';
import { speakeasy, config } from '../content';
import { useGame } from '../state/store';
import { audio } from '../audio/audio';
import { Backdrop } from '../components/Shot';
import { TopBar } from '../components/TopBar';
import { Coin } from '../components/Icons';

export function Speakeasy() {
  const save = useGame((s) => s.save);
  const { go, orderCrude } = useGame.getState();
  useEffect(() => { audio.play('underworld'); }, []);
  const free = config.firstCrudeFree && save.crudeCount === 0;
  const line = useMemo(() => (free ? speakeasy.firstFree : speakeasy.greetings[Math.floor(Math.random() * speakeasy.greetings.length)]), [free]);
  return (
    <div className="screen">
      <Backdrop code={speakeasy.shot} />
      <TopBar onBack={() => go('hub')} title={speakeasy.title} />
      <div className="dialogue-wrap">
        <div className="dialogue" style={{ marginBottom: 12 }}>
          <div className="nameplate" style={{ color: 'var(--naird)' }}>Naird</div>
          <p>{line}</p>
        </div>
        <button className="btn btn-primary btn-block" onClick={() => { audio.surge(); orderCrude(); }}>
          Order a Crude · {free ? 'Free' : <><Coin /> {config.crudeCostCredits.toLocaleString()} credits</>}
        </button>
        <div className="fine" style={{ textAlign: 'center', marginTop: 8 }}>One Crude, one memory. Any soulmate. Counts toward pity.</div>
      </div>
    </div>
  );
}
