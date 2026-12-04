import type { ReactNode } from 'react';
import { useGame } from '../state/store';
import { audio } from '../audio/audio';
import { IconBack, IconMute, IconSound, Coin, Gem } from './Icons';

export function MuteButton() {
  const muted = useGame((s) => s.save.settings.muted);
  return (
    <button className="icon-btn" aria-label={muted ? 'Unmute' : 'Mute'} onClick={() => {
      const s = useGame.getState().save;
      audio.setMuted(!muted);
      useGame.setState({ save: { ...s, settings: { ...s.settings, muted: !muted } } });
    }}>{muted ? <IconMute /> : <IconSound />}</button>
  );
}

export function CurrencyBar() {
  const w = useGame((s) => s.save.wallet);
  const openStore = useGame((s) => s.openStore);
  return (
    <button className="currency" onClick={() => openStore('currency_bar')} aria-label={`${w.credits} credits, ${w.soul} soul. Open store`}>
      <span className="cur-credit"><Coin />{w.credits.toLocaleString()}</span>
      <span className="cur-soul"><Gem />{w.soul}</span>
      <span className="plus">+</span>
    </button>
  );
}

export function TopBar({ onBack, title, currency = true, children }: { onBack?: () => void; title?: ReactNode; currency?: boolean; children?: ReactNode }) {
  return (
    <div className="topbar">
      {onBack && <button className="icon-btn" aria-label="Back" onClick={onBack}><IconBack /></button>}
      {title && <div style={{ fontFamily: 'var(--display)', fontSize: 22, fontWeight: 600 }}>{title}</div>}
      <div className="spacer" />
      {children}
      {currency && <CurrencyBar />}
      <MuteButton />
    </div>
  );
}
