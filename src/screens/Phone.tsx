import { useEffect, useRef, useState, type ReactElement } from 'react';
import { contacts, characters, missions, phoneName } from '../content';
import { useGame } from '../state/store';
import { track } from '../analytics/analytics';
import { StatusBar, ClueSheet } from './Mission';
import { Avatar } from '../components/Avatar';
import { AudioPlayer } from '../components/AudioPlayer';
import { Shot } from '../components/Shot';
import { mediaUrl } from '../components/media';
import { IconBack, IconChat, IconNote, IconCamera, IconMic, IconRadio, IconShard, IconPhoto, IconPlay } from '../components/Icons';
import { MuteButton } from '../components/TopBar';
import * as Small from '../phone/smalltalk';
import type { Clue } from '../content/schema';

type AppId = 'messages' | 'notes' | 'snap' | 'podcasts' | 'radio' | 'photos' | 'memories';
const APPS: Record<AppId, { label: string; icon: ReactElement; bg: string }> = {
  messages: { label: 'Messages', icon: <IconChat />, bg: 'linear-gradient(160deg,#6ff0a6,#22b35c)' },
  notes: { label: 'Case Notes', icon: <IconNote />, bg: 'linear-gradient(160deg,#ffe48a,#f0b532)' },
  snap: { label: 'Snap!', icon: <IconCamera />, bg: 'linear-gradient(160deg,#ffb36b,#ff4f8b 55%,#9b4bff)' },
  podcasts: { label: 'Podcasts', icon: <IconMic />, bg: 'linear-gradient(160deg,#d38bff,#7b2fe0)' },
  radio: { label: 'Scanner', icon: <IconRadio />, bg: 'linear-gradient(160deg,#55665a,#1d2620)' },
  photos: { label: 'Photos', icon: <IconPhoto />, bg: 'linear-gradient(160deg,#fff,#e9e9ee)' },
  memories: { label: 'Memories', icon: <IconShard />, bg: 'linear-gradient(160deg,#f7dc9c,#a87628)' },
};
const GRID: AppId[] = ['snap', 'podcasts', 'radio', 'photos'];
const DOCK: AppId[] = ['messages', 'notes', 'memories'];

/** Every clue in Act One with the mission it came from, so phone apps can show what the player has found. */
const ALL_CLUES: { clue: Clue; mission: string }[] = missions.flatMap((m) =>
  m.scenes.flatMap((s) => s.steps.flatMap((st) => (st.kind === 'evidence' ? st.clues.map((clue) => ({ clue, mission: m.title })) : []))));
const clueById = (id: string) => ALL_CLUES.find((c) => c.clue.id === id);

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 15_000); return () => clearInterval(t); }, []);
  return now;
}

export function PhoneScreen() {
  const app = useGame((s) => s.phoneApp) as AppId | null;
  const save = useGame((s) => s.save);
  const { go, set, smallDeliver } = useGame.getState();
  const now = useNow();
  const time = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/ ?[AP]M/, '');
  useEffect(() => { smallDeliver(); }, [smallDeliver, app]);
  const open = (id: AppId) => {
    track('phone_open', { app: id, contact: '' });
    if (id === 'memories') { go('wall'); return; }
    set({ phoneApp: id });
  };
  const home = () => set({ phoneApp: null });
  const unread = Object.values(save.phone.unread).reduce((a, b) => a + b, 0);
  return (
    <div className="screen">
      <div className={`phone-shell os ${app ? 'in-app app-' + app : 'on-home'}`}>
        <StatusBar time={time} />
        {!app && (
          <div className="home">
            <div className="wallpaper" aria-hidden><Shot code="HUB.1" /><div className="wp-shade" /></div>
            <div className="home-top">
              <button className="pill-back" onClick={() => go('hub')}><IconBack width={16} height={16} />City</button>
              <MuteButton />
            </div>
            <div className="clock-widget">
              <div className="day">{now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</div>
              <div className="big">{time}</div>
              <div className="cd">{save.countdown} until the city forgets</div>
            </div>
            <div className="apps">
              {GRID.map((id) => <AppIcon key={id} id={id} onOpen={open} />)}
            </div>
            <div className="dock">
              {DOCK.map((id) => <AppIcon key={id} id={id} onOpen={open} badge={id === 'messages' ? unread : 0} hideLabel />)}
            </div>
            <div className="home-indicator" />
          </div>
        )}
        {app === 'messages' && <Messages onBack={home} />}
        {app === 'notes' && <Notes onBack={home} />}
        {app === 'snap' && <Snap onBack={home} />}
        {app === 'podcasts' && <Podcasts onBack={home} />}
        {app === 'radio' && <Scanner onBack={home} />}
        {app === 'photos' && <Photos onBack={home} />}
      </div>
    </div>
  );
}

