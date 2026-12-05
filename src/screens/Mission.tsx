import { useEffect, useRef, useState, type ReactElement } from 'react';
import { characters, missionById, config, studio, phoneName } from '../content';
import { dressShot, roomShot, CLAY } from '../studio/studio';
import { Stage, StudioSheet } from './SafeHouse';
import type { Clue, Guy } from '../content/schema';
import { useGame } from '../state/store';
import type { ChatMsg } from '../state/save';
import * as R from '../engine/runner';
import { audio } from '../audio/audio';
import { Backdrop, Shot } from '../components/Shot';
import { DialogueBox } from '../components/DialogueBox';
import { ChoiceList } from '../components/ChoiceList';
import { ImagePick } from '../components/ImagePick';
import { Notification } from '../components/Notification';
import { Countdown } from '../components/Countdown';
import { Avatar } from '../components/Avatar';
import { AudioPlayer } from '../components/AudioPlayer';
import { SurgeFlow, ShardImage, TIER_LABEL } from '../components/Shards';
import { MuteButton } from '../components/TopBar';
import { IconBack, IconNote, IconPhoto, IconRadio, IconCamera, IconMic, Coin, Gem } from '../components/Icons';
import { shardById } from '../content';

export function MissionScreen() {
  const save = useGame((s) => s.save);
  const summary = useGame((s) => s.summary);
  const { go, finish } = useGame.getState();
  const scene = R.currentScene(save);
  const step = R.currentStep(save);
  const atEnd = !!save.run && (!scene || step?.kind === 'end');

  useEffect(() => { if (scene?.music) audio.play(scene.music); }, [scene?.music]);
  useEffect(() => { if (atEnd) finish(); }, [atEnd, finish]);
  useEffect(() => { if (!save.run && !summary) go('hub'); }, [save.run, summary, go]);

  if (summary) return <MissionSummary />;
  if (!save.run || !scene || !step) return null;
  if (save.pendingFree || step.kind === 'surge') {
    const s = step.kind === 'surge' ? step : { guy: save.pendingFree!.guy, shot: '', flash: '' };
    return <div className="screen"><SurgeFlow guy={s.guy} shot={s.shot} flash={s.flash} /></div>;
  }
  return (
    <div className="screen">
      {scene.mode === 'phone' ? <PhoneScene /> : <StoryScene />}
      <div style={{ position: 'absolute', top: 'calc(10px + var(--safe-top))', left: 12, zIndex: 9 }}>
        <button className="icon-btn" aria-label="Leave mission (progress is saved)" onClick={() => go('hub')}><IconBack /></button>
      </div>
      <div style={{ position: 'absolute', top: 'calc(10px + var(--safe-top))', right: 12, zIndex: 9 }}><MuteButton /></div>
    </div>
  );
}

function inviteBg(scriptId: string): string | null {
  const guy = scriptId.startsWith('sh.') ? (scriptId.slice(3) as Guy) : null;
  if (!guy) return null;
  const save = useGame.getState().save;
  return dressShot(studio.dress[guy].code, save.safehouse.dress[guy] ?? CLAY);
}

