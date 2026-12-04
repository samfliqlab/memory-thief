import { useEffect, useState } from 'react';
import { safehouse, characters, config } from '../content';
import { GUYS, type Guy } from '../content/schema';
import { useGame } from '../state/store';
import { audio } from '../audio/audio';
import { Backdrop, Shot } from '../components/Shot';
import { TopBar } from '../components/TopBar';
import { formatDuration } from '../economy/economy';
import { Coin } from '../components/Icons';

export function SafeHouse() {
  const save = useGame((s) => s.save);
  const { go, setStyle, startInvite, buyOutfit, equip } = useGame.getState();
  const [sheet, setSheet] = useState<'style' | 'invite' | null>(null);
  const [dress, setDress] = useState<Guy | null>(null);
  useEffect(() => { audio.play('tender'); }, []);
  const style = safehouse.styles.find((s) => s.id === save.safehouse.style) ?? null;
  const cooldown = (g: Guy) => Math.max(0, (save.safehouse.lastInvite[g] ?? 0) + config.inviteCooldownHours * 3600_000 - Date.now());
  return (
    <div className="screen">
      <Backdrop code={style?.shot ?? safehouse.room.baseShot} />
      <TopBar onBack={() => go('hub')} title="Safe House" />
      <div style={{ position: 'relative', zIndex: 2, padding: '0 20px', color: 'var(--text-dim)', fontSize: 13 }}>{safehouse.room.title}{style ? ` · ${style.label}` : ''}</div>
      <div className="sh-actions">
        <button className="btn btn-ghost" onClick={() => setSheet('style')}>Restyle room</button>
        <button className="btn btn-primary" onClick={() => setSheet('invite')}>Invite someone</button>
      </div>

      {sheet === 'style' && (
        <div className="sheet-backdrop" onClick={() => setSheet(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="grab" /><h2>Main room</h2><p className="sub">Pick a style. Cosmetic only.</p>
            <div className="imagepick">
              {safehouse.styles.map((s) => (
                <button key={s.id} onClick={() => { setStyle(s.id); setSheet(null); }} style={{ outline: save.safehouse.style === s.id ? '2px solid var(--gold)' : undefined }}>
                  <Shot code={s.shot} /><span>{s.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {sheet === 'invite' && !dress && (
        <div className="sheet-backdrop" onClick={() => setSheet(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="grab" /><h2>Invite someone over</h2><p className="sub">Dress him, then invite him in. One visit each per day.</p>
            <div className="guy-pick">
              {GUYS.map((g) => {
                const cd = cooldown(g);
                return (
                  <button key={g} disabled={cd > 0} onClick={() => setDress(g)} style={{ color: characters[g].accent }}>
                    <img src={`${import.meta.env.BASE_URL}media/${characters[g].avatar}`} alt="" />
                    {characters[g].short}
                    <span className="cd">{cd > 0 ? `Back in ${formatDuration(cd)}` : 'Available'}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {dress && (
        <div className="sheet-backdrop" onClick={() => setDress(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="grab" />
            <h2 style={{ color: characters[dress].accent }}>Dress {characters[dress].short}</h2>
            <p className="sub">Outfits cost credits and are yours to keep.</p>
            {(() => {
              const outfits = safehouse.outfits[dress];
              const eq = outfits.find((o) => o.id === save.safehouse.equipped[dress]) ?? outfits[0];
              return (
                <>
                  <div className="dress-preview"><Shot code={eq.shot} /></div>
                  <div className="outfits">
                    {outfits.map((o) => {
                      const owned = o.cost === 0 || save.safehouse.outfitsOwned.includes(o.id);
                      return (
                        <button key={o.id} className={`outfit ${eq.id === o.id ? 'on' : ''}`} onClick={() => owned ? equip(dress, o.id) : buyOutfit(dress, o.id, o.cost)}>
                          <Shot code={o.shot} />
                          <span className="cap">{o.label}<span className="price">{owned ? (eq.id === o.id ? 'Wearing' : 'Owned') : <><Coin /> {o.cost.toLocaleString()}</>}</span></span>
                        </button>
                      );
                    })}
                  </div>
                  <button className="btn btn-primary btn-block" style={{ marginTop: 14 }} onClick={() => { const g = dress; setDress(null); setSheet(null); startInvite(g); }}>
                    Invite {characters[dress].short} in
                  </button>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