function AppIcon({ id, onOpen, badge = 0, hideLabel = false }: { id: AppId; onOpen: (id: AppId) => void; badge?: number; hideLabel?: boolean }) {
  const a = APPS[id];
  return (
    <button className="app-icon" onClick={() => onOpen(id)} aria-label={a.label}>
      <span className={`ic ic-${id}`} style={{ background: a.bg }}>{a.icon}</span>
      {!hideLabel && <span className="lbl">{a.label}</span>}
      {badge > 0 && <span className="badge">{badge}</span>}
    </button>
  );
}

/** iOS-style navigation bar: back chevron, then either a centred small title or a large title below. */
function NavBar({ back = 'Home', onBack, title, large = true, right }: { back?: string; onBack: () => void; title: string; large?: boolean; right?: ReactElement }) {
  return (
    <div className="navbar">
      <div className="nav-row">
        <button className="nav-back" onClick={onBack}><IconBack width={22} height={22} />{back}</button>
        {!large && <div className="nav-title">{title}</div>}
        <div className="nav-right">{right}</div>
      </div>
      {large && <h1 className="large-title">{title}</h1>}
    </div>
  );
}

// ---------------- Messages ----------------

function threadFor(contact: string, threads: Record<string, { from: string; text: string }[]>) {
  const seed = contacts.seed.filter((m) => m.from === contact).map((m) => ({ from: m.from, text: m.text }));
  return [...seed, ...(threads[contact] ?? [])];
}

function Messages({ onBack }: { onBack: () => void }) {
  const save = useGame((s) => s.save);
  const markRead = useGame((s) => s.markRead);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => { if (open) { markRead(open); track('phone_open', { app: 'messages', contact: open }); } }, [open, markRead]);
  if (open) return <Thread contact={open} onBack={() => setOpen(null)} />;
  return (
    <>
      <NavBar onBack={onBack} title="Messages" />
      <div className="scroll app-body">
        <div className="search" aria-hidden>Search</div>
        {contacts.order.map((c) => {
          const msgs = threadFor(c, save.phone.threads);
          if (!msgs.length) return null;
          const last = msgs[msgs.length - 1];
          const n = save.phone.unread[c] ?? 0;
          const seedName = contacts.seed.find((s) => s.from === c)?.contactName;
          return (
            <button key={c} className="list-row msg-row" onClick={() => setOpen(c)}>
              <span className={`dot ${n > 0 ? 'on' : ''}`} />
              <Avatar who={c} />
              <div className="main">
                <div className="top"><span className="t">{seedName && !save.phone.threads[c] ? seedName : phoneName(c)}</span><span className="when">{n > 0 ? 'now' : 'Yesterday'}</span></div>
                <div className="s">{last.from === 'nia' ? 'You: ' : ''}{last.text}</div>
              </div>
            </button>
          );
        })}
      </div>
    </>
  );
}

function Thread({ contact, onBack }: { contact: string; onBack: () => void }) {
  const save = useGame((s) => s.save);
  const smallAnswer = useGame((s) => s.smallAnswer);
  const smallStart = useGame((s) => s.smallStart);
  const msgs = threadFor(contact, save.phone.threads);
  const endRef = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<0 | 1 | null>(null);
  const typing = picked !== null;
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [msgs.length, typing]);
  const guy = Small.isSmallGuy(contact) ? contact : null;
  const ex = guy && save.small.open[guy] ? Small.currentExchange(save, guy) : null;
  const starter = guy && !ex ? Small.currentStarter(save, guy) : null;
  const options = ex?.options ?? starter?.options ?? null;
  const c = characters[contact];
  const pick = (i: 0 | 1) => {
    if (!guy) return;
    // Show Nia's line, a beat of typing, then his reply.
    setPicked(i);
    window.setTimeout(() => { setPicked(null); (ex ? smallAnswer : smallStart)(guy, i); }, 1300);
  };
  const shown = picked !== null && options ? [...msgs, { from: 'nia', text: options[picked].text }] : msgs;
  return (
    <>
      <div className="thread-head">
        <button className="nav-back" onClick={onBack} aria-label="Back"><IconBack width={22} height={22} /></button>
        <div className="who"><Avatar who={contact} /><span>{phoneName(contact)}<i>›</i></span></div>
        <span style={{ width: 40 }} />
      </div>
      <div className="chat">
        <div className="chat-stamp">Today</div>
        {shown.map((m, i) => {
          const me = m.from === 'nia';
          const next = shown[i + 1];
          const tail = !next || next.from !== m.from;
          return (
            <div key={i} className={`bubble-row ${me ? 'me' : ''} ${tail ? 'tail' : ''}`}>
              <div className="bubble">{m.text}</div>
            </div>
          );
        })}
        {!typing && msgs.length > 0 && msgs[msgs.length - 1].from === 'nia' && <div className="receipt">Delivered</div>}
        {typing && <div className="bubble-row tail"><div className="bubble typing"><i /><i /><i /></div></div>}
        <div ref={endRef} />
      </div>
      <div className="compose">
        {options && !typing && (
          <div className="quick-replies">
            {options.map((o, i) => <button key={i} className="qr" onClick={() => pick(i as 0 | 1)}>{o.text}</button>)}
          </div>
        )}
        <div className="input-row">
          <div className="input-pill">{ex ? 'Choose a reply' : starter ? `Text ${c?.short}` : 'iMessage'}</div>
          <span className="send" aria-hidden>↑</span>
        </div>
      </div>
    </>
  );
}

