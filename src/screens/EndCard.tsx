import { useEffect, useState } from 'react';
import { characters } from '../content';
import { GUYS, type Guy } from '../content/schema';
import { useGame } from '../state/store';
import { audio } from '../audio/audio';
import { Countdown } from '../components/Countdown';

/** Act One end card: the three faces, then a phone number for chapter updates. */
export function EndCard() {
  const save = useGame((s) => s.save);
  const { go, signupReminder } = useGame.getState();
  const top = (Object.entries(save.interest) as [Guy, number][]).sort((a, b) => b[1] - a[1])[0][0];
  const [pick, setPick] = useState<Guy | null>(null);
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);
  useEffect(() => { audio.play('tender'); }, []);
  const valid = phone.replace(/\D/g, '').length >= 10 && consent;
  return (
    <div className="summary">
      <div className="kicker">Act One complete</div>
      <h2>They're lying to you.<br />Go to him.</h2>
      <div style={{ display: 'flex', justifyContent: 'center' }}><Countdown value={save.countdown} /></div>
      <p className="teaser" style={{ margin: 0 }}>Who do you want to remember first in Act Two?</p>
      <div className="faces">
        {GUYS.map((g) => (
          <button key={g} className={`face ${(pick ?? top) === g ? 'on' : ''}`} style={{ color: characters[g].accent }} onClick={() => setPick(g)}>
            <img src={`${import.meta.env.BASE_URL}media/${characters[g].avatar}`} alt="" />
            {characters[g].short}
          </button>
        ))}
      </div>
      {save.reminder ? (
        <div className="card" style={{ textAlign: 'center' }}>You're on the list. We'll text you when Act Two opens.</div>
      ) : (
        <div className="card">
          <h4>Get a text when Act Two lands</h4>
          <input className="field" type="tel" inputMode="tel" autoComplete="tel" placeholder="(555) 555-0123" value={phone} onChange={(e) => setPhone(e.target.value)} aria-label="Phone number" style={{ userSelect: 'text' }} />
          <label className="fine" style={{ display: 'flex', gap: 8, marginTop: 10, alignItems: 'flex-start' }}>
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            Text me chapter updates. Msg &amp; data rates may apply. Reply STOP to opt out.
          </label>
          <button className="btn btn-primary btn-block" style={{ marginTop: 12 }} disabled={!valid} onClick={() => signupReminder(phone)}>Remind me</button>
        </div>
      )}
      <button className="btn btn-ghost btn-block" onClick={() => go('hub')}>Keep collecting memories</button>
    </div>
  );
}
