// Background music + stingers. Music is quiet by design, crossfades between beds,
// fades out completely while a video plays and dips under voice clips.
const BASE = import.meta.env.BASE_URL;
const MUSIC_VOL = 0.32;
const BEDS = ['theme', 'tension', 'investigation', 'underworld', 'tender'];

type Duck = 'video' | 'voice';

class AudioManager {
  private beds = new Map<string, HTMLAudioElement>();
  private current: string | null = null;
  private ducks = new Set<Duck>();
  private ctx: AudioContext | null = null;
  private fades = new Map<HTMLAudioElement, number>();
  muted = false;
  private unlocked = false;

  /** Call from a user gesture (the title screen tap) so browsers allow sound. */
  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    try { this.ctx = new AudioContext(); } catch { /* no WebAudio */ }
    // iOS only lets a media element start inside a tap. Prime every bed now, so later scene changes
    // (which happen after timers or a video ending, not taps) can still start their music.
    for (const id of BEDS) {
      if (id === this.current) continue;
      const el = this.bed(id);
      el.muted = true;
      el.play().then(() => { if (id !== this.current) el.pause(); el.muted = false; }).catch(() => { el.muted = false; });
    }
    if (this.current) this.play(this.current, true);
    // Safety net: if a bed was still blocked, the next tap anywhere starts it.
    const resume = () => {
      const el = this.current ? this.beds.get(this.current) : null;
      if (el && el.paused) { el.play().catch(() => {}); this.fadeTo(el, this.target(), 1200); }
      this.ctx?.resume().catch(() => {});
    };
    window.addEventListener('pointerdown', resume, { passive: true });
    window.addEventListener('touchend', resume, { passive: true });
  }

  setMuted(m: boolean) {
    this.muted = m;
    for (const [id, el] of this.beds) this.fadeTo(el, id === this.current ? this.target() : 0, 300);
  }

  private target() {
    if (this.muted) return 0;
    if (this.ducks.has('video')) return 0;
    if (this.ducks.has('voice')) return MUSIC_VOL * 0.25;
    return MUSIC_VOL;
  }

  private bed(id: string) {
    let el = this.beds.get(id);
    if (!el) {
      el = new Audio(`${BASE}audio/music-${id}.mp3`);
      el.loop = true;
      el.preload = 'auto';
      el.volume = 0;
      this.beds.set(id, el);
    }
    return el;
  }

  private fadeTo(el: HTMLAudioElement, vol: number, ms: number) {
    const prev = this.fades.get(el);
    if (prev) cancelAnimationFrame(prev);
    const from = el.volume;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / ms);
      el.volume = Math.max(0, Math.min(1, from + (vol - from) * k));
      if (k < 1) this.fades.set(el, requestAnimationFrame(tick));
      else { this.fades.delete(el); if (vol === 0 && el !== this.beds.get(this.current ?? '')) el.pause(); }
    };
    this.fades.set(el, requestAnimationFrame(tick));
  }

  /** Switch the music bed (crossfade). */
  play(id: string, force = false) {
    if (id === this.current && !force) return;
    const old = this.current ? this.beds.get(this.current) : null;
    this.current = id;
    if (!this.unlocked) {
      // Try anyway: some browsers (installed PWAs, sites with media engagement) allow it.
      const el = this.bed(id);
      el.play().then(() => { if (this.current === id) this.fadeTo(el, this.target(), 2500); else el.pause(); }).catch(() => {});
      return;
    }
    if (old && old !== this.beds.get(id)) this.fadeTo(old, 0, 1500);
    const el = this.bed(id);
    if (el.paused) el.play().catch(() => {});
    this.fadeTo(el, this.target(), 2000);
  }

  duck(reason: Duck, on: boolean) {
    if (on) this.ducks.add(reason); else this.ducks.delete(reason);
    const el = this.current ? this.beds.get(this.current) : null;
    if (el) this.fadeTo(el, this.target(), on ? 600 : 1500);
  }

  // ---- Synthesized stingers (no files to load) ----
  private tone(freq: number, dur: number, type: OscillatorType, gain: number, when = 0, slideTo?: number) {
    const c = this.ctx;
    if (!c || this.muted) return;
    const t = c.currentTime + when;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  private noise(dur: number, gain: number, when = 0) {
    const c = this.ctx;
    if (!c || this.muted) return;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (i / d.length);
    const src = c.createBufferSource();
    const g = c.createGain();
    const f = c.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = 900;
    src.buffer = buf;
    g.gain.value = gain;
    src.connect(f).connect(g).connect(c.destination);
    src.start(c.currentTime + when);
  }

  surge() { this.noise(1.2, 0.25); this.tone(55, 1.8, 'sine', 0.5, 1.1, 40); this.tone(880, 1.2, 'triangle', 0.06, 1.15, 1320); }
  tap() { this.tone(1200, 0.08, 'sine', 0.03); }
  flip() { this.tone(520, 0.25, 'triangle', 0.08, 0, 780); }
  rare() { [784, 988, 1175].forEach((f, i) => this.tone(f, 0.9, 'sine', 0.08, i * 0.09)); }
  superRare() { this.noise(0.6, 0.18); [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 1.6, 'triangle', 0.09, 0.2 + i * 0.11)); this.tone(65, 2.2, 'sine', 0.4, 0.2); }
}

export const audio = new AudioManager();