// ---------------- Case notes ----------------

function Notes({ onBack }: { onBack: () => void }) {
  const save = useGame((s) => s.save);
  const [tab, setTab] = useState<'case' | 'mine'>('case');
  const [open, setOpen] = useState<Clue | null>(null);
  return (
    <>
      <NavBar onBack={onBack} title="Case Notes" />
      <div className="segmented" role="tablist">
        <button role="tab" aria-selected={tab === 'case'} className={tab === 'case' ? 'on' : ''} onClick={() => setTab('case')}>Case file</button>
        <button role="tab" aria-selected={tab === 'mine'} className={tab === 'mine' ? 'on' : ''} onClick={() => setTab('mine')}>Mine</button>
      </div>
      <div className="scroll app-body">
        {tab === 'case' ? (
          save.phone.notes.length === 0
            ? <div className="empty">No notes yet. Clues you find on missions land here.</div>
            : <div className="note-grid">{save.phone.notes.map((n) => <CaseCard key={n.id} id={n.id} text={n.text} onOpen={setOpen} />)}</div>
        ) : <MyNotes />}
      </div>
      {open && <ClueSheet clue={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function CaseCard({ id, text, onOpen }: { id: string; text: string; onOpen: (c: Clue) => void }) {
  const found = id.startsWith('clue.') ? clueById(id.slice(5)) : undefined;
  if (!found) {
    return <div className="case-card lead"><div className="tag">Lead</div><div className="lead-text">{text}</div></div>;
  }
  const { clue, mission } = found;
  const img = clue.kind === 'photo' ? clue.shot : clue.kind === 'snap' ? clue.posts?.[0]?.shot : undefined;
  return (
    <button className={`case-card k-${clue.kind}`} onClick={() => onOpen(clue)}>
      <div className="art">
        {img && <Shot code={img} />}
        {clue.kind === 'log' && <div className="mini-log">{clue.lines!.slice(0, 4).map((l, i) => <div key={i}>{l}</div>)}</div>}
        {clue.kind === 'audio' && <div className={`wave-art ${clue.app}`}>{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ height: `${20 + ((i * 37) % 70)}%` }} />)}<span className="play"><IconPlay width={14} height={14} /></span></div>}
        <span className="pin" aria-hidden />
      </div>
      <div className="meta"><div className="tag">{mission}</div><div className="t">{clue.title}</div><div className="s">{text}</div></div>
    </button>
  );
}

function MyNotes() {
  const notes = useGame((s) => s.save.myNotes);
  const { addMyNote, deleteMyNote } = useGame.getState();
  const [draft, setDraft] = useState('');
  return (
    <div className="my-notes">
      <div className="compose-note">
        <textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write a note. Only you can see it." rows={3} maxLength={2000} aria-label="New private note" />
        <button className="btn btn-primary" disabled={!draft.trim()} onClick={() => { addMyNote(draft); setDraft(''); }}>Save note</button>
      </div>
      {notes.length === 0 && <div className="empty" style={{ padding: '24px' }}>Theories, suspicions, things you'd never say out loud. They stay on this phone.</div>}
      <div className="note-grid">
        {notes.map((n) => (
          <div key={n.id} className="paper">
            <div className="date">{new Date(n.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</div>
            <div className="txt">{n.text}</div>
            <button className="del" aria-label="Delete note" onClick={() => deleteMyNote(n.id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------- Snap!, Podcasts, Scanner, Photos ----------------

function useFound(app: Clue['app']) {
  const seen = useGame((s) => s.save.phone.seenClues);
  return ALL_CLUES.filter((c) => c.clue.app === app && seen.includes(c.clue.id)).filter((c, i, a) => a.findIndex((x) => x.clue.id === c.clue.id) === i);
}

function Snap({ onBack }: { onBack: () => void }) {
  const found = useFound('snap');
  const [open, setOpen] = useState<Clue | null>(null);
  return (
    <>
      <div className="snap-top"><button className="nav-back" onClick={onBack} aria-label="Back"><IconBack width={22} height={22} /></button><span className="snap-logo">Snap!</span><span style={{ width: 40 }} /></div>
      <div className="scroll app-body">
        {found.length === 0 && <div className="empty">Nothing here yet. Profiles you look into on missions show up here.</div>}
        {found.map(({ clue }) => clue.profile && (
          <div key={clue.id} className="snap-feed">
            <div className="snap-profile">
              <span className="ring"><img className="avatar lg" src={`${import.meta.env.BASE_URL}media/${clue.profile.avatar}`} alt="" /></span>
              <div className="stats3"><div><b>{clue.posts?.length ?? 0}</b>posts</div><div><b>{clue.profile.followers}</b>followers</div><div><b>312</b>following</div></div>
            </div>
            <div className="snap-name"><b>{clue.profile.name}</b><span>@{clue.profile.handle}</span><p>{clue.profile.bio}</p></div>
            <div className="snap-grid">
              {clue.posts?.map((p) => <button key={p.shot} onClick={() => setOpen(clue)}><Shot code={p.shot} /></button>)}
            </div>
          </div>
        ))}
      </div>
      {open && <ClueSheet clue={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function Podcasts({ onBack }: { onBack: () => void }) {
  const found = useFound('podcasts');
  const [open, setOpen] = useState<Clue | null>(null);
  return (
    <>
      <NavBar onBack={onBack} title="Podcasts" />
      <div className="scroll app-body">
        <div className="section-h">Recently played</div>
        {found.length === 0 && <div className="empty">No episodes yet.</div>}
        {found.map(({ clue, mission }) => (
          <button key={clue.id} className="episode" onClick={() => setOpen(clue)}>
            <span className="cover"><IconMic width={26} height={26} /><b>{clue.title.replace(/ podcast$/i, '')}</b></span>
            <span className="ep-main"><span className="date">{mission}</span><span className="t">{clue.title}</span><span className="s">{clue.transcript}</span></span>
            <span className="ep-play"><IconPlay width={14} height={14} /></span>
          </button>
        ))}
      </div>
      {open && <ClueSheet clue={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function Scanner({ onBack }: { onBack: () => void }) {
  const found = useFound('radio');
  return (
    <>
      <NavBar onBack={onBack} title="Scanner" large={false} />
      <div className="scroll app-body scanner">
        <div className="lcd"><div className="freq">460.250<small>MHz</small></div><div className="ch">CH 07 · NYPD BROOKLYN</div><div className="sig">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div></div>
        {[...contacts.radio.map((r) => ({ id: r.id, title: r.title, audio: r.audio, transcript: r.transcript })),
          ...found.map(({ clue }) => ({ id: clue.id, title: clue.title, audio: clue.audio!, transcript: clue.transcript ?? '' }))]
          .map((r) => (
            <div key={r.id} className="scan-clip"><div className="scan-t">{r.title}</div><AudioPlayer src={r.audio} variant="radio" /><div className="transcript">{r.transcript}</div></div>
          ))}
      </div>
    </>
  );
}

function Photos({ onBack }: { onBack: () => void }) {
  const found = useFound('photos');
  const [open, setOpen] = useState<Clue | null>(null);
  return (
    <>
      <NavBar onBack={onBack} title="Photos" />
      <div className="scroll app-body">
        {found.length === 0 && <div className="empty">No photos yet.</div>}
        <div className="photo-grid">
          {found.map(({ clue }) => <button key={clue.id} onClick={() => setOpen(clue)} aria-label={clue.title}><img src={mediaUrl(clue.shot!)} alt="" /></button>)}
        </div>
      </div>
      {open && <ClueSheet clue={open} onClose={() => setOpen(null)} />}
    </>
  );
}
