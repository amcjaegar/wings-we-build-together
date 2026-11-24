import { useEffect, useState } from 'react';
import type { Layout } from '../types/book';

const ASPECT = 1.4; // page height / width, like a trade hardback

function compute(): Layout {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const spread = vw >= 900 && vw / vh >= 1.15;

  // room left for the book itself (the Open button / ribbon label need space below it)
  const short = vh < 520;
  const availH = vh - (spread ? 150 : short ? 104 : 170);
  let pw: number;
  if (spread) {
    const availW = Math.min(vw - 190, 1500);
    pw = Math.min(availW / 2, availH / ASPECT, 560);
  } else {
    const availW = vw - 36;
    pw = Math.min(availW, availH / 1.34, 520);
  }
  pw = Math.max(200, Math.floor(pw));
  const ph = Math.floor(pw * (spread ? ASPECT : Math.min(1.5, Math.max(1.3, availH / pw))));
  const phClamped = Math.max(240, Math.min(ph, Math.floor(availH)));

  // Body type scales with the page but never shrinks below a comfortable size.
  const fs = Math.max(pw < 300 ? 13.5 : 14.5, Math.min(19, Math.round((pw / 30) * 10) / 10));
  return { mode: spread ? 'spread' : 'single', pw, ph: phClamped, fs };
}

/** Responsive book dimensions: two-page spread on wide screens, single page on phones. */
export function useLayout(): Layout {
  const [layout, setLayout] = useState<Layout>(compute);
  useEffect(() => {
    let t = 0;
    const onResize = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => {
        const next = compute();
        setLayout((cur) =>
          cur.mode === next.mode && cur.pw === next.pw && cur.ph === next.ph && cur.fs === next.fs ? cur : next,
        );
      }, 160);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      window.clearTimeout(t);
    };
  }, []);
  return layout;
}

export function useReducedMotion(): [boolean, () => void] {
  const [reduced, setReduced] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('wings.reducedMotion');
      if (saved !== null) return saved === '1';
    } catch {
      /* ignore */
    }
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });
  useEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', reduced);
  }, [reduced]);
  const toggle = () =>
    setReduced((r) => {
      try {
        localStorage.setItem('wings.reducedMotion', r ? '0' : '1');
      } catch {
        /* ignore */
      }
      return !r;
    });
  return [reduced, toggle];
}