function StoryScene() {
  const save = useGame((s) => s.save);
  const step = R.currentStep(save)!;
  const { next, choose, pickImage } = useGame.getState();
  const rawBg = save.run!.bg ?? inviteBg(save.run!.scriptId);
  const bg = rawBg === '@room' ? roomShot(save.safehouse.design) : rawBg;
  const showCountdown = save.run!.scriptId === 'm3' && save.run!.sceneIdx === 0 && save.run!.pc < 4;
  let panel = null;
  if (step.kind === 'zoom') return <ZoomIn key={save.run!.lastStep} from={step.shot} to={step.to} x={step.x} y={step.y} onDone={next} />;
  if (step.kind === 'design') return <MoveInDesign onDone={next} />;
  if (step.kind === 'line') panel = <DialogueBox key={save.run!.lastStep} who={step.who} text={step.text} onNext={next} />;
  else if (step.kind === 'choice' || step.kind === 'deduction' || step.kind === 'present') panel = (
    <div className="dialogue-wrap"><ChoiceList key={save.run!.lastStep} prompt={step.prompt} options={step.options} disabled={save.run!.tried[step.id]} used={step.kind === 'present'} onPick={choose} /></div>
  );
  else if (step.kind === 'exhibit') panel = <ClueSheet key={save.run!.lastStep} clue={step.clue} kicker={step.prompt} actionLabel="See how he reacts" onClose={next} />;
  else if (step.kind === 'imagePick') panel = <div className="dialogue-wrap"><ImagePick prompt={step.prompt} options={step.options} onPick={pickImage} /></div>;
  else if (step.kind === 'notif' || step.kind === 'msg') panel = <StoryNotif key={save.run!.lastStep} from={'from' in step ? step.from : 'unknown'} text={step.text} reply={step.kind === 'notif' ? step.replyText : undefined} onDone={next} />;
  else if (step.kind === 'lockscreen' || step.kind === 'evidence' || step.kind === 'photo' || step.kind === 'voice' || step.kind === 'radio') panel = <div className="phone-shell inmission" style={{ zIndex: 6 }}><PhoneScene /></div>;
  return (
    <>
      <Backdrop code={bg} />
      {showCountdown && <div style={{ position: 'absolute', top: 'calc(60px + var(--safe-top))', left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 4 }}><Countdown value={save.countdown} chip /></div>}
      {panel}
    </>
  );
}

