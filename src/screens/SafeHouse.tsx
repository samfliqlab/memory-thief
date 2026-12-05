import { useEffect, useState } from 'react';
import { characters, config, studio } from '../content';
import { GUYS, type Guy, type StudioSlot } from '../content/schema';
import { useGame } from '../state/store';
import { audio } from '../audio/audio';
import { TopBar } from '../components/TopBar';
import { formatDuration } from '../economy/economy';
import { Coin, Gem } from '../components/Icons';
import { mediaUrl } from '../components/media';
import * as S from '../studio/studio';

type Mode = 'room' | 'design' | 'pick' | { dress: Guy };

/** Full-height image with a soft blurred copy behind it, crossfading on every change (like a live room preview). */
export function Stage({ code }: { code: string }) {
  const [layers, setLayers] = useState([{ code, key: 0 }]);
  useEffect(() => { setLayers((l) => (l[l.length - 1].code === code ? l : [...l.slice(-1), { code, key: Date.now() }])); }, [code]);
  useEffect(() => {
    if (layers.length < 2) return;
    const t = setTimeout(() => setLayers((l) => l.slice(-1)), 600);
    return () => clearTimeout(t);
  }, [layers]);
  return (
    <div className="studio-stage">
      {layers.map((l, i) => (
        <div key={l.key} className="studio-layer" style={{ animation: i > 0 ? 'fadeIn .5s ease both' : undefined }}>
          <img className="studio-blur" src={mediaUrl(l.code)} alt="" aria-hidden draggable={false} />
          <img className="studio-img" src={mediaUrl(l.code)} alt="" draggable={false} />
        </div>
      ))}
    </div>
  );
}

function PriceChip({ p }: { p: S.Price }) {
  if (p.free) return <span className="price-chip free">Free</span>;
  return <span className="price-chip">{p.soul ? <><Gem /> {p.soul}</> : <><Coin /> {p.credits.toLocaleString()}</>}</span>;
}

/** The Aesthetic / Cover Club picker: slot tabs, swatch grid, tap to preview, confirm to place. */
export function StudioSheet({ owner, slots, look, swatchPrefix, onPreview, footer, allFree = false }: {
  owner: 'room' | Guy; slots: StudioSlot[]; look: string; swatchPrefix: string;
  onPreview: (look: string | null) => void; footer?: React.ReactNode;
  /** The story's move-in design: every piece is on the house. */
  allFree?: boolean;
}) {
  const save = useGame((s) => s.save);
  const placePiece = useGame((s) => s.placePiece);
  const firstEmpty = look.indexOf('0');
  const [slotIdx, setSlotIdx] = useState(firstEmpty === -1 ? 0 : firstEmpty);
  const [sel, setSel] = useState<string | null>(null);
  const slot = slots[slotIdx];
  useEffect(() => { onPreview(sel ? S.withPiece(look, slotIdx, sel) : null); }, [sel, slotIdx, look]); // eslint-disable-line react-hooks/exhaustive-deps
  const opt = sel ? slot.options.find((o) => o.id === sel)! : null;
  const priceFor = (o: typeof slot.options[number]) => (allFree ? { credits: 0, soul: 0, free: true } : S.priceOf(save, owner, slot, o));
  const price = opt ? priceFor(opt) : null;
  const firstFree = !allFree && owner === 'room' && !save.safehouse.freeDesignUsed;

  const confirm = () => {
    if (!opt) return;
    if (!placePiece(owner, slotIdx, opt.id, allFree)) return;
    audio.tap();
    setSel(null);
    // Move on to the next empty slot, like the room / outfit is being built up piece by piece.
    const nextLook = S.withPiece(look, slotIdx, opt.id);
    const nextEmpty = nextLook.indexOf('0');
    if (nextEmpty !== -1 && nextEmpty === slotIdx + 1) setSlotIdx(nextEmpty);
  };

  return (
    <div className="studio-sheet">
      <div className="slot-tabs" role="tablist">
        {slots.map((s, i) => {
          const open = S.slotOpen(look, i);
          return (
            <button key={s.id} role="tab" aria-selected={i === slotIdx} className={`slot-tab ${i === slotIdx ? 'on' : ''} ${look[i] !== '0' ? 'done' : ''}`} disabled={!open}
              onClick={() => { setSlotIdx(i); setSel(null); }}>
              {!open && <span aria-hidden>🔒 </span>}{s.label}
            </button>
          );
        })}
      </div>
      {firstFree && <p className="studio-note">Your first change is on the house.</p>}
      {allFree && <p className="studio-note">Moving in: every piece is on the house.</p>}
      <div className="swatches">
        {slot.options.map((o) => {
          const on = look[slotIdx] === o.id;
          const p = priceFor(o);
          const owned = (owner === 'room' ? save.safehouse.designOwned : save.safehouse.fashionOwned).includes(S.pieceKey(owner, slot, o));
          return (
            <button key={o.id} className={`swatch ${on ? 'on' : ''} ${sel === o.id ? 'sel' : ''}`} onClick={() => { audio.tap(); setSel(on ? null : o.id); }}>
              <img src={mediaUrl(S.swatchShot(swatchPrefix, slot.id, o.id))} alt="" draggable={false} />
              <span className="swatch-name">{o.label}</span>
              {on ? <span className="price-chip on">Placed</span> : owned ? <span className="price-chip free">Owned</span> : <PriceChip p={p} />}
            </button>
          );
        })}
      </div>
      {opt && price ? (
        <div className="studio-confirm">
          <button className="btn btn-ghost" onClick={() => setSel(null)}>Undo</button>
          <button className="btn btn-primary" onClick={confirm}>
            {price.free ? `Place ${opt.label}` : <>Buy {opt.label} · {price.soul ? <><Gem /> {price.soul}</> : <><Coin /> {price.credits.toLocaleString()}</>}</>}
          </button>
        </div>
      ) : footer}
    </div>
  );
}

