import { useState } from 'react';
import { config } from '../content';
import { useGame } from '../state/store';
import { Coin, Gem } from '../components/Icons';
import { CREDIT_PACKS } from '../economy/economy';
import { audio } from '../audio/audio';


export function StoreSheet() {
  const entry = useGame((s) => s.storeEntry);
  const save = useGame((s) => s.save);
  const fake = useGame((s) => s.fakeDoor);
  const bought = useGame((s) => s.purchased);
  const { set, buyTap, convert } = useGame.getState();
  const [amt, setAmt] = useState(1);
  if (!entry) return null;
  const close = () => set({ storeEntry: null, fakeDoor: null, purchased: null });
  const per = config.creditsPerSoul;
  return (
    <div className="sheet-backdrop" onClick={close}>
      <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Store">
        <div className="grab" />
        <h2>Store</h2>
        <p className="sub"><span className="cur-credit"><Coin /> {save.wallet.credits.toLocaleString()} credits</span> · <span className="cur-soul"><Gem /> {save.wallet.soul} soul</span></p>
        <div className="pack-grid">
          {CREDIT_PACKS.map((p) => (
            <div key={p.id} className="pack">
              {p.ribbon && <span className="ribbon">{p.ribbon}</span>}
              <div className="orbs"><Coin /></div>
              <div className="amt">{(p.credits + p.bonus).toLocaleString()}</div>
              {p.bonus > 0 ? <div className="bonus">incl. {p.bonus.toLocaleString()} bonus</div> : <div className="bonus">&nbsp;</div>}
              <button className="btn btn-primary price" onClick={() => { audio.rare(); buyTap(p.id); }}>{p.price}</button>
            </div>
          ))}
        </div>
        <div className="pass">
          <h3>Memory Guard Pass</h3>
          <button className="btn btn-primary" onClick={() => { audio.rare(); buyTap('pass_weekly'); }}>$7.99<small>/wk</small></button>
          <p>1,000 credits every day for 7 days (enough for 10 soul a day), plus a free Crude at the speakeasy.</p>
        </div>
        <div className="convert">
          <b>Convert credits to soul</b>
          <div className="fine">{per} credits = 1 soul. One pull is {config.pullCostSoul} soul.</div>
          <div className="convert-row">
            {[1, 10, 20].map((n) => <button key={n} className={`btn ${amt === n ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setAmt(n)}>{n} <Gem /></button>)}
          </div>
          <button className="btn btn-ghost btn-block" style={{ marginTop: 8 }} disabled={save.wallet.credits < amt * per} onClick={() => convert(amt)}>
            Convert {(amt * per).toLocaleString()} credits → {amt} soul
          </button>
        </div>
        <div className="store-legal">Prices in USD. Purchases are non-refundable. Odds for memory pulls are shown on the Memory Wall.</div>
        <button className="btn btn-ghost btn-block" style={{ marginTop: 12 }} onClick={close}>Close</button>
      </div>
      {bought && (
        <div className="modal" onClick={(e) => { e.stopPropagation(); set({ purchased: null }); }}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>Purchase complete</h3>
            <p><b className="cur-credit"><Coin /> +{bought.credits.toLocaleString()} credits</b> added to your wallet.</p>
            <p className="fine">Test build: no payment was taken.</p>
            <button className="btn btn-primary btn-block" onClick={() => set({ purchased: null })}>Done</button>
          </div>
        </div>
      )}
      {fake && (
        <div className="modal" onClick={(e) => { e.stopPropagation(); set({ fakeDoor: null }); }}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>The store opens soon</h3>
            {fake.granted
              ? <p>We're still setting up payments. Here's <b className="cur-soul">{config.fakeDoorGiftSoul} soul</b> on us while you wait.</p>
              : <p>We're still setting up payments. We'll let you know the moment it opens.</p>}
            <button className="btn btn-primary btn-block" onClick={() => set({ fakeDoor: null })}>{fake.granted ? 'Thanks' : 'Okay'}</button>
          </div>
        </div>
      )}
    </div>
  );
}
