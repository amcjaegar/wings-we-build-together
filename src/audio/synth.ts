/**
 * Fully synthesized fallbacks (Web Audio API).
 * If you have not added real audio files yet, the book still has soft,
 * romantic music and gentle sound effects. Real files always win when present.
 */

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

let noiseCache: AudioBuffer | null = null;
export function noiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseCache && noiseCache.sampleRate === ctx.sampleRate) return noiseCache;
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  noiseCache = buf;
  return buf;
}

export function makeImpulse(ctx: AudioContext, seconds = 3, decay = 2.6): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}

interface Bus {
  dry: AudioNode;
  wet: AudioNode;
}

function bell(ctx: AudioContext, bus: Bus, freq: number, t: number, gain: number, decay: number) {
  const partials: [number, number][] = [
    [1, 1],
    [2.003, 0.32],
    [3.01, 0.1],
  ];
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  g.connect(bus.dry);
  const send = ctx.createGain();
  send.gain.value = 0.7;
  g.connect(send).connect(bus.wet);
  for (const [mult, amp] of partials) {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = freq * mult;
    const pg = ctx.createGain();
    pg.gain.value = amp;
    o.connect(pg).connect(g);
    o.start(t);
    o.stop(t + decay + 0.1);
  }
}

function noiseBurst(
  ctx: AudioContext,
  dest: AudioNode,
  t: number,
  dur: number,
  gain: number,
  filter: { type: BiquadFilterType; from: number; to: number; q?: number },
) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx);
  const f = ctx.createBiquadFilter();
  f.type = filter.type;
  f.Q.value = filter.q ?? 0.8;
  f.frequency.setValueAtTime(filter.from, t);
  f.frequency.exponentialRampToValueAtTime(filter.to, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + dur * 0.25);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(dest);
  src.start(t, Math.random() * 1.5, dur + 0.05);
}

function thud(ctx: AudioContext, dest: AudioNode, t: number, gain: number, f0: number, f1: number, dur: number) {
  const o = ctx.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(dest);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const synthSfx = {
  pageTurn(ctx: AudioContext, bus: Bus) {
    const t = ctx.currentTime;
    noiseBurst(ctx, bus.dry, t, 0.42, 0.34, { type: 'bandpass', from: 2400, to: 700, q: 0.7 });
    noiseBurst(ctx, bus.dry, t + 0.28, 0.12, 0.14, { type: 'highpass', from: 3500, to: 2500, q: 0.5 });
  },

  bookOpen(ctx: AudioContext, bus: Bus) {
    const t = ctx.currentTime;
    thud(ctx, bus.dry, t, 0.5, 120, 52, 0.32);
    noiseBurst(ctx, bus.dry, t + 0.05, 0.95, 0.13, { type: 'bandpass', from: 280, to: 560, q: 5 });
    noiseBurst(ctx, bus.dry, t + 0.9, 0.5, 0.2, { type: 'bandpass', from: 1800, to: 600, q: 0.8 });
    [74, 81, 86, 93].forEach((n, i) => bell(ctx, bus, midi(n), t + 0.5 + i * 0.16, 0.07, 2.4));
  },

  bookClose(ctx: AudioContext, bus: Bus) {
    const t = ctx.currentTime;
    noiseBurst(ctx, bus.dry, t, 0.7, 0.2, { type: 'bandpass', from: 900, to: 300, q: 1.2 });
    thud(ctx, bus.dry, t + 0.62, 0.75, 95, 38, 0.45);
    noiseBurst(ctx, bus.dry, t + 0.62, 0.18, 0.35, { type: 'lowpass', from: 900, to: 200, q: 0.5 });
    [62, 57].forEach((n, i) => bell(ctx, bus, midi(n), t + 0.75 + i * 0.22, 0.06, 3));
  },

  magicReveal(ctx: AudioContext, bus: Bus) {
    const t = ctx.currentTime;
    noiseBurst(ctx, bus.dry, t, 2.6, 0.12, { type: 'highpass', from: 1200, to: 7000, q: 0.6 });
    [74, 78, 81, 86, 90, 93, 98].forEach((n, i) => bell(ctx, bus, midi(n), t + 0.12 + i * 0.14, 0.085, 3.4));
    // a warm D-major bloom underneath
    [50, 57, 62, 66, 69].forEach((n) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = midi(n);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t + 0.8);
      g.gain.linearRampToValueAtTime(0.045, t + 2.2);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 6.5);
      o.connect(g);
      g.connect(bus.dry);
      g.connect(bus.wet);
      o.start(t + 0.8);
      o.stop(t + 6.6);
    });
  },
};

/* ------------------------------------------------------------------ */
/*  Generative piano-and-pad lullaby                                    */
/* ------------------------------------------------------------------ */