/** Push in on a point of the shot (the front door), cut to the close-up as it opens, then fade through to the next step. Tap skips. */
function ZoomIn({ from, to, x, y, onDone }: { from: string; to: string; x: number; y: number; onDone: () => void }) {
  const [phase, setPhase] = useState<'push' | 'door' | 'out'>('push');
  const done = useRef(false);
  const finish = () => { if (!done.current) { done.current = true; onDone(); } };
  useEffect(() => {
    const t = [setTimeout(() => setPhase('door'), 1900), setTimeout(() => setPhase('out'), 3600), setTimeout(finish, 4300)];
    return () => t.forEach(clearTimeout);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={`zoom-in ${phase}`} onClick={finish} role="button" aria-label="Go inside">
      <div className="zoom-a" style={{ transformOrigin: `${x * 100}% ${y * 100}%` }}><Shot code={from} /></div>
      <div className="zoom-b"><Shot code={to} /></div>
    </div>
  );
}

/** The safe house move-in: design the room (all free) before the story carries on. */
function MoveInDesign({ onDone }: { onDone: () => void }) {
  const design = useGame((s) => s.save.safehouse.design);
  const [preview, setPreview] = useState<string | null>(null);
  const complete = !design.includes('0');
  useEffect(() => { useGame.setState({ sub: 'design' }); return () => useGame.setState({ sub: null }); }, []);
  return (
    <div className="studio-screen editing move-in">
      <Stage code={roomShot(preview ?? design)} />
      <div className="move-in-title"><h2>Make it yours</h2><p>Pick a wall, a floor and a sofa.</p></div>
      <StudioSheet owner="room" slots={studio.room.slots} look={design} swatchPrefix="R" onPreview={setPreview} allFree
        footer={<button className="btn btn-primary btn-block" disabled={!complete} onClick={() => { audio.tap(); onDone(); }}>{complete ? 'Move in' : `${3 - design.replace(/0/g, '').length} more to go`}</button>} />
    </div>
  );
}

function StoryNotif({ from, text, reply, onDone }: { from: string; text: string; reply?: string; onDone: () => void }) {
  const [sent, setSent] = useState(false);
  useEffect(() => { navigator.vibrate?.(40); }, []);
  return (
    <>
      <Notification from={from} text={text} />
      <div className="dialogue-wrap">
        {reply ? (
          sent ? <div className="dialogue"><p>Sent: “{reply}”</p></div> :
          <div className="choices"><button className="choice" onClick={() => { setSent(true); setTimeout(onDone, 900); }}>Reply: “{reply}”</button></div>
        ) : <div className="choices"><button className="choice" onClick={onDone}>Continue</button></div>}
      </div>
    </>
  );
}

// ---------------- Phone scenes ----------------

function useClock(step: ReturnType<typeof R.currentStep>, save: ReturnType<typeof useGame.getState>['save']) {
  const ref = useRef('9:41');
  if (step?.kind === 'lockscreen') ref.current = step.time.replace(/ (AM|PM)/, '');
  void save;
  return ref.current;
}

export function StatusBar({ time }: { time: string }) {
  return (
    <div className="statusbar">
      <span>{time}</span>
      <span className="icons" aria-hidden>
        <svg width="17" height="11" viewBox="0 0 17 11"><rect x="0" y="7" width="3" height="4" rx="1" fill="currentColor" /><rect x="4.5" y="5" width="3" height="6" rx="1" fill="currentColor" /><rect x="9" y="2.5" width="3" height="8.5" rx="1" fill="currentColor" /><rect x="13.5" y="0" width="3" height="11" rx="1" fill="currentColor" /></svg>
        <svg width="25" height="12" viewBox="0 0 25 12"><rect x="0.5" y="0.5" width="21" height="11" rx="3" stroke="currentColor" fill="none" opacity=".5" /><rect x="2" y="2" width="15" height="8" rx="2" fill="currentColor" /><rect x="22.5" y="4" width="2" height="4" rx="1" fill="currentColor" opacity=".5" /></svg>
      </span>
    </div>
  );
}

function PhoneScene() {
  const save = useGame((s) => s.save);
  const step = R.currentStep(save)!;
  const time = useClock(step, save);
  const { next } = useGame.getState();

  if (step.kind === 'lockscreen') {
    const upcoming = R.currentScene(save)!.steps.filter((s) => s.kind === 'msg').slice(0, 2) as { from: string; text: string }[];
    return (
      <div className="phone-shell inmission" onClick={next} role="button" aria-label="Unlock phone">
        <StatusBar time={step.time.replace(/ (AM|PM)/, '')} />
        <div className="lock">
          <div className="time">{step.time.replace(/ (AM|PM)/, '')}</div>
          <div className="date">{step.time.includes('PM') ? 'Tonight' : 'Morning after the raid'}</div>
          <div className="widget"><Countdown value={step.countdown} /></div>
          <div className="lock-notifs">{upcoming.map((m, i) => <Notification key={i} from={m.from} text={m.text} />)}</div>
          <div className="hint">Tap to unlock</div>
        </div>
      </div>
    );
  }
  if (step.kind === 'evidence') return <EvidenceView time={time} />;
  return <TabbedChat time={time} />;
}

/** Which conversation a chat line belongs to: the sender, or for Nia/narration the contact it was addressed to. */
const chatKey = (m: ChatMsg) => (m.from === 'nia' || m.kind === 'system' || m.kind === 'inner' || m.kind === 'radio' ? m.to ?? '' : m.from);

/** In-mission Messages: one tab per contact, following whoever wrote last. */
function TabbedChat({ time }: { time: string }) {
  const save = useGame((s) => s.save);
  const run = save.run!;
  const step = R.currentStep(save)!;
  const { choose } = useGame.getState();
  const keys = [...new Set(run.chat.map(chatKey).filter(Boolean))];
  const latest = [...run.chat].reverse().map(chatKey).find(Boolean) ?? keys[0] ?? 'brett';
  const [tab, setTab] = useState<string | null>(null);
  const [seen, setSeen] = useState<Record<string, number>>({});
  // A new message pulls the view to its conversation.
  useEffect(() => { setTab(null); }, [run.chat.length]);
  const active = tab ?? latest;
  const countFor = (k: string) => run.chat.filter((m) => chatKey(m) === k).length;
  useEffect(() => { setSeen((s) => ({ ...s, [active]: countFor(active) })); });
  const isChoice = step.kind === 'choice' || step.kind === 'deduction' || step.kind === 'present';
  return (
    <div className="phone-shell inmission">
      <StatusBar time={time} />
      <div className="chat-tabs" role="tablist">
        {(keys.length ? keys : [latest]).map((k) => {
          const c = characters[k];
          const unread = k !== active && countFor(k) > (seen[k] ?? 0);
          return (
            <button key={k} role="tab" aria-selected={k === active} className={`chat-tab ${k === active ? 'on' : ''}`} onClick={() => setTab(k)}>
              <Avatar who={k} size="sm" />
              <span style={{ color: k === active ? c?.accent : undefined }}>{phoneName(k)}</span>
              {unread && <i className="dot" />}
            </button>
          );
        })}
      </div>
      <ChatLog key={run.sceneIdx} filter={active} />
      {isChoice && (active === latest ? (
        <div className="reply-bar"><ChoiceList key={run.lastStep} prompt={step.prompt} options={step.options} disabled={run.tried[step.id]} used={step.kind === 'present'} onPick={choose} /></div>
      ) : (
        <div className="reply-bar"><button className="choice" onClick={() => setTab(latest)}>Reply to {phoneName(latest)} →</button></div>
      ))}
    </div>
  );
}


/** The chat log. New messages arrive with typing dots, then the runner auto-advances. */
function ChatLog({ filter }: { filter?: string }) {
  const save = useGame((s) => s.save);
  const run = save.run!;
  const step = R.currentStep(save)!;
  const { next } = useGame.getState();
  const endRef = useRef<HTMLDivElement>(null);
  const passive = step.kind === 'msg' || step.kind === 'line' || step.kind === 'voice' || step.kind === 'photo' || step.kind === 'radio';
  const incoming = passive && step.kind !== 'line' && run.chat[run.chat.length - 1]?.from !== 'nia';
  const [typing, setTyping] = useState(incoming);
  const last = R.isLastInScene(save);
  const key = run.lastStep;
  const text = 'text' in step ? step.text : '';

  useEffect(() => {
    if (!passive) return;
    const isIncoming = step.kind !== 'line';
    setTyping(isIncoming);
    const typeMs = isIncoming ? Math.min(1700, 600 + text.length * 16) : 0;
    const readMs = Math.min(2600, 900 + text.length * 22);
    const t1 = setTimeout(() => setTyping(false), typeMs);
    const t2 = last ? 0 : window.setTimeout(next, typeMs + readMs);
    return () => { clearTimeout(t1); clearTimeout(t2); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); });

  const lastKey = run.chat.length ? chatKey(run.chat[run.chat.length - 1]) : '';
  const all = typing ? run.chat.slice(0, -1) : run.chat;
  const shown = filter ? all.filter((m) => { const k = chatKey(m); return !k || k === filter; }) : all;
  const typingHere = typing && (!filter || lastKey === filter);
  const tap = () => { if (!passive) return; if (typing) setTyping(false); else next(); };
  return (
    <>
      <div className="chat" onClick={tap}>
        {shown.map((m, i) => {
          if (m.kind === 'system' || m.kind === 'inner') return <div key={i} className={`sys ${m.kind}`}>{m.kind === 'inner' && <span className="thoughts-tag">Your thoughts...</span>}{m.text}</div>;
          const me = m.from === 'nia';
          const prev = shown[i - 1];
          const showName = !me && prev?.from !== m.from;
          const c = characters[m.from];
          return (
            <div key={i} className={`bubble-row ${me ? 'me' : ''}`}>
              {!me && (showName ? <Avatar who={m.from} size="sm" /> : <div style={{ width: 30 }} />)}
              <div className="bubble">
                {showName && <span className="from" style={{ color: c?.accent }}>{phoneName(m.from)}</span>}
                {m.text}
              </div>
            </div>
          );
        })}
        {shown.length > 0 && shown[shown.length - 1].from === 'nia' && <div className="receipt">Read</div>}
        {typingHere && <div className="bubble-row"><Avatar who={run.chat[run.chat.length - 1]?.from} size="sm" /><div className="bubble typing"><i /><i /><i /></div></div>}
        <div ref={endRef} />
      </div>
      {passive && last && !typing && <div className="continue-hint" onClick={next}>Tap to continue</div>}
    </>
  );
}

const CLUE_ICON: Record<string, { icon: ReactElement; bg: string; label: string }> = {
  notes: { icon: <IconNote />, bg: '#e8c27a', label: 'Notes' },
  photos: { icon: <IconPhoto />, bg: '#7aa8ff', label: 'Photos' },
  radio: { icon: <IconRadio />, bg: '#7ee0b2', label: 'Police Radio' },
  snap: { icon: <IconCamera />, bg: '#ff6f97', label: 'Snap!' },
  podcasts: { icon: <IconMic />, bg: '#a678ff', label: 'Podcasts' },
};

function EvidenceView({ time }: { time: string }) {
  const save = useGame((s) => s.save);
  const step = R.currentStep(save);
  const [open, setOpen] = useState<Clue | null>(null);
  const { openClue, next } = useGame.getState();
  if (step?.kind !== 'evidence') return null;
  const opened = save.run!.opened[step.id] ?? [];
  const done = step.clues.every((c) => opened.includes(c.id));
  return (
    <div className="phone-shell inmission">
      <StatusBar time={time} />
      <div className="evidence">
        <p className="prompt">{step.prompt}</p>
        {step.clues.map((c, i) => (
          <button key={c.id} className={`clue ${opened.includes(c.id) ? 'opened' : ''}`} style={{ animationDelay: `${i * 80}ms` }} onClick={() => { openClue(c.id); setOpen(c); }}>
            <span className="ic" style={{ background: CLUE_ICON[c.app].bg, color: '#120f08' }}>{CLUE_ICON[c.app].icon}</span>
            <span><span className="t">{c.title}</span><br /><span className="s">{CLUE_ICON[c.app].label}</span></span>
            {opened.includes(c.id) && <span className="check">✓</span>}
          </button>
        ))}
        <div style={{ marginTop: 'auto', paddingTop: 12 }}>
          {done ? <button className="btn btn-primary btn-block" onClick={next}>Continue</button>
            : <div className="fine" style={{ textAlign: 'center' }}>{opened.length} of {step.clues.length} inspected</div>}
        </div>
      </div>
      {open && <ClueSheet clue={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

export function ClueSheet({ clue, onClose, kicker, actionLabel = 'Close' }: { clue: Clue; onClose: () => void; kicker?: string; actionLabel?: string }) {
  const [zoom, setZoom] = useState(false);
  const exhibit = actionLabel !== 'Close';
  return (
    <div className={`sheet-backdrop ${exhibit ? 'exhibit' : ''}`} onClick={exhibit ? undefined : onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="grab" />
        {kicker && <div className="exhibit-kicker">{kicker}</div>}
        <h2>{clue.title}</h2>
        <p className="sub">{CLUE_ICON[clue.app].label}</p>
        {clue.kind === 'log' && <div className="log">{clue.lines!.map((l, i) => <div key={i} className={/OPENED|NONE|EMPTY|TONIGHT/.test(l) ? 'hl' : ''}>{l}</div>)}</div>}
        {clue.kind === 'photo' && <div className={`zoom ${zoom ? 'on' : ''}`} onClick={() => setZoom(!zoom)}><Shot code={clue.shot!} className="" /></div>}
        {clue.kind === 'photo' && <div className="fine" style={{ marginTop: 6 }}>Tap to zoom.</div>}
        {clue.kind === 'audio' && <><AudioPlayer src={clue.audio!} variant={clue.app === 'radio' ? 'radio' : 'voice'} autoPlay /><div className="transcript">{clue.transcript}</div></>}
        {clue.kind === 'snap' && clue.profile && (
          <>
            <div className="snap-profile">
              <img className="avatar lg" src={`${import.meta.env.BASE_URL}media/${clue.profile.avatar}`} alt="" />
              <div><b>@{clue.profile.handle}</b><div className="stats">{clue.profile.followers} followers</div><div className="fine">{clue.profile.bio}</div></div>
            </div>
            {clue.posts!.map((p) => (
              <div key={p.shot} className="snap-post"><Shot code={p.shot} className="" /><div className="cap">{p.caption}<div className="likes">♥ {p.likes}</div></div></div>
            ))}
          </>
        )}
        {clue.reveal && <div className="reveal-note">Added to case notes: {clue.reveal}</div>}
        {clue.reply?.map((r, i) => (
          <div key={i} style={{ marginTop: 10 }} className={r.from === 'narration' ? 'sys' : 'bubble-row'}>
            {r.from === 'narration' ? r.text : <><Avatar who={r.from} size="sm" /><div className="bubble"><span className="from" style={{ color: characters[r.from]?.accent }}>{characters[r.from]?.short}</span>{r.text}</div></>}
          </div>
        ))}
        <button className={`btn ${exhibit ? 'btn-primary' : 'btn-ghost'} btn-block`} style={{ marginTop: 16 }} onClick={onClose}>{actionLabel}</button>
      </div>
    </div>
  );
}

// ---------------- Summary ----------------

function MissionSummary() {
  const summary = useGame((s) => s.summary)!;
  const save = useGame((s) => s.save);
  const { set, go } = useGame.getState();
  const m = missionById.get(summary.missionId)!;
  const shard = summary.shardId ? shardById.get(summary.shardId) : undefined;
  const lead = m.lead;
  const perkSum = (c: 'credits' | 'soul') => summary.perks.filter((p) => p.currency === c).reduce((a, p) => a + p.amount, 0);
  const credits = m.rewards.credits + summary.earned.credits + perkSum('credits');
  const soul = m.rewards.soul + summary.earned.soul + perkSum('soul');
  useEffect(() => { audio.play('theme'); }, []);
  const done = (to: 'hub' | 'wall' | 'endcard') => { set({ summary: null }); go(to); };
  return (
    <div className="summary">
      <div className="kicker">{characters[m.lead].name} · complete</div>
      <h2>{m.title}</h2>
      <div className="card"><h4>Case progress</h4><div>{m.caseProgress}</div></div>
      <div className="rewards">
        <div className="r"><b className="cur-credit"><Coin /> {credits}</b><span>Credits</span></div>
        <div className="r"><b className="cur-soul"><Gem /> {soul}</b><span>Soul</span></div>
      </div>
      {summary.perks.length > 0 && (
        <div className="card perks">
          <h4>Memory perks</h4>
          {summary.perks.map((p, i) => (
            <div key={i} className="perk-row"><span>{shardById.get(p.shardId)?.title}</span><b className={p.currency === 'soul' ? 'cur-soul' : 'cur-credit'}>{p.currency === 'soul' ? <Gem /> : <Coin />} +{p.amount}</b></div>
          ))}
        </div>
      )}
      {shard && (
        <div className="card mini-shard">
          <ShardImage shard={shard} className="" />
          <div><h4>Memory collected</h4><div className={`tier-${shard.tier}`} style={{ fontSize: 12, fontWeight: 700 }}>{TIER_LABEL[shard.tier]}</div><div style={{ fontFamily: 'var(--display)', fontSize: 19 }}>{shard.title}</div></div>
        </div>
      )}
      <div className="card">
        <h4>{characters[lead].short}'s interest</h4>
        <div className="meter" style={{ gridTemplateColumns: '1fr auto' }}>
          <div className="bar"><div style={{ width: `${Math.min(100, save.interest[lead] * 4)}%`, background: characters[lead].accent }} /></div>
          <span className="val">{save.interest[lead]} (+{summary.earned.interest[lead] ?? 0})</span>
        </div>
      </div>
      <div className="teaser">Next: {m.teaser}</div>
      {summary.missionId !== 'm3' && <div className="fine" style={{ textAlign: 'center' }}>The next mission unlocks in {config.missionTimerHours} hours. Credits can skip the wait.</div>}
      <div style={{ display: 'grid', gap: 10, marginTop: 'auto' }}>
        {save.actComplete && summary.missionId === 'm3'
          ? <button className="btn btn-primary btn-block" onClick={() => done('endcard')}>Continue</button>
          : <button className="btn btn-primary btn-block" onClick={() => done('hub')}>Continue</button>}
        <button className="btn btn-ghost btn-block" onClick={() => done('wall')}>Pull more memories</button>
      </div>
    </div>
  );
}
