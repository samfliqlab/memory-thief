import { useEffect, useReducer, useState } from 'react';
import { useGame } from '../state/store';
import { analytics } from '../analytics/analytics';

export const DEBUG = typeof location !== 'undefined' && new URLSearchParams(location.search).get('debug') === '1';

export function DebugPanel() {
  const [open, setOpen] = useState(false);
  const [, force] = useReducer((x: number) => x + 1, 0);
  const save = useGame((s) => s.save);
  const d = useGame((s) => s.debug);
  useEffect(() => analytics.subscribe(force), []);
  if (!DEBUG) return null;
  if (!open) return <button className="debug-fab" onClick={() => setOpen(true)}>DEBUG</button>;
  return (
    <div className="debug">
      <div className="row" style={{ justifyContent: 'space-between' }}><b>Debug</b><button onClick={() => setOpen(false)}>Close</button></div>
      <h3>Wallet</h3>
      <div className="row">
        <button onClick={() => d.addSoul(20)}>+20 soul</button><button onClick={() => d.addSoul(200)}>+200 soul</button>
        <button onClick={() => d.addCredits(1000)}>+1,000 credits</button><button onClick={() => d.addCredits(10000)}>+10,000 credits</button>
      </div>
      <h3>Progress</h3>
      <div className="row">
        <button onClick={d.skipTimers}>Skip timers</button>
        <button onClick={() => d.jump('m1')}>Jump to M1</button><button onClick={() => d.jump('m2')}>Jump to M2</button><button onClick={() => d.jump('m3')}>Jump to M3</button>
        <button onClick={d.toggleTest}>testMode: {save.settings.testMode ? 'ON (pity 15/20)' : 'off'}</button>
        <button onClick={() => { if (confirm('Reset save?')) d.reset(); }} style={{ color: '#ff6b6b' }}>Reset save</button>
      </div>
      <h3>State</h3>
      <pre>{JSON.stringify({ wallet: save.wallet, pity: save.pity, interest: save.interest, flags: save.flags, run: save.run && { id: save.run.scriptId, scene: save.run.sceneIdx, pc: save.run.pc }, owned: Object.keys(save.owned).length }, null, 1)}</pre>
      <h3>Events ({analytics.log.length})</h3>
      {[...analytics.log].reverse().slice(0, 80).map((e, i) => {
        const { event, player_id, session_id, ts, utm_source, utm_campaign, ad_variant, build_version, phase, ...rest } = e;
        void player_id; void session_id; void utm_source; void utm_campaign; void ad_variant; void build_version; void phase;
        return <pre key={i}><b>{event}</b> {new Date(ts).toLocaleTimeString()} {JSON.stringify(rest)}</pre>;
      })}
    </div>
  );
}