const STEP = 0.5; // seconds per eighth note (~60 bpm)
const CHORDS = [
  { bass: 38, arp: [50, 54, 57, 62], pad: [50, 57, 66] }, // D
  { bass: 33, arp: [52, 57, 61, 64], pad: [49, 57, 64] }, // A
  { bass: 35, arp: [54, 59, 62, 66], pad: [47, 54, 62] }, // Bm
  { bass: 30, arp: [49, 54, 57, 61], pad: [49, 54, 61] }, // F#m
  { bass: 31, arp: [50, 55, 59, 62], pad: [50, 55, 62] }, // G
  { bass: 38, arp: [50, 54, 57, 62], pad: [50, 57, 66] }, // D
  { bass: 31, arp: [50, 55, 59, 62], pad: [47, 55, 62] }, // G
  { bass: 33, arp: [52, 57, 61, 64], pad: [49, 57, 64] }, // A
];
const ARP_PATTERN = [0, 1, 2, 3, 2, 1, 2, 1];
const D_MAJOR = [62, 64, 66, 67, 69, 71, 73, 74, 76, 78, 79, 81, 83, 85];

export class SynthMusic {
  private timer: number | undefined;
  private nextTime = 0;
  private step = 0;
  private seed = 7;
  private bus: Bus;
  private lowpass: BiquadFilterNode;

  constructor(private ctx: AudioContext, out: AudioNode, wet: AudioNode) {
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 2600;
    f.connect(out);
    this.lowpass = f;
    this.bus = { dry: f, wet };
  }

  private rand() {
    this.seed = (this.seed * 1664525 + 1013904223) % 4294967296;
    return this.seed / 4294967296;
  }

  start() {
    if (this.timer !== undefined) return;
    this.nextTime = this.ctx.currentTime + 0.15;
    this.timer = window.setInterval(() => this.schedule(), 250);
    this.schedule();
  }

  stop() {
    if (this.timer !== undefined) window.clearInterval(this.timer);
    this.timer = undefined;
  }

  private schedule() {
    while (this.nextTime < this.ctx.currentTime + 1.4) {
      this.playStep(this.step, this.nextTime);
      this.nextTime += STEP;
      this.step++;
    }
  }

  private pianoNote(m: number, t: number, gain: number, decay: number) {
    const ctx = this.ctx;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    g.connect(this.bus.dry);
    const send = ctx.createGain();
    send.gain.value = 0.55;
    g.connect(send).connect(this.bus.wet);
    const a = ctx.createOscillator();
    a.type = 'triangle';
    a.frequency.value = midi(m);
    const b = ctx.createOscillator();
    b.type = 'sine';
    b.frequency.value = midi(m) * 2;
    const bg = ctx.createGain();
    bg.gain.value = 0.22;
    a.connect(g);
    b.connect(bg).connect(g);
    a.start(t);
    b.start(t);
    a.stop(t + decay + 0.1);
    b.stop(t + decay + 0.1);
  }

  private padNote(m: number, t: number, dur: number) {
    const ctx = this.ctx;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.028, t + 1.4);
    g.gain.setValueAtTime(0.028, t + dur - 0.2);
    g.gain.linearRampToValueAtTime(0.0001, t + dur + 1.6);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 520;
    f.connect(g);
    g.connect(this.bus.dry);
    const send = ctx.createGain();
    send.gain.value = 0.8;
    g.connect(send).connect(this.bus.wet);
    for (const detune of [-7, 7]) {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = midi(m);
      o.detune.value = detune;
      o.connect(f);
      o.start(t);
      o.stop(t + dur + 1.7);
    }
  }

  private playStep(step: number, t: number) {
    const bar = Math.floor(step / 8);
    const inBar = step % 8;
    const chord = CHORDS[bar % CHORDS.length];

    if (inBar === 0) {
      this.pianoNote(chord.bass, t, 0.16, 4);
      chord.pad.forEach((n) => this.padNote(n, t, 8 * STEP));
    }

    const idx = ARP_PATTERN[inBar];
    this.pianoNote(chord.arp[idx], t, 0.07 + (inBar % 2 === 0 ? 0.015 : 0), 2.4);

    // a sparse, singing melody on top
    if ((inBar === 0 || inBar === 4 || inBar === 6) && this.rand() > 0.28) {
      const tones = D_MAJOR.filter((n) => chord.arp.some((a) => (n - a) % 12 === 0));
      const pool = this.rand() > 0.35 ? tones : D_MAJOR;
      const m = pool[Math.floor(this.rand() * pool.length)];
      this.pianoNote(m, t + 0.02, 0.085, 3.2);
    }
  }
}
