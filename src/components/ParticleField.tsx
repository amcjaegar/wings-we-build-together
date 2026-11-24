import { useEffect, useRef, type RefObject } from 'react';

interface Props {
  variant: 'ambient' | 'celebration';
  reduced: boolean;
  /** Sparkles are drawn around this element (the book). */
  focusRef?: RefObject<HTMLElement | null>;
  /** Change this number to fire a golden burst from the middle of the screen. */
  burstKey?: number;
}

type Kind = 'dust' | 'feather' | 'sparkle' | 'ember';
interface P {
  kind: Kind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  max: number;
  rot: number;
  vr: number;
  phase: number;
}

const FEATHER = new Path2D(
  'M38 5C24 8 14 18 11 40c5-3 9-7 12-12 4-1 8-4 10-8-2 1-5 1-7 0 3-2 6-6 8-14z',
);

function makeDustSprite(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,240,190,1)');
  grad.addColorStop(0.25, 'rgba(240,200,110,.75)');
  grad.addColorStop(1, 'rgba(220,170,70,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return c;
}

/** Floating golden dust, drifting feathers and twinkling sparkles. */
export function ParticleField({ variant, reduced, focusRef, burstKey = 0 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burstRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const sprite = makeDustSprite();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = performance.now();
    let nextSparkle = 0;
    const parts: P[] = [];
    const celebrating = variant === 'celebration';

    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    const spawnDust = (anywhere: boolean): P => ({
      kind: 'dust',
      x: rand(0, w),
      y: anywhere ? rand(0, h) : h + 10,
      vx: rand(-6, 6),
      vy: -rand(5, celebrating ? 38 : 20),
      size: rand(3, celebrating ? 12 : 9),
      alpha: rand(0.25, 0.85),
      life: 0,
      max: 1e9,
      rot: 0,
      vr: 0,
      phase: rand(0, Math.PI * 2),
    });
    const spawnFeather = (anywhere: boolean): P => ({
      kind: 'feather',
      x: rand(0, w),
      y: anywhere ? rand(-h * 0.1, h) : -30,
      vx: rand(-10, 10),
      vy: rand(14, 30),
      size: rand(0.38, 0.8),
      alpha: rand(0.28, 0.6),
      life: 0,
      max: 1e9,
      rot: rand(0, Math.PI * 2),
      vr: rand(-0.6, 0.6),
      phase: rand(0, Math.PI * 2),
    });
    const spawnSparkle = (): P => {
      const el = focusRef?.current;
      let x = rand(0, w);
      let y = rand(0, h);
      if (el) {
        const r = el.getBoundingClientRect();
        if (r.width > 20) {
          x = rand(r.left - r.width * 0.06, r.right + r.width * 0.06);
          y = rand(r.top - r.height * 0.06, r.bottom + r.height * 0.06);
        }
      }
      return {
        kind: 'sparkle',
        x,
        y,
        vx: 0,
        vy: -rand(2, 8),
        size: rand(5, 11),
        alpha: 1,
        life: 0,
        max: rand(1.1, 1.9),
        rot: 0,
        vr: 0,
        phase: 0,
      };
    };

    const seed = () => {
      parts.length = 0;
      const base = Math.round(Math.min(110, Math.max(26, (w * h) / 21000)));
      const dust = celebrating ? Math.round(base * 1.7) : base;
      for (let i = 0; i < dust; i++) parts.push(spawnDust(true));
      const feathers = celebrating ? 16 : w < 700 ? 3 : 6;
      for (let i = 0; i < feathers; i++) parts.push(spawnFeather(true));
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      if (reduced) draw(0);
    };

    burstRef.current = () => {
      const cx = w / 2;
      const cy = h * 0.5;
      for (let i = 0; i < 170; i++) {
        const a = rand(0, Math.PI * 2);
        const s = rand(60, 520);
        parts.push({
          kind: 'ember',
          x: cx + rand(-30, 30),
          y: cy + rand(-30, 30),
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 60,
          size: rand(3, 11),
          alpha: 1,
          life: 0,
          max: rand(1.6, 3.6),
          rot: 0,
          vr: 0,
          phase: 0,
        });
      }
      for (let i = 0; i < 12; i++) {
        const f = spawnFeather(false);
        f.x = cx + rand(-60, 60);
        f.y = cy + rand(-40, 40);
        f.vx = rand(-180, 180);
        f.vy = rand(-200, -40);
        f.max = rand(4, 7);
        parts.push(f);
      }
    };

    const drawSparkle = (p: P, a: number) => {
      const s = p.size * (0.5 + 0.5 * Math.sin((p.life / p.max) * Math.PI));
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.globalAlpha = a;
      ctx.drawImage(sprite, -s * 1.8, -s * 1.8, s * 3.6, s * 3.6);
      ctx.strokeStyle = 'rgba(255,244,205,.95)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-s * 1.5, 0);
      ctx.lineTo(s * 1.5, 0);
      ctx.moveTo(0, -s * 1.5);
      ctx.lineTo(0, s * 1.5);
      ctx.stroke();
      ctx.restore();
    };

    function draw(dt: number) {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        if (!reduced) {
          p.life += dt;
          p.phase += dt;
          p.x += (p.vx + Math.sin(p.phase * 0.9) * 8) * dt;
          p.y += p.vy * dt;
          p.rot += p.vr * dt;
          if (p.kind === 'ember') {
            p.vx *= 1 - 0.9 * dt;
            p.vy = p.vy * (1 - 0.9 * dt) + 40 * dt;
          }
        }
        if (p.kind === 'dust') {
          if (p.y < -12) Object.assign(p, spawnDust(false));
          const tw = 0.65 + 0.35 * Math.sin(p.phase * 1.6);
          ctx.globalAlpha = p.alpha * tw;
          ctx.drawImage(sprite, p.x - p.size, p.y - p.size, p.size * 2, p.size * 2);
        } else if (p.kind === 'feather') {
          if (p.y > h + 40 && p.max > 1e8) Object.assign(p, spawnFeather(false));
          if (p.life > p.max) {
            parts.splice(i, 1);
            continue;
          }
          const fade = p.max < 1e8 ? Math.max(0, 1 - p.life / p.max) : 1;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot + Math.sin(p.phase) * 0.5);
          ctx.scale(p.size, p.size);
          ctx.globalAlpha = p.alpha * fade;
          ctx.translate(-24, -24);
          ctx.fillStyle = 'rgba(232,190,100,.28)';
          ctx.strokeStyle = 'rgba(250,222,150,.95)';
          ctx.lineWidth = 1.4;
          ctx.fill(FEATHER);
          ctx.stroke(FEATHER);
          ctx.restore();
        } else if (p.kind === 'sparkle') {
          if (p.life > p.max) {
            parts.splice(i, 1);
            continue;
          }
          drawSparkle(p, 1);
        } else {
          if (p.life > p.max) {
            parts.splice(i, 1);
            continue;
          }
          const k = 1 - p.life / p.max;
          ctx.globalAlpha = k * 0.95;
          const s = p.size * (0.6 + k * 0.6);
          ctx.drawImage(sprite, p.x - s, p.y - s, s * 2, s * 2);
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!document.hidden) {
        nextSparkle -= dt;
        if (nextSparkle <= 0) {
          parts.push(spawnSparkle());
          nextSparkle = celebrating ? rand(0.08, 0.25) : rand(0.5, 1.5);
        }
        draw(dt);
      }
      raf = requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener('resize', resize);
    if (!reduced) raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      burstRef.current = null;
    };
  }, [variant, reduced, focusRef]);

  const firstBurst = useRef(burstKey);
  useEffect(() => {
    if (burstKey !== firstBurst.current) burstRef.current?.();
  }, [burstKey]);

  return <canvas ref={canvasRef} className={`particles ${variant}`} aria-hidden="true" />;
}
