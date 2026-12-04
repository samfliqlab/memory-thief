import { useEffect, useRef, useState } from 'react';
import { config, shardById, characters } from '../content';
import type { Shard } from '../content/schema';
import { perkLabel } from '../gacha/gacha';
import { useGame } from '../state/store';
import { track } from '../analytics/analytics';
import { audio } from '../audio/audio';
import { Shot } from './Shot';
import { AudioPlayer } from './AudioPlayer';
import { videoUrl, posterUrl } from './media';
import { IconClose, Gem, Coin } from './Icons';

export const TIER_LABEL = { common: 'Common', rare: 'Rare', superRare: 'Super Rare' } as const;
const NAME = { brett: 'Brett', naird: 'Naird', callum: 'Callum' } as const;

export function ShardImage({ shard, className = '' }: { shard: Shard; className?: string }) {
  if (shard.media.image) return <Shot code={shard.media.image} className={className} />;
  return <img className={`shot ${className}`} src={posterUrl(shard.media.poster!)} alt="" />;
}

/** Glittering corner badge for rare and super rare perks: silver mist spiral = soul, green pentagon = credits. */
export function PerkBadge({ shard, small = false }: { shard: Shard; small?: boolean }) {
  const p = shard.perk;
  if (!p || shard.tier === 'common') return null;
  return (
    <span className={`perk-badge ${p.currency} ${small ? 'sm' : ''}`} title={`${perkLabel(p)} on ${NAME[shard.guy]}'s missions`}>
      {p.currency === 'soul' ? <Gem /> : <Coin />}{p.times ? `×${p.times}` : `+${p.pct}%`}
    </span>
  );
}

/** One line under a revealed shard saying what it pays, if anything. */
export function PerkNote({ shard }: { shard: Shard }) {
  const label = perkLabel(shard.perk);
  if (!label || !shard.perk) return null;
  const when = shard.perk.flat ? 'once, when you first find it' : `on ${NAME[shard.guy]}'s missions`;
  return <div className="perk-note">{shard.perk.currency === 'soul' ? <Gem /> : <Coin />} {label} {when}</div>;
}

