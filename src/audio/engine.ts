import type { BookConfig } from '../types/book';
import { asset } from '../lib/assets';
import { makeImpulse, SynthMusic, synthSfx } from './synth';

export type SfxName = 'pageTurn' | 'bookOpen' | 'bookClose' | 'magicReveal';

export interface AudioState {
  musicOn: boolean;
  volume: number; // 0..1
  started: boolean;
  /** true when real audio files are being used, false when synthesized fallbacks are */
  usingFiles: boolean;
}

const STORE_KEY = 'wings.audio.v1';
const MIN_GAP_MS: Record<SfxName, number> = { pageTurn: 140, bookOpen: 600, bookClose: 600, magicReveal: 1500 };
const SFX_LEVEL: Record<SfxName, number> = { pageTurn: 0.55, bookOpen: 0.8, bookClose: 0.8, magicReveal: 0.85 };

type Track = { kind: 'file'; src: string } | { kind: 'synth' };

async function probeAudio(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: 'HEAD', cache: 'no-cache' });
    if (!res.ok) return false;
    const type = (res.headers.get('content-type') || '').toLowerCase();
    // Dev servers answer unknown paths with index.html: that is not audio.
    return /audio|ogg|mpeg|mp3|wav|octet-stream/.test(type);
  } catch {
    return false;
  }
}

class AudioEngine {
  private paths!: BookConfig['audio'];
  private state: AudioState = { musicOn: true, volume: 0.55, started: false, usingFiles: false };
  private listeners = new Set<() => void>();

  private ctx?: AudioContext;
  private master?: GainNode;
  private musicGain?: GainNode;
  private sfxGain?: GainNode;
  private musicWet?: GainNode;
  private sfxWet?: GainNode;
  private synthMusic?: SynthMusic;

  private musicEl?: HTMLAudioElement;
  private defaultFileOk = false;
  private chapterSrc?: string;
  private chapterOk = new Map<string, boolean>();
  private current?: Track;
  private fadeToken = 0;

  private sfxBytes: Partial<Record<SfxName, ArrayBuffer>> = {};
  private sfxBuf: Partial<Record<SfxName, AudioBuffer>> = {};
  private lastPlayed: Partial<Record<SfxName, number>> = {};
  private prepared?: Promise<void>;