export function SafeHouse() {
  const save = useGame((s) => s.save);
  const { go, startInvite } = useGame.getState();
  const [mode, setMode] = useState<Mode>('room');
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => { audio.play('tender'); }, []);
  useEffect(() => {
    setPreview(null);
    useGame.setState({ sub: mode === 'design' ? 'design' : typeof mode === 'object' ? 'dress' : null });
  }, [mode]);
  useEffect(() => () => useGame.setState({ sub: null }), []);

  const sh = save.safehouse;
  const cooldown = (g: Guy) => Math.max(0, (sh.lastInvite[g] ?? 0) + config.inviteCooldownHours * 3600_000 - Date.now());
  const dressGuy = typeof mode === 'object' ? mode.dress : null;
  const dressLook = dressGuy ? (sh.dress[dressGuy] ?? S.CLAY) : S.CLAY;
  const code = dressGuy
    ? S.dressShot(studio.dress[dressGuy].code, preview ?? dressLook)
    : S.roomShot(preview ?? sh.design);
  const back = () => (mode === 'room' ? go('hub') : setMode(dressGuy ? 'pick' : 'room'));
  const title = dressGuy ? `Dress ${characters[dressGuy].short}` : mode === 'design' ? 'Design' : 'Safe House';

  return (
    <div className={`screen studio-screen ${mode === 'room' ? '' : 'editing'}`}>
      <Stage code={code} />
      <TopBar onBack={back} title={title} />

      {mode === 'room' && (
        <>
          <div className="studio-caption">{studio.room.title}{sh.design === S.CLAY ? ' · untouched' : ''}</div>
          <div className="sh-actions">
            <button className="btn btn-ghost" onClick={() => setMode('design')}>{sh.design === S.CLAY ? 'Design it' : 'Redesign'}</button>
            <button className="btn btn-primary" onClick={() => setMode('pick')}>Invite someone</button>
          </div>
        </>
      )}

      {mode === 'design' && (
        <StudioSheet owner="room" slots={studio.room.slots} look={sh.design} swatchPrefix="R" onPreview={setPreview}
          footer={<button className="btn btn-primary btn-block" onClick={() => setMode('room')}>Done</button>} />
      )}

      {mode === 'pick' && (
        <div className="sheet-backdrop" onClick={() => setMode('room')}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="grab" /><h2>Invite someone over</h2><p className="sub">Pick what he wears, then invite him in. One visit each per day.</p>
            <div className="guy-pick">
              {GUYS.map((g) => {
                const cd = cooldown(g);
                return (
                  <button key={g} disabled={cd > 0} onClick={() => setMode({ dress: g })} style={{ color: characters[g].accent }}>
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

      {dressGuy && (
        <StudioSheet key={dressGuy} owner={dressGuy} slots={studio.dress[dressGuy].slots} look={dressLook} swatchPrefix={studio.dress[dressGuy].code} onPreview={setPreview}
          footer={
            <button className="btn btn-primary btn-block" onClick={() => { const g = dressGuy; setMode('room'); startInvite(g); }}>
              Invite {characters[dressGuy].short} in
            </button>
          } />
      )}
    </div>
  );
}
