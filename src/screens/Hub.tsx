import { useEffect, useState } from 'react';
import { missions, characters, config } from '../content';
import { GUYS } from '../content/schema';
import { useGame } from '../state/store';
import { missionStatus, formatDuration } from '../economy/economy';
import { track } from '../analytics/analytics';
import { audio } from '../audio/audio';
import { Backdrop, Shot } from '../components/Shot';
import { TopBar } from '../components/TopBar';
import { Countdown } from '../components/Countdown';
import { Notification } from '../components/Notification';
import { Avatar } from '../components/Avatar';
import { IconShard, IconHouse, IconPhone, IconGlass, IconStore, IconLock, Coin, Gem } from '../components/Icons';

const shown = new Set<string>(); // timer_shown once per mission per session

export function HubScreen() {
  const save = useGame((s) => s.save);
  const { startMission, replayMission, go, skipTimer, openStore } = useGame.getState();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { audio.play('theme'); }, []);
  const unread = Object.values(save.phone.unread).reduce((a, b) => a + b, 0);
  const latestIdle = [...save.phone.idleDelivered].reverse()[0];
  const [banner, setBanner] = useState<string | null>(unread ? latestIdle ?? null : null);
  useEffect(() => { if (!banner) return; const t = setTimeout(() => setBanner(null), 6500); return () => clearTimeout(t); }, [banner]);
  const [brief, setBrief] = useState<string | null>(null);
  const open = (id: string, st: string) => {
    if (st === 'complete') { replayMission(id); return; }
    if (st === 'inProgress' || id === 'm1') { startMission(id); return; } // M1 opens on its own scene, no briefing
    track('mission_brief_view', { mission_id: id });
    setBrief(id);
  };
  const speakeasyIntro = save.unlocked.speakeasy && !save.intros.speakeasy;
  const closeIntro = (visit: boolean) => {
    const s = useGame.getState().save;
    useGame.setState({ save: { ...s, intros: { ...s.intros, speakeasy: true } } });
    if (visit) go('speakeasy');
  };
  const lastMsg = banner ? Object.entries(save.phone.threads).map(([k, v]) => ({ k, m: v[v.length - 1] })).find((x) => (save.phone.unread[x.k] ?? 0) > 0) : null;

  return (
    <div className="screen">
      <Backdrop code="HUB.1" />
      <TopBar />
      {lastMsg && <Notification from={lastMsg.m.from} text={lastMsg.m.text} onClick={() => { setBanner(null); useGame.setState({ screen: 'phone', phoneApp: 'messages' }); }} />}
      <div className="hub-body scroll">
        <div className="hub-head"><Countdown value={save.countdown} /></div>

        {save.actComplete && (
          <button className="banner-card" onClick={() => go('endcard')}>
            <div style={{ flex: 1 }}><b style={{ fontFamily: 'var(--display)', fontSize: 20 }}>Act One complete</b><div className="fine">Act Two is being written. Get a text when it lands.</div></div>
            <span style={{ color: 'var(--callum)' }}>→</span>
          </button>
        )}

        <h2 className="section-title">Missions</h2>
        {missions.map((m) => {
          const st = missionStatus(save, m.id, now);
          const unlockAt = save.missions[m.id]?.unlockAt ?? 0;
          if (st === 'timer' && !shown.has(m.id)) { shown.add(m.id); track('timer_shown', { mission_id: m.id }); }
          const clickable = st === 'available' || st === 'inProgress' || st === 'complete';
          return (
            <div key={m.id} className={`mission-card ${st === 'locked' || st === 'timer' ? 'locked' : ''}`} style={{ opacity: st === 'timer' ? 0.9 : undefined, cursor: clickable ? 'pointer' : 'default' }}
              role="button" tabIndex={0} aria-disabled={st === 'locked'} aria-label={`${m.title}. ${st === 'complete' ? 'Complete. Tap to replay' : st}`}
              onClick={() => clickable && open(m.id, st)}
              onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && clickable) open(m.id, st); }}>
              <div className="cover"><Shot code={m.cover} /></div>
              <div className="body">
                <div className="card-top">
                  <span className="kicker" style={{ color: characters[m.lead].accent }}>{characters[m.lead].name}</span>
                  {st === 'complete' && <span className="status done">Replay ↻</span>}
                  {st === 'inProgress' && <span className="status live">{save.run?.replay ? 'Replaying' : 'Resume'}</span>}
                  {st === 'available' && <span className="status live">New</span>}
                  {(st === 'locked' || st === 'timer') && <span className="status"><IconLock width={12} height={12} /></span>}
                </div>
                <h3>{m.title}</h3>
                <p className="goal">{m.goal}</p>
                {st === 'timer' ? (
                  <div className="timer-row" onClick={(e) => e.stopPropagation()}>
                    <span className="t">{formatDuration(unlockAt - now)}</span>
                    <button className="skip-btn" onClick={() => skipTimer(m.id)}>Skip · <Coin /> {config.timerSkipCredits}</button>
                  </div>
                ) : (
                  <div className="meta">
                    <span>~{m.lengthMinutes} min</span>
                    <span className="reward">
                      {m.rewards.credits > 0 && <span className="cur-credit"><Coin /> {m.rewards.credits}</span>}
                      {m.rewards.soul > 0 && <span className="cur-soul"><Gem /> {m.rewards.soul}</span>}
                      <span>+ 1 memory</span>
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        <div className="tiles">
          <button className="tile" onClick={() => go('wall')}><IconShard /><span>Memory Wall</span><span className="sub">{Object.keys(save.owned).length} / 36</span></button>
          <button className={`tile ${save.unlocked.safehouse ? '' : 'locked'}`} onClick={() => save.unlocked.safehouse ? go('safehouse') : useGame.getState().toast('Unlocks during Mission 3')}>
            {save.unlocked.safehouse ? <IconHouse /> : <IconLock />}<span>Safe House</span><span className="sub">{save.unlocked.safehouse ? 'Alphabet City' : 'Mission 3'}</span></button>
          <button className="tile" onClick={() => { useGame.setState({ screen: 'phone', phoneApp: null }); }}>
            <IconPhone /><span>Phone</span><span className="sub">Messages</span>{unread > 0 && <span className="badge">{unread}</span>}</button>
          <button className={`tile ${save.unlocked.speakeasy ? '' : 'locked'}`} onClick={() => save.unlocked.speakeasy ? go('speakeasy') : useGame.getState().toast('Unlocks after Mission 2')}>
            {save.unlocked.speakeasy ? <IconGlass /> : <IconLock />}<span>Speakeasy</span><span className="sub">{save.unlocked.speakeasy ? 'The Underworld' : 'Mission 2'}</span></button>
          <button className="tile" onClick={() => openStore('hub_tile')}><IconStore /><span>Store</span><span className="sub">Credits</span></button>
          <button className="tile" onClick={() => go('cinematic')}><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="var(--gold)" strokeWidth="1.8"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m10 9 5 3-5 3z" fill="var(--gold)" /></svg><span>Pilot</span><span className="sub">Rewatch</span></button>
        </div>

        <div className="meters">
          {GUYS.filter((g) => g === 'brett' || save.interest[g] > 0).map((g) => (
            <div key={g} className="meter">
              <img className="avatar sm" src={`${import.meta.env.BASE_URL}media/${characters[g].avatar}`} alt="" />
              <span style={{ color: characters[g].accent, fontWeight: 700 }}>{characters[g].short}</span>
              <div className="bar"><div style={{ width: `${Math.min(100, save.interest[g] * 4)}%`, background: characters[g].accent }} /></div>
              <span className="val">{save.interest[g]}</span>
            </div>
          ))}
        </div>
        <ResetPrototype />
      </div>
      {brief && <Briefing id={brief} onClose={() => setBrief(null)} onStart={() => { setBrief(null); startMission(brief); }} />}
      {speakeasyIntro && (
        <div className="modal" onClick={() => closeIntro(false)}>
          <div className="modal-card speak-intro" onClick={(e) => e.stopPropagation()}>
            <Shot code="SP.1" className="intro-art" />
            <div className="kicker" style={{ color: 'var(--naird)' }}>The Underworld is open to you</div>
            <h3>Remember more with Crude</h3>
            <p>Crude is a witch's elixir. One glass and you feel what the Mated feel. In Naird's speakeasy it also shakes a memory loose: a shard of Brett, Naird or Callum.</p>
            <p className="fine">Your first glass is on the house.</p>
            <button className="btn btn-primary btn-block" onClick={() => closeIntro(true)}>Check out The Speakeasy</button>
            <button className="btn btn-ghost btn-block" onClick={() => closeIntro(false)}>Later</button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Start the story over (keeps the player id so analytics stay honest). Two taps, so it can't happen by accident. */
function ResetPrototype() {
  const [armed, setArmed] = useState(false);
  const reset = useGame((s) => s.resetPrototype);
  useEffect(() => { if (!armed) return; const t = setTimeout(() => setArmed(false), 4000); return () => clearTimeout(t); }, [armed]);
  return (
    <button className={`reset-proto ${armed ? 'armed' : ''}`} onClick={() => (armed ? reset() : setArmed(true))}>
      {armed ? 'Tap again to erase all progress' : 'Reset prototype'}
    </button>
  );
}

/** Mission setup: who, where and why, before the first scene. */
function Briefing({ id, onClose, onStart }: { id: string; onClose: () => void; onStart: () => void }) {
  const m = missions.find((x) => x.id === id)!;
  const lead = characters[m.lead];
  return (
    <div className="briefing" role="dialog" aria-label={`${m.title} briefing`}>
      <div className="brief-art"><Shot code={m.cover} /><div className="brief-fade" /></div>
      <div className="brief-body scroll">
        <div className="kicker" style={{ color: lead.accent }}>{lead.name}</div>
        <h2>{m.title}</h2>
        <div className="where">{m.setup.where}</div>
        <div className="situation">{m.setup.situation.map((p, i) => <p key={i}>{p}</p>)}</div>
        <div className="brief-goal"><span>Your goal</span>{m.goal}</div>
        <div className="brief-who">
          {m.setup.who.map((w) => (
            <div key={w} className="who-chip"><Avatar who={w} /><span style={{ color: characters[w]?.accent }}>{characters[w]?.pov ?? characters[w]?.short}</span></div>
          ))}
        </div>
        <div className="brief-reward">
          Reward: {m.rewards.credits > 0 && <span className="cur-credit"><Coin /> {m.rewards.credits}</span>}
          {m.rewards.soul > 0 && <span className="cur-soul"><Gem /> {m.rewards.soul}</span>} + a memory of {lead.short} · ~{m.lengthMinutes} min
        </div>
      </div>
      <div className="brief-actions">
        <button className="btn btn-primary btn-block" onClick={onStart}>Begin</button>
        <button className="btn btn-ghost btn-block" onClick={onClose}>Not yet</button>
      </div>
    </div>
  );
}
