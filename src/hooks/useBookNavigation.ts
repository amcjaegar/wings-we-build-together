import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Layout } from '../types/book';

export type BookPhase = 'cover' | 'opening' | 'reading' | 'closing' | 'closed';
export type NavEvent = 'open' | 'turn' | 'close' | 'closed';

export const COVER_MS = 1700;
export const PAGE_MS = 1000;

/**
 * Book model
 * ----------
 * The book is a stack of "leaves". `f` is how many leaves have been flipped.
 *
 *  spread (desktop): leaf 0 = front cover, leaves 1..m = pages (front = P[2j-2], back = P[2j-1]),
 *                    leaf m+1 = back cover.   Visible: left = back of leaf f-1, right = front of leaf f.
 *  single (mobile):  one item per leaf: cover, P0 … P(n-1), back cover. Visible: item f.
 */
export function bookGeometry(mode: Layout['mode'], pageCount: number) {
  const n = pageCount;
  if (mode === 'spread') {
    const m = Math.ceil(n / 2);
    return {
      leafCount: m + 2,
      fLast: n % 2 === 0 ? m + 1 : m, // last readable state
      closedF: m + 2, // back cover flipped over -> book closed
      m,
    };
  }
  return { leafCount: n + 2, fLast: n, closedF: n + 1, m: n };
}

interface Options {
  mode: Layout['mode'];
  pageCount: number;
  reduced: boolean;
  onEvent: (e: NavEvent) => void;
}

export function useBookNavigation({ mode, pageCount, reduced, onEvent }: Options) {
  const geo = useMemo(() => bookGeometry(mode, pageCount), [mode, pageCount]);
  const [f, setF] = useState(0);
  const [phase, setPhase] = useState<BookPhase>('cover');

  const fRef = useRef(0);
  const phaseRef = useRef<BookPhase>('cover');
  const geoRef = useRef(geo);
  const timers = useRef<number[]>([]);
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;
  geoRef.current = geo;

  const coverMs = reduced ? 350 : COVER_MS;
  const pageMs = reduced ? 300 : PAGE_MS;

  const setBoth = (nf: number, np?: BookPhase) => {
    fRef.current = nf;
    setF(nf);
    if (np) {
      phaseRef.current = np;
      setPhase(np);
    }
  };

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
  };

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  // If the layout changes while reading (rotate / resize), keep the reader on a valid state.
  useEffect(() => {
    const g = geo;
    if (phaseRef.current === 'reading') {
      const clamped = Math.min(Math.max(fRef.current, 1), g.fLast);
      if (clamped !== fRef.current) setBoth(clamped);
    }
  }, [geo]);

  const open = useCallback(() => {
    if (phaseRef.current !== 'cover') return;
    onEventRef.current('open');
    setBoth(1, 'opening');
    later(() => setBoth(fRef.current, 'reading'), coverMs);
  }, [coverMs]);

  const next = useCallback(() => {
    if (phaseRef.current !== 'reading') return;
    if (fRef.current >= geoRef.current.fLast) return;
    onEventRef.current('turn');
    setBoth(fRef.current + 1);
  }, []);

  const prev = useCallback(() => {
    if (phaseRef.current !== 'reading') return;
    if (fRef.current <= 1) return;
    onEventRef.current('turn');
    setBoth(fRef.current - 1);
  }, []);

  /** Closing the book: flips whatever is left, including the back cover. */
  const close = useCallback(() => {
    if (phaseRef.current !== 'reading') return;
    if (fRef.current < geoRef.current.fLast) return; // only from the very last page
    onEventRef.current('close');
    setBoth(fRef.current, 'closing');

    const step = () => {
      const g = geoRef.current;
      const nf = fRef.current + 1;
      setBoth(nf);
      if (nf < g.closedF) {
        later(step, pageMs * 0.45);
      } else {
        later(() => {
          setBoth(fRef.current, 'closed');
          onEventRef.current('closed');
        }, coverMs + 150);
      }
    };
    later(step, 120);
  }, [coverMs, pageMs]);

  const reset = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setBoth(0, 'cover');
  }, []);

  return {
    f,
    phase,
    ...geo,
    open,
    next,
    prev,
    close,
    reset,
    canPrev: phase === 'reading' && f > 1,
    atLast: phase === 'reading' && f >= geo.fLast,
    coverMs,
    pageMs,
  };
}