/** Card that flips from its back to the shard, with a tier glow. */
export function ShardCard({ shard, flipped, level, isNew, onFlip }: { shard: Shard; flipped: boolean; level: number; isNew?: boolean; onFlip?: () => void }) {
  useEffect(() => {
    if (!flipped) return;
    audio.flip();
    const t = setTimeout(() => { if (shard.tier === 'rare') audio.rare(); if (shard.tier === 'superRare') audio.superRare(); }, 450);
    return () => clearTimeout(t);
  }, [flipped, shard.tier]);
  return (
    <div className={`card3d ${flipped ? 'flipped' : ''} glow-${shard.tier}`} onClick={onFlip} role="button" aria-label={flipped ? shard.title : 'Reveal memory'}>
      {flipped && shard.tier === 'superRare' && <div className="burst" />}
      <div className="inner">
        <div className="card-face card-back"><div className="sigil">✦</div></div>
        <div className="card-face card-front">
          <ShardImage shard={shard} />
          {isNew && <span className="new">NEW</span>}
          <PerkBadge shard={shard} />
          <div className="meta">
            <div className={`tier tier-${shard.tier}`}>{TIER_LABEL[shard.tier]}{level > 1 ? ` · Lv ${level}` : ''}</div>
            <h4>{shard.title}</h4>
            <div className="guy" style={{ color: characters[shard.guy].accent }}>{characters[shard.guy].name}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Full shard viewer. Common: card + text. Rare: photo zoom or voice clip. Super Rare: full-screen video, then the card. */
export function ShardViewer({ id, onClose }: { id: string; onClose: () => void }) {
  const shard = shardById.get(id)!;
  const owned = useGame((s) => s.save.owned[id]);
  const opened = useRef(Date.now());
  const [videoDone, setVideoDone] = useState(false);
  const [showVideo, setShowVideo] = useState(shard.tier === 'superRare');
  const [zoom, setZoom] = useState(false);
  const close = () => {
    track('shard_view', { shard_id: id, seconds: Math.round((Date.now() - opened.current) / 1000), video_completed: videoDone });
    audio.duck('video', false);
    onClose();
  };
  useEffect(() => { if (showVideo) audio.duck('video', true); else audio.duck('video', false); }, [showVideo]);
  useEffect(() => () => audio.duck('video', false), []);
  if (showVideo && shard.media.video) {
    return (
      <div className="viewer">
        <video src={videoUrl(shard.media.video)} poster={posterUrl(shard.media.poster!)} autoPlay playsInline controls={false} muted={audio.muted}
          onEnded={() => { setVideoDone(true); setShowVideo(false); }} onClick={(e) => { const v = e.currentTarget; if (v.paused) v.play(); }} />
        <div className="topbar"><div className="spacer" /><button className="skip" onClick={() => setShowVideo(false)}>Skip</button></div>
      </div>
    );
  }
  return (
    <div className="viewer">
      <div className={`zoom ${zoom ? 'on' : ''}`} style={{ position: 'absolute', inset: 0, borderRadius: 0 }} onClick={() => shard.kind === 'photo' && setZoom(!zoom)}>
        <ShardImage shard={shard} />
      </div>
      <div className="topbar"><div className="spacer" /><button className="icon-btn" aria-label="Close" onClick={close}><IconClose /></button></div>
      <div className="viewer-meta">
        <div className={`tier tier-${shard.tier}`} style={{ fontSize: 11, fontWeight: 800, letterSpacing: '.2em', textTransform: 'uppercase' }}>
          {TIER_LABEL[shard.tier]}{owned && owned.level > 1 ? ` · Lv ${owned.level}` : ''}
        </div>
        <h3>{shard.title}</h3>
        <PerkNote shard={shard} />
        {shard.media.audio && <AudioPlayer src={shard.media.audio} autoPlay />}
        {shard.kind === 'photo' && <div className="fine">Tap the photo to zoom.</div>}
        <div className="memory-text" style={{ textAlign: 'left', maxWidth: 'none' }}>{shard.line}</div>
        {shard.tier === 'superRare' && <button className="btn btn-ghost" onClick={() => setShowVideo(true)}>Watch again</button>}
      </div>
    </div>
  );
}

/** Pull results: one card at a time with skip-all, then a summary grid for 10-pulls. */
export function PullReveal() {
  const reveal = useGame((s) => s.reveal);
  const set = useGame((s) => s.set);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [summary, setSummary] = useState(false);
  useEffect(() => { setI(0); setFlipped(false); setSummary(false); }, [reveal]);
  if (!reveal) return null;
  const res = reveal.results;
  const cur = res[i];
  const done = () => set({ reveal: null });
  if (summary || !cur) {
    return (
      <div className="reveal">
        <div className="label">{res.length} memories recovered</div>
        <div className="ten-grid">
          {res.map((r, k) => (
            <div key={k} className={`slot ${r.tier}`} style={{ animationDelay: `${k * 60}ms` }}>
              <ShardImage shard={r.shard} />
              <span className={`tag tier-${r.tier}`}>{r.tier === 'superRare' ? 'SR' : r.tier === 'rare' ? 'R' : 'C'}</span>
              {r.isNew ? <span className="lv" style={{ color: '#fff', background: 'var(--callum)' }}>NEW</span> : <span className="lv">Lv{r.level}</span>}
            </div>
          ))}
        </div>
        <div className="reveal-actions"><button className="btn btn-primary" onClick={done}>Done</button></div>
      </div>
    );
  }
  const nextCard = () => {
    if (!flipped) { setFlipped(true); return; }
    if (i + 1 < res.length) { setI(i + 1); setFlipped(false); } else if (res.length > 1) setSummary(true); else done();
  };
  return (
    <div className="reveal" onClick={nextCard}>
      <div className="label">{res.length > 1 ? `Memory ${i + 1} of ${res.length}` : reveal.source === 'speakeasy' ? 'The Crude takes hold' : 'A memory surfaces'}</div>
      <ShardCard key={i} shard={cur.shard} flipped={flipped} level={cur.level} isNew={cur.isNew} />
      {flipped ? (
        <>
          {!cur.isNew && <div className="dup-note">You remembered this before. The memory deepens to Lv {cur.level}.</div>}
          <div className="memory-text">{cur.shard.line.split('\n')[0]}</div>
          <PerkNote shard={cur.shard} />
        </>
      ) : <div className="tap-begin">Tap to reveal</div>}
      {res.length > 1 && <button className="skip" onClick={(e) => { e.stopPropagation(); setSummary(true); }}>Skip all</button>}
    </div>
  );
}

/** Memory surge inside a mission: jitter + flash, free shard reveal, keep or reroll. */
export function SurgeFlow({ guy, shot, flash }: { guy: string; shot: string; flash: string }) {
  const save = useGame((s) => s.save);
  const { beginSurge, rerollFree, keepFree, set } = useGame.getState();
  const [phase, setPhase] = useState<'breaking' | 'remembered' | 'card' | 'flipped'>(save.pendingFree ? 'flipped' : 'breaking');
  const [viewing, setViewing] = useState<string | null>(null);
  useEffect(() => {
    if (phase !== 'breaking') return;
    audio.duck('video', true);
    audio.surge();
    navigator.vibrate?.([30, 60, 30, 120, 60]);
    const t = setTimeout(() => { beginSurge(); setPhase('remembered'); audio.duck('video', false); }, 3400);
    return () => { clearTimeout(t); audio.duck('video', false); };
  }, [phase, beginSurge]);
  const p = save.pendingFree;
  const shard = p ? shardById.get(p.shardId) : undefined;
  if (phase === 'breaking' || !shard) {
    return (
      <div className="surge glitching" aria-label={flash}>
        <div className="glitch-stack">
          <Shot code={shot} className="g-base" />
          <Shot code={shot} className="g-r" />
          <Shot code={shot} className="g-c" />
        </div>
        <div className="shadow-sweep" />
        <div className="scanlines" />
        <div className="blackout" />
      </div>
    );
  }
  if (phase === 'remembered') {
    return (
      <div className="surge remembered">
        <Shot code={shot} />
        <div className="said">You remembered something<br />about {characters[guy].short}.</div>
        <button className="btn btn-primary" onClick={() => { audio.tap(); setPhase('card'); }}>Pull the memory</button>
      </div>
    );
  }
  const owned = save.owned[shard.id];
  return (
    <div className="reveal">
      <ShardCard key={shard.id} shard={shard} flipped={phase === 'flipped'} level={owned ? owned.level + 1 : 1} isNew={!owned} onFlip={() => setPhase('flipped')} />
      {phase === 'card' && <div className="tap-begin">Tap to reveal</div>}
      {phase === 'flipped' && (
        <>
          <div className="memory-text">{shard.line}</div>
          <PerkNote shard={shard} />
          <div className="reveal-actions">
            <button className="btn btn-primary" onClick={() => { audio.tap(); keepFree(); }}>Keep this memory</button>
            <button className="btn btn-ghost" onClick={() => { if (rerollFree()) setPhase('card'); }}>
              Reroll for another {characters[guy].short} memory · {config.rerollCostSoul} <Gem />
            </button>
            {(shard.tier !== 'common') && <button className="btn btn-ghost" onClick={() => setViewing(shard.id)}>{shard.tier === 'superRare' ? 'Watch the memory' : 'Open the memory'}</button>}
          </div>
        </>
      )}
      {viewing && <ShardViewer id={viewing} onClose={() => { setViewing(null); set({}); }} />}
    </div>
  );
}