  constructor() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<AudioState>;
        if (typeof saved.musicOn === 'boolean') this.state.musicOn = saved.musicOn;
        if (typeof saved.volume === 'number') this.state.volume = Math.min(1, Math.max(0, saved.volume));
      }
    } catch {
      /* storage unavailable */
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (!this.state.started) return;
        if (document.hidden) {
          this.musicEl?.pause();
          void this.ctx?.suspend();
        } else {
          void this.ctx?.resume();
          if (this.state.musicOn && this.current?.kind === 'file') void this.musicEl?.play().catch(() => {});
        }
      });
    }
  }

  /* ---------- store ---------- */
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  getSnapshot = () => this.state;
  private set(patch: Partial<AudioState>) {
    this.state = { ...this.state, ...patch };
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ musicOn: this.state.musicOn, volume: this.state.volume }));
    } catch {
      /* ignore */
    }
    this.listeners.forEach((l) => l());
  }

  /* ---------- setup ---------- */
  configure(paths: BookConfig['audio']) {
    this.paths = paths;
  }

  /** Checks which audio files exist. Safe to call early; does not make sound. */
  prepare(): Promise<void> {
    if (this.prepared) return this.prepared;
    this.prepared = (async () => {
      const p = this.paths;
      const names: SfxName[] = ['pageTurn', 'bookOpen', 'bookClose', 'magicReveal'];
      const [musicOk, ...sfxOk] = await Promise.all([
        probeAudio(asset(p.music)),
        ...names.map((n) => probeAudio(asset(p[n]))),
      ]);
      this.defaultFileOk = musicOk;
      if (musicOk) {
        const el = new Audio(asset(p.music));
        el.loop = true;
        el.preload = 'auto';
        el.volume = 0;
        this.musicEl = el;
        el.addEventListener('error', () => {
          this.defaultFileOk = false;
          if (this.state.started && this.state.musicOn) this.applyTrack();
        });
      }
      await Promise.all(
        names.map(async (n, i) => {
          if (!sfxOk[i]) return;
          try {
            const res = await fetch(asset(p[n]));
            if (res.ok) this.sfxBytes[n] = await res.arrayBuffer();
          } catch {
            /* use synth */
          }
        }),
      );
      this.set({ usingFiles: musicOk });
    })();
    return this.prepared;
  }

  private ensureContext(): AudioContext | undefined {
    if (this.ctx) return this.ctx;
    const Ctor: typeof AudioContext | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return undefined;
    const ctx = new Ctor();
    this.ctx = ctx;

    this.master = ctx.createGain();
    this.master.gain.value = 0.9;
    this.master.connect(ctx.destination);

    this.musicGain = ctx.createGain();
    this.musicGain.gain.value = 0;
    this.musicGain.connect(this.master);
    this.sfxGain = ctx.createGain();
    this.sfxGain.gain.value = 1;
    this.sfxGain.connect(this.master);

    const impulse = makeImpulse(ctx, 3.2, 2.4);
    const mkReverb = (dest: AudioNode, level: number) => {
      const input = ctx.createGain();
      const conv = ctx.createConvolver();
      conv.buffer = impulse;
      const out = ctx.createGain();
      out.gain.value = level;
      input.connect(conv).connect(out).connect(dest);
      return input;
    };
    this.musicWet = mkReverb(this.musicGain, 0.55);
    this.sfxWet = mkReverb(this.sfxGain, 0.5);

    // decode any sound-effect files that were fetched
    (Object.keys(this.sfxBytes) as SfxName[]).forEach((n) => {
      const bytes = this.sfxBytes[n];
      if (!bytes) return;
      ctx.decodeAudioData(bytes.slice(0)).then(
        (buf) => {
          this.sfxBuf[n] = buf;
        },
        () => {
          /* undecodable: synth takes over */
        },
      );
    });
    return ctx;
  }

  /* ---------- music ---------- */
  private targetVolume() {
    return this.state.musicOn ? this.state.volume : 0;
  }

  private applyVolumeNow() {
    const v = this.targetVolume();
    if (this.musicEl && this.current?.kind === 'file') this.musicEl.volume = Math.min(1, v);
    if (this.musicGain && this.ctx && this.current?.kind === 'synth') {
      this.musicGain.gain.setTargetAtTime(v * 0.9, this.ctx.currentTime, 0.08);
    }
  }

  private chooseTrack(): Track {
    if (this.chapterSrc && this.chapterOk.get(this.chapterSrc)) return { kind: 'file', src: this.chapterSrc };
    if (this.defaultFileOk && this.musicEl) return { kind: 'file', src: asset(this.paths.music) };
    return { kind: 'synth' };
  }

  private same(a?: Track, b?: Track) {
    if (!a || !b || a.kind !== b.kind) return false;
    return a.kind === 'synth' || (a as { src: string }).src === (b as { src: string }).src;
  }

  private async fadeOutCurrent(ms: number) {
    const token = ++this.fadeToken;
    const cur = this.current;
    if (!cur) return;
    const start = performance.now();
    const from = cur.kind === 'file' ? (this.musicEl?.volume ?? 0) : (this.musicGain?.gain.value ?? 0);
    await new Promise<void>((resolve) => {
      const tick = () => {
        if (token !== this.fadeToken) return resolve();
        const k = Math.min(1, (performance.now() - start) / ms);
        const v = from * (1 - k);
        if (cur.kind === 'file' && this.musicEl) this.musicEl.volume = Math.max(0, Math.min(1, v));
        if (cur.kind === 'synth' && this.musicGain) this.musicGain.gain.value = v;
        if (k < 1) requestAnimationFrame(tick);
        else resolve();
      };
      tick();
    });
  }

  private async applyTrack() {
    if (!this.state.started) return;
    const ctx = this.ensureContext();
    const next = this.chooseTrack();
    if (this.same(this.current, next)) {
      this.applyVolumeNow();
      return;
    }
    if (this.current) {
      await this.fadeOutCurrent(900);
      if (this.current.kind === 'file') this.musicEl?.pause();
      if (this.current.kind === 'synth') this.synthMusic?.stop();
    }
    this.current = next;
    if (next.kind === 'file' && this.musicEl) {
      if (this.musicEl.src !== next.src) this.musicEl.src = next.src;
      this.musicEl.loop = true;
      this.musicEl.volume = 0;
      try {
        await this.musicEl.play();
        this.fadeIn();
      } catch {
        // file could not play: fall back to the synthesized music
        this.defaultFileOk = false;
        this.current = undefined;
        if (!this.same(next, { kind: 'synth' })) await this.applyTrack();
      }
    } else if (ctx && this.musicGain && this.musicWet) {
      if (!this.synthMusic) this.synthMusic = new SynthMusic(ctx, this.musicGain, this.musicWet);
      this.musicGain.gain.value = 0;
      this.synthMusic.start();
      this.fadeIn();
    }
  }

  private fadeIn() {
    const token = ++this.fadeToken;
    const start = performance.now();
    const ms = 2200;
    const tick = () => {
      if (token !== this.fadeToken) return;
      const k = Math.min(1, (performance.now() - start) / ms);
      const v = this.targetVolume() * k;
      if (this.current?.kind === 'file' && this.musicEl) this.musicEl.volume = Math.min(1, v);
      if (this.current?.kind === 'synth' && this.musicGain) this.musicGain.gain.value = v * 0.9;
      if (k < 1) requestAnimationFrame(tick);
    };
    tick();
  }

  /**
   * Must be called from a click/tap handler (browsers block audio otherwise).
   * Unlocks Web Audio and starts the background music.
   */
  start() {
    const ctx = this.ensureContext();
    void ctx?.resume();
    if (this.state.started) return;
    this.set({ started: true });
    // Kick the file element inside the user gesture so Safari allows it.
    if (this.musicEl && this.defaultFileOk && this.state.musicOn) {
      this.current = { kind: 'file', src: asset(this.paths.music) };
      this.musicEl.volume = 0;
      this.musicEl
        .play()
        .then(() => this.fadeIn())
        .catch(() => {
          this.defaultFileOk = false;
          this.current = undefined;
          void this.applyTrack();
        });
      return;
    }
    if (this.state.musicOn) {
      void (this.prepared ?? Promise.resolve()).then(() => this.applyTrack());
    }
  }

  setMusicOn(on: boolean) {
    this.set({ musicOn: on });
    if (!this.state.started) return;
    if (on) {
      void this.ctx?.resume();
      if (this.current?.kind === 'file') void this.musicEl?.play().catch(() => {});
      if (!this.current) void this.applyTrack();
      else if (this.current.kind === 'synth') this.synthMusic?.start();
      this.fadeIn();
    } else {
      void this.fadeOutCurrent(500).then(() => {
        if (this.state.musicOn) return;
        if (this.current?.kind === 'file') this.musicEl?.pause();
        if (this.current?.kind === 'synth') this.synthMusic?.stop();
      });
    }
  }

  setVolume(v: number) {
    this.set({ volume: Math.min(1, Math.max(0, v)) });
    this.fadeToken++; // cancel any running fade so the slider is immediate
    this.applyVolumeNow();
  }

  /** Optional per-chapter music. Pass undefined to return to the main theme. */
  async setChapterMusic(src?: string) {
    if (src === this.chapterSrc) return;
    this.chapterSrc = src;
    if (src && !this.chapterOk.has(src)) {
      this.chapterOk.set(src, await probeAudio(asset(src)));
    }
    if (this.state.started && this.state.musicOn) void this.applyTrack();
  }

  /* ---------- sound effects ---------- */
  play(name: SfxName) {
    if (!this.state.started || !this.ctx || !this.sfxGain || !this.sfxWet) return;
    const now = performance.now();
    if (now - (this.lastPlayed[name] ?? -1e9) < MIN_GAP_MS[name]) return;
    this.lastPlayed[name] = now;

    const ctx = this.ctx;
    void ctx.resume();
    const level = ctx.createGain();
    level.gain.value = SFX_LEVEL[name] * (0.35 + this.state.volume * 0.65);
    level.connect(this.sfxGain);
    const buf = this.sfxBuf[name];
    if (buf) {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(level);
      src.start();
      return;
    }
    synthSfx[name](ctx, { dry: level, wet: this.sfxWet });
  }
}

export const audioEngine = new AudioEngine();
