import { useEffect, useState } from 'react';
import { contacts, characters, missions } from '../content';
import { useGame } from '../state/store';
import { track } from '../analytics/analytics';
import { StatusBar, ClueSheet } from './Mission';
import { Avatar } from '../components/Avatar';
import { AudioPlayer } from '../components/AudioPlayer';
import { IconBack, IconChat, IconNote, IconCamera, IconMic, IconRadio, IconShard } from '../components/Icons';
import { MuteButton } from '../components/TopBar';
import type { Clue } from '../content/schema';

const APPS = [
  { id: 'messages', label: 'Messages', icon: <IconChat />, bg: 'linear-gradient(#7ee0b2,#3fae7c)' },
  { id: 'notes', label: 'Notes', icon: <IconNote />, bg: 'linear-gradient(#f5d77e,#e1a93c)' },
  { id: 'snap', label: 'Snap!', icon: <IconCamera />, bg: 'linear-gradient(#ff8db1,#e04f7c)' },
  { id: 'podcasts', label: 'Podcasts', icon: <IconMic />, bg: 'linear-gradient(#c3a2ff,#7c4fe0)' },
  { id: 'radio', label: 'Police Radio', icon: <IconRadio />, bg: 'linear-gradient(#5d6b5f,#26302a)' },
  { id: 'memories', label: 'Memories', icon: <IconShard />, bg: 'linear-gradient(#f2d494,#b98a3e)' },
];

/** Every clue in Act One, so phone apps can show what the player has found. */
const ALL_CLUES: Clue[] = missions.flatMap((m) => m.scenes.flatMap((s) => s.steps.flatMap((st) => (st.kind === 'evidence' ? st.clues : []))));

export function PhoneScreen() {
  const app = useGame((s) => s.phoneApp);
  const save = useGame((s) => s.save);
  const { go, set } = useGame.getState();
  const time = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/ ?[AP]M/, '');
  const open = (id: string, contact = '') => {
    if (id === 'memories') { track('phone_open', { app: id, contact }); go('wall'); return; }
    track('phone_open', { app: id, contact });
    set({ phoneApp: id });
  };
  const unread = Object.values(save.phone.unread).reduce((a, b) => a + b, 0);
  return (
    <div className="screen">
      <div className="phone-shell">
        <StatusBar time={time} />
        {!app && (
          <div className="home">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button className="icon-btn" aria-label="Back" onClick={() => go('hub')}><IconBack /></button>
              <MuteButton />
            </div>
            <div className="apps">
              {APPS.map((a) => (
                <button key={a.id} className="app-icon" onClick={() => open(a.id)}>
                  <span className="ic" style={{ background: a.bg, color: '#111' }}>{a.icon}</span>{a.label}
                  {a.id === 'messages' && unread > 0 && <span className="badge">{unread}</span>}
                </button>
              ))}
            </div>
          </div>
        )}
        {app === 'messages' && <Messages onBack={() => set({ phoneApp: null })} />}
        {app === 'notes' && <Notes onBack={() => set({ phoneApp: null })} />}
        {(app === 'snap' || app === 'podcasts' || app === 'radio') && <ClueApp app={app} onBack={() => set({ phoneApp: null })} />}
      </div>
    </div>
  );
}

function Header({ title, onBack }: { title: string; onBack: () => void }) {
  return <div className="app-header"><button className="icon-btn" aria-label="Back" onClick={onBack}><IconBack /></button><h2>{title}</h2></div>;
}

function threadFor(contact: string, threads: Record<string, { from: string; text: string }[]>) {
  const seed = contacts.seed.filter((m) => m.from === contact).map((m) => ({ from: m.from, text: m.text }));
  return [...seed, ...(threads[contact] ?? [])];
}

function Messages({ onBack }: { onBack: () => void }) {
  const save = useGame((s) => s.save);
  const markRead = useGame((s) => s.markRead);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => { if (open) { markRead(open); track('phone_open', { app: 'messages', contact: open }); } }, [open, markRead]);
  if (open) {
    const msgs = threadFor(open, save.phone.threads);
    return (
      <>
        <Header title={characters[open]?.name ?? open} onBack={() => setOpen(null)} />
        <div className="chat">
          {msgs.map((m, i) => (
            <div key={i} className={`bubble-row ${m.from === 'nia' ? 'me' : ''}`}>
              {m.from !== 'nia' && <Avatar who={m.from} size="sm" />}
              <div className="bubble">{m.text}</div>
            </div>
          ))}
        </div>
        <div className="reply-bar"><div className="fine" style={{ textAlign: 'center' }}>Replies open during missions.</div></div>
      </>
    );
  }
  return (
    <>
      <Header title="Messages" onBack={onBack} />
      <div className="scroll" style={{ flex: 1 }}>
        {contacts.order.map((c) => {
          const msgs = threadFor(c, save.phone.threads);
          if (!msgs.length) return null;
          const last = msgs[msgs.length - 1];
          const n = save.phone.unread[c] ?? 0;
          const seedName = contacts.seed.find((s) => s.from === c)?.contactName;
          return (
            <button key={c} className="list-row" onClick={() => setOpen(c)}>
              <Avatar who={c} />
              <div className="main"><div className="t" style={{ color: characters[c]?.accent }}>{seedName && !save.phone.threads[c] ? seedName : characters[c]?.short}</div><div className="s">{last.text}</div></div>
              {n > 0 && <span className="badge" style={{ position: 'static' }}>{n}</span>}
            </button>
          );
        })}
      </div>
    </>
  );
}

function Notes({ onBack }: { onBack: () => void }) {
  const notes = useGame((s) => s.save.phone.notes);
  return (
    <>
      <Header title="Case notes" onBack={onBack} />
      <div className="scroll" style={{ flex: 1, padding: 16 }}>
        {notes.length === 0 && <div className="empty">No notes yet. Clues you find on missions land here.</div>}
        {notes.map((n) => <div key={n.id} className="log" style={{ marginBottom: 8, fontFamily: 'var(--ui)' }}>{n.id === 'ask_mayor' ? <b style={{ color: 'var(--gold)' }}>{n.text}</b> : n.text}</div>)}
      </div>
    </>
  );
}

function ClueApp({ app, onBack }: { app: 'snap' | 'podcasts' | 'radio'; onBack: () => void }) {
  const seen = useGame((s) => s.save.phone.seenClues);
  const [open, setOpen] = useState<Clue | null>(null);
  const found = ALL_CLUES.filter((c) => c.app === app && seen.includes(c.id)).filter((c, i, a) => a.findIndex((x) => x.id === c.id) === i);
  const title = { snap: 'Snap!', podcasts: 'Podcasts', radio: 'Police Radio' }[app];
  return (
    <>
      <Header title={title} onBack={onBack} />
      <div className="scroll" style={{ flex: 1, padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {app === 'radio' && contacts.radio.map((r) => (
          <div key={r.id}><div className="fine" style={{ marginBottom: 6 }}>{r.title}</div><AudioPlayer src={r.audio} variant="radio" /><div className="transcript">{r.transcript}</div></div>
        ))}
        {found.map((c) => <button key={c.id} className="clue opened" onClick={() => setOpen(c)}><span><span className="t">{c.title}</span><br /><span className="s">Open</span></span></button>)}
        {app !== 'radio' && found.length === 0 && <div className="empty">Nothing here yet.</div>}
      </div>
      {open && <ClueSheet clue={open} onClose={() => setOpen(null)} />}
    </>
  );
}
