import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';
import type { Layout, RenderedPage } from '../types/book';
import { bookConfig } from '../data/config';
import { useBookNavigation, type NavEvent } from '../hooks/useBookNavigation';
import type { useAudio } from '../hooks/useAudio';
import { BlankPage, BookPage } from './BookPage';
import { CoverBack, CoverFront, Endpaper } from './BookCover';
import { PageControls } from './PageControls';
import { Bookmark } from './Bookmark';
import { Ornament } from './Ornament';

interface Props {
  pages: RenderedPage[];
  layout: Layout;
  reduced: boolean;
  audio: ReturnType<typeof useAudio>;
  /** Increment to put the book back on its cover (used by "Open the book again"). */
  resetKey: number;
  frameRef: RefObject<HTMLDivElement | null>;
  /** Called once the book has fully closed. */
  onClosed: () => void;
}

interface LeafDef {
  front: ReactNode;
  back?: ReactNode;
  board: boolean;
}

const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);

export function BookViewer({ pages, layout, reduced, audio, resetKey, frameRef, onClosed }: Props) {
  const { mode, pw, ph } = layout;
  const n = pages.length;

  const audioRef = useRef(audio);
  audioRef.current = audio;
  const onClosedRef = useRef(onClosed);
  onClosedRef.current = onClosed;

  const nav = useBookNavigation({
    mode,
    pageCount: n,
    reduced,
    onEvent: (e: NavEvent) => {
      const a = audioRef.current;
      if (e === 'open') {
        a.start(); // inside the click: browsers only allow sound after a gesture
        a.play('bookOpen');
      } else if (e === 'turn') a.play('pageTurn');
      else if (e === 'close') a.play('bookClose');
      else if (e === 'closed') onClosedRef.current();
    },
  });
  const { f, phase, leafCount: N, closedF, m, coverMs, pageMs } = nav;

  /* ---------- which leaves are mid-turn (they ride above everything else) ---------- */
  const [turning, setTurning] = useState<Record<number, 'fwd' | 'bwd'>>({});
  const prevF = useRef(0);
  const [snap, setSnap] = useState(false);
  const snapRef = useRef(false);

  const durOf = useCallback((i: number) => (i === 0 || i === N - 1 ? coverMs : pageMs), [N, coverMs, pageMs]);

  useLayoutEffect(() => {
    const prev = prevF.current;
    prevF.current = f;
    if (prev === f || snapRef.current || Math.abs(f - prev) > 3) return;
    const dir = f > prev ? 'fwd' : 'bwd';
    const idxs = f > prev ? range(prev, f) : range(f, prev);
    setTurning((t) => {
      const c = { ...t };
      idxs.forEach((i) => (c[i] = dir));
      return c;
    });
    const timers = idxs.map((i) =>
      window.setTimeout(
        () =>
          setTurning((t) => {
            const c = { ...t };
            delete c[i];
            return c;
          }),
        durOf(i) + 80,
      ),
    );
    return () => void timers; // timers intentionally keep running so z-order always settles
  }, [f, durOf]);

  /* ---------- reset to the cover ---------- */
  const firstReset = useRef(resetKey);
  useEffect(() => {
    if (resetKey === firstReset.current) return;
    snapRef.current = true;
    setSnap(true);
    setTurning({});
    nav.reset();
    prevF.current = 0;
    let r2 = 0;
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => {
        snapRef.current = false;
        setSnap(false);
      });
    });
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  /* ---------- the book floats until it is opened ---------- */
  const liftRef = useRef<HTMLDivElement>(null);
  const amp = useRef(0);
  useEffect(() => {
    const el = liftRef.current;
    if (!el) return;
    const target = phase === 'cover' && !reduced ? 1 : 0;
    let raf = 0;
    const tick = (now: number) => {
      amp.current += (target - amp.current) * (target === 0 ? 0.14 : 0.06);
      const a = amp.current;
      const y = Math.sin((now / 1000) * 1.1) * 9 * a;
      el.style.transform = `translate3d(0,${y.toFixed(2)}px,0)`;
      el.style.setProperty('--lift', (y / 9).toFixed(3));
      if (target === 0 && a < 0.01) {
        amp.current = 0;
        el.style.transform = 'none';
        el.style.setProperty('--lift', '0');
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, reduced]);

  /* ---------- keyboard + swipe ---------- */
  const handleNext = nav.atLast ? nav.close : nav.next;
  const handlers = useRef({ next: handleNext, prev: nav.prev });
  handlers.current = { next: handleNext, prev: nav.prev };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') handlers.current.next();
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') handlers.current.prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const swipe = useRef<{ x: number; y: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0) handlers.current.next();
      else handlers.current.prev();
    }
  };

  /* ---------- leaves ---------- */
  const leaves = useMemo<LeafDef[]>(() => {
    const arr: LeafDef[] = [];
    if (mode === 'spread') {
      const mm = Math.ceil(n / 2);
      arr.push({ front: <CoverFront />, back: <Endpaper side="left" />, board: true });
      for (let j = 1; j <= mm; j++) {
        const a = pages[2 * j - 2];
        const b = pages[2 * j - 1];
        arr.push({
          front: a ? <BookPage page={a} side="right" /> : <BlankPage side="right" />,
          back: b ? <BookPage page={b} side="left" /> : <BlankPage side="left" />,
          board: false,
        });
      }
      arr.push({ front: <Endpaper side="right" />, back: <CoverBack />, board: true });
    } else {
      arr.push({ front: <CoverFront />, board: true });
      pages.forEach((p) => arr.push({ front: <BookPage page={p} side="single" />, board: false }));
      arr.push({ front: <CoverBack />, board: true });
    }
    return arr;
  }, [pages, mode, n]);

  /* ---------- which page is on screen (chapter music, bookmark) ---------- */
  const visibleIdx = useMemo(() => {
    if (phase !== 'reading') return { left: -1, right: -1 };
    if (mode === 'spread') {
      const left = f - 1 >= 1 && f - 1 <= m ? 2 * (f - 1) - 1 : -1;
      const right = f >= 1 && f <= m ? 2 * f - 2 : -1;
      return { left: left < n ? left : -1, right: right < n ? right : -1 };
    }
    return { left: -1, right: f >= 1 && f <= n ? f - 1 : -1 };
  }, [phase, mode, f, m, n]);

  const setChapterMusic = audio.setChapterMusic;
  const musicOfPage = pages[visibleIdx.right >= 0 ? visibleIdx.right : visibleIdx.left]?.music;
  useEffect(() => {
    setChapterMusic(phase === 'reading' ? musicOfPage : undefined);
  }, [phase, musicOfPage, setChapterMusic]);

  /* ---------- the bookmark ribbon: always on the last page ---------- */
  let bmX: number | null = null;
  if (phase === 'reading' && n > 0) {
    if (mode === 'spread') {
      if (visibleIdx.left === n - 1) bmX = pw * 0.84;
      else if (visibleIdx.right === n - 1) bmX = pw + pw * 0.13;
    } else if (visibleIdx.right === n - 1) bmX = pw * 0.7;
  }

  const frameW = mode === 'spread' ? pw * 2 : pw;
  const shiftX = mode === 'spread' ? (f === 0 ? -pw / 2 : f >= closedF ? pw / 2 : 0) : 0;

  const style = {
    '--pw': `${pw}px`,
    '--ph': `${ph}px`,
    '--fs': `${layout.fs}px`,
    '--cover-ms': `${coverMs}ms`,
    '--page-ms': `${pageMs}ms`,
  } as CSSProperties;

  return (
    <div className={`viewer mode-${mode} phase-${phase} ${snap ? 'snap' : ''}`} style={style}>
      <div className="book-lift" ref={liftRef}>
        <div className="book-aura" aria-hidden="true" />
        <div
          className="book-frame"
          ref={frameRef}
          style={{ width: frameW, height: ph }}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          role="region"
          aria-label="The storybook"
        >
          <div className="book-shift" style={{ transform: `translate3d(${shiftX}px,0,0)` }}>
            <div className="book-body">
              {leaves.map((leaf, i) => {
                const flipped = i < f;
                const turn = turning[i];
                const z = turn ? 1000 : flipped ? i : N - i;
                const frontVisible = i === f;
                const backVisible = mode === 'spread' && i === f - 1;
                return (
                  <div
                    key={i}
                    className={`leaf ${flipped ? 'flipped' : ''} ${turn ? `turning ${turn}` : ''} ${i === 0 || i === N - 1 ? 'is-cover' : ''}`}
                    style={{ zIndex: z, '--dur': `${durOf(i)}ms` } as CSSProperties}
                  >
                    <div className={`face front ${leaf.board ? 'board' : ''}`} aria-hidden={!frontVisible}>
                      {leaf.front}
                      <span className="shade" />
                    </div>
                    {leaf.back && (
                      <div className={`face back ${leaf.board ? 'board' : ''}`} aria-hidden={!backVisible}>
                        {leaf.back}
                        <span className="shade" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="closed-glow" aria-hidden="true" />

          {bmX !== null && <Bookmark x={bmX} y={ph - 70} label={bookConfig.bookmarkLabel} delayMs={reduced ? 100 : pageMs * 0.85} />}

          <PageControls
            visible={phase === 'reading'}
            canPrev={nav.canPrev}
            mode={nav.atLast ? 'close' : 'next'}
            disabled={phase !== 'reading'}
            onPrev={nav.prev}
            onNext={handleNext}
          />
        </div>
        <div className="book-shadow" aria-hidden="true" />
      </div>

      <div className={`open-wrap ${phase === 'cover' ? 'show' : ''}`}>
        <button type="button" className="open-btn" onClick={nav.open} tabIndex={phase === 'cover' ? 0 : -1}>
          <Ornament kind="star" className="open-star" />
          <span>Open Book</span>
          <Ornament kind="star" className="open-star" />
        </button>
      </div>
    </div>
  );
}
