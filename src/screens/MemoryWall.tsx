import { useState } from 'react';
import { shards, config, characters } from '../content';
import { GUYS, type Guy } from '../content/schema';
import { useGame } from '../state/store';
import { pityParams, superRareChance } from '../gacha/gacha';
import { TopBar } from '../components/TopBar';
import { PerkBadge, ShardImage, ShardViewer, TIER_LABEL } from '../components/Shards';
import { Gem } from '../components/Icons';

export function MemoryWall() {
  const save = useGame((s) => s.save);
  const { go, pull, openStore } = useGame.getState();
  const [tab, setTab] = useState<Guy | 'all'>('all');
  const [rates, setRates] = useState(false);
  const [view, setView] = useState<string | null>(null);
  const list = shards.filter((s) => tab === 'all' || s.guy === tab).sort((a, b) => (GUYS.indexOf(a.guy) - GUYS.indexOf(b.guy)) || (['superRare', 'rare', 'common'].indexOf(a.tier) - ['superRare', 'rare', 'common'].indexOf(b.tier)));
  const count = (g: Guy) => shards.filter((s) => s.guy === g && save.owned[s.id]).length;
  return (
    <div className="screen">
      <TopBar onBack={() => go('hub')} title="Memory Wall" />
      <div className="tabs">
        <button className={`tab ${tab === 'all' ? 'on' : ''}`} onClick={() => setTab('all')}>All</button>
        {GUYS.map((g) => <button key={g} className={`tab ${tab === g ? 'on' : ''}`} style={{ color: characters[g].accent }} onClick={() => setTab(g)}>{characters[g].short}</button>)}
      </div>
      <div className="wall-head">
        <span className="count">{tab === 'all' ? GUYS.map((g) => `${characters[g].short} ${count(g)}/12`).join(' · ') : `${count(tab)} / 12 memories`}</span>
      </div>
      <div className="wall-grid scroll" style={{ flex: 1, alignContent: 'start' }}>
        {list.map((s) => {
          const o = save.owned[s.id];
          return (
            <button key={s.id} className={`slot ${s.tier} ${o ? '' : 'locked'}`} onClick={() => o && setView(s.id)} aria-label={o ? s.title : `Locked ${TIER_LABEL[s.tier]} memory`}>
              <ShardImage shard={s} />
              {!o && <span className="silhouette">?</span>}
              <span className={`tag tier-${s.tier}`}>{TIER_LABEL[s.tier]}</span>
              {o && o.level > 1 && <span className="lv">Lv{o.level}</span>}
              {o && <PerkBadge shard={s} small />}
            </button>
          );
        })}
      </div>
      <div className="wall-foot">
        <button className="btn btn-primary" onClick={() => pull(1)}>Pull ×1 <small><Gem color="#1b1408" /> {config.pullCostSoul}</small></button>
        <button className="btn btn-primary" onClick={() => pull(10)}>Pull ×10 <small><Gem color="#1b1408" /> {config.tenPullCostSoul}</small></button>
        <button className="btn btn-ghost" onClick={() => setRates(true)}>Rates</button>
        <button className="btn btn-ghost" onClick={() => openStore('wall_get_more_soul')}>Get more soul</button>
        <div className="pity">At least 1 Rare every 10 pulls · Super Rare guaranteed by pull {pityParams(config, save.settings.testMode).hardPity} · {save.pity.sinceSuperRare} pulls since your last Super Rare</div>
      </div>
      {rates && <RatesSheet onClose={() => setRates(false)} />}
      {view && <ShardViewer id={view} onClose={() => setView(null)} />}
    </div>
  );
}

function RatesSheet({ onClose }: { onClose: () => void }) {
  const testMode = useGame((s) => s.save.settings.testMode);
  const { softPityStart, hardPity } = pityParams(config, testMode);
  const pct = (n: number) => `${(n * 100).toFixed(n < 0.1 ? 0 : 0)}%`;
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="grab" />
        <h2>Pull rates</h2>
        <p className="sub">Every pull draws one memory shard from all three soulmates. Rates are the same for every shard in a tier.</p>
        <table className="rates-table">
          <thead><tr><th>Tier</th><th>What it is</th><th>Chance</th></tr></thead>
          <tbody>
            <tr><td className="tier-superRare"><b>Super Rare</b></td><td>Cinematic video memory. ×2 soul or credits on his missions</td><td>{pct(config.rates.superRare)}</td></tr>
            <tr><td className="tier-rare"><b>Rare</b></td><td>Photo or voice memory. +5% to +50% soul or credits on his missions</td><td>{pct(config.rates.rare)}</td></tr>
            <tr><td><b>Common</b></td><td>Scene and memory text. Half pay 1 to 10 credits, once, when first found</td><td>{pct(config.rates.common)}</td></tr>
          </tbody>
        </table>
        <ul className="fine">
          <li>Each Super Rare is one specific shard per soulmate (1 of 3). Each Rare is 1 of 9. Each Common is 1 of 24.</li>
          <li>Rare guarantee: if {config.rareGuaranteeEvery - 1} pulls in a row give no Rare or better, the next pull is at least Rare. Every 10-pull includes at least one Rare.</li>
          <li>Super Rare pity: from pull {softPityStart + 1} after your last Super Rare, the Super Rare chance rises by {Math.round(config.softPityStep * 100)} points each pull (pull {softPityStart + 1}: {pct(superRareChance(softPityStart + 1, config, testMode))}). Pull {hardPity} is guaranteed.</li>
          <li>Your pity counter carries over between sessions and is shared across all pulls.</li>
          <li>Perks only pay on missions led by that shard's soulmate. Per currency, his strongest multiplier counts. Common credits are a one-time bonus.</li>
          <li>Duplicates deepen the memory: the shard levels up (max Lv {config.maxShardLevel}).</li>
          <li>Free mission memories always show that mission's soulmate and don't affect pity.</li>
        </ul>
        <button className="btn btn-ghost btn-block" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
