// Analytics adapter. Events go to the console and, if configured, are POSTed in batches to
// config.analytics.endpoint (and/or PostHog). Sending never blocks or breaks gameplay.
import { config } from '../content';
import type { AnalyticsEvent, CommonFields, EventFields, EventName } from './events';

export interface AnalyticsAdapter { send(batch: AnalyticsEvent[], useBeacon: boolean): void }

export const consoleAdapter: AnalyticsAdapter = {
  send(batch) { if (import.meta.env.DEV) for (const e of batch) console.debug('[analytics]', e.event, e); },
};

export function httpAdapter(endpoint: string): AnalyticsAdapter {
  return {
    send(batch, useBeacon) {
      try {
        const body = JSON.stringify({ events: batch });
        if (useBeacon && navigator.sendBeacon) { navigator.sendBeacon(endpoint, new Blob([body], { type: 'application/json' })); return; }
        void fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
      } catch { /* never let analytics break the game */ }
    },
  };
}

export function posthogAdapter(key: string, host: string): AnalyticsAdapter {
  return {
    send(batch, useBeacon) {
      const payload = JSON.stringify({
        api_key: key,
        batch: batch.map(({ event, player_id, ts, ...props }) => ({ event, distinct_id: player_id, timestamp: new Date(ts).toISOString(), properties: props })),
      });
      try {
        if (useBeacon && navigator.sendBeacon) navigator.sendBeacon(`${host}/batch/`, new Blob([payload], { type: 'application/json' }));
        else void fetch(`${host}/batch/`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(() => {});
      } catch { /* ignore */ }
    },
  };
}

type Ctx = () => Omit<CommonFields, 'ts'>;

class Analytics {
  private queue: AnalyticsEvent[] = [];
  private adapters: AnalyticsAdapter[] = [consoleAdapter];
  private ctx: Ctx | null = null;
  readonly log: AnalyticsEvent[] = []; // last events, for the debug panel and tests
  private listeners = new Set<() => void>();

  init(ctx: Ctx, adapters?: AnalyticsAdapter[]) {
    this.ctx = ctx;
    if (adapters) this.adapters = adapters;
    else {
      const { endpoint, posthogKey, posthogHost } = config.analytics;
      if (endpoint) this.adapters.push(httpAdapter(endpoint));
      if (posthogKey) this.adapters.push(posthogAdapter(posthogKey, posthogHost));
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') this.flush(true); });
      window.addEventListener('pagehide', () => this.flush(true));
    }
  }

  track<K extends EventName>(event: K, ...[fields]: EventFields[K] extends Record<string, never> ? [] : [EventFields[K]]) {
    try {
      if (!this.ctx) return;
      const e = { ...this.ctx(), ts: Date.now(), event, ...(fields ?? {}) } as AnalyticsEvent;
      this.queue.push(e);
      this.log.push(e);
      if (this.log.length > 300) this.log.shift();
      this.listeners.forEach((l) => l());
      if (this.queue.length >= config.analytics.batchSize) this.flush(false);
    } catch { /* ignore */ }
  }

  flush(useBeacon: boolean) {
    if (!this.queue.length) return;
    const batch = this.queue;
    this.queue = [];
    for (const a of this.adapters) { try { a.send(batch, useBeacon); } catch { /* ignore */ } }
  }

  subscribe(fn: () => void) { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; }
}

export const analytics = new Analytics();
export const track = analytics.track.bind(analytics);
