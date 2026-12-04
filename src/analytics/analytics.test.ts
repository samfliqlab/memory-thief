import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { EVENT_NAMES } from './events';
import { analytics } from './analytics';

function srcFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((f: string) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return srcFiles(p);
    return /\.tsx?$/.test(f) && !f.includes('.test.') ? [p] : [];
  });
}

describe('analytics', () => {
  const code = srcFiles('src').map((f) => readFileSync(f, 'utf8')).join('\n');
  it('every event in the spec is fired somewhere in the game', () => {
    const missing = EVENT_NAMES.filter((e) => !code.includes(`track('${e}'`));
    expect(missing).toEqual([]);
  });
  it('adds the common fields to every event and batches', () => {
    const sent: unknown[][] = [];
    analytics.init(() => ({ player_id: 'p1', session_id: 's1', utm_source: 'meta', utm_campaign: 'c', ad_variant: 'v2', build_version: '0.1.0', phase: 2 }), [{ send: (b) => sent.push(b) }]);
    analytics.track('mission_start', { mission_id: 'm1' });
    expect(analytics.log.at(-1)).toMatchObject({ event: 'mission_start', mission_id: 'm1', player_id: 'p1', session_id: 's1', utm_source: 'meta', utm_campaign: 'c', ad_variant: 'v2', build_version: '0.1.0' });
    expect(typeof analytics.log.at(-1)!.ts).toBe('number');
    for (let i = 0; i < 9; i++) analytics.track('timer_shown', { mission_id: 'm2' });
    expect(sent.length).toBe(1);
    expect(sent[0].length).toBe(10);
  });
});
