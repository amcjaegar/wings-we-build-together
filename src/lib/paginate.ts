import type {
  AuthorBlock,
  Chapter,
  Layout,
  OrnamentKind,
  PBlock,
  RenderedPage,
  TextPageSpec,
  TextVariant,
} from '../types/book';
import { blocksHtml } from './blockHtml';
import { inlineHtml, parseInline, toWords, tokensToHtml, type Tok } from './inline';

/* ------------------------------------------------------------------ */
/*  Flow blocks: like PBlock but text is kept as word tokens so a       */
/*  paragraph can be cut between two pages without losing anything.     */
/* ------------------------------------------------------------------ */

type TextType = 'p' | 'pc' | 'center' | 'signature' | 'promise';
interface TextFB {
  type: TextType;
  words: Tok[];
  dropCap?: boolean;
  contNext?: boolean;
}
type FB = TextFB | Exclude<PBlock, { type: 'p' | 'pc' | 'center' | 'signature' | 'promise' }>;

const isText = (b: FB): b is TextFB =>
  b.type === 'p' || b.type === 'pc' || b.type === 'center' || b.type === 'signature' || b.type === 'promise';

const toPBlock = (b: FB): PBlock =>
  isText(b)
    ? { type: b.type, html: tokensToHtml(b.words, { dropCap: b.dropCap }), contNext: b.contNext, dropCap: b.dropCap }
    : b;

const KEEP_WITH_PREVIOUS = new Set<string>(['signature', 'finale', 'center']);
const HOLD_WITH_NEXT =new Set<string>(['kicker', 'title', 'subtitle', 'heading', 'subheading', 'ornament']);

/* ------------------------------------------------------------------ */
/*  Measurer: a hidden copy of a real page used to see what fits.       */
/* ------------------------------------------------------------------ */

interface Measurer {
  fits(blocks: FB[]): boolean;
  /** After a successful fits(): number of lines in the last text block. */
  lastBlockLines(): number;
  setVariant(v: TextVariant): void;
  destroy(): void;
}

function createMeasurer(layout: Layout): Measurer {
  const root = document.createElement('div');
  root.className = 'measure-root';
  root.setAttribute('aria-hidden', 'true');
  root.style.cssText =
    `position:fixed;left:-100000px;top:0;visibility:hidden;pointer-events:none;` +
    `--pw:${layout.pw}px;--ph:${layout.ph}px;--fs:${layout.fs}px;`;
  root.innerHTML =
    `<div class="page measure side-right variant-letter"><div class="page-inner">` +
    `<div class="page-header">x</div><div class="page-body"></div><div class="page-footer">x</div>` +
    `</div></div>`;
  document.body.appendChild(root);
  const page = root.querySelector('.page') as HTMLElement;
  const body = root.querySelector('.page-body') as HTMLElement;

  return {
    fits(blocks) {
      body.innerHTML = blocksHtml(blocks.map(toPBlock));
      return body.scrollHeight <= body.clientHeight + 1;
    },
    lastBlockLines() {
      const el = body.lastElementChild as HTMLElement | null;
      if (!el) return 0;
      const lh = parseFloat(getComputedStyle(el).lineHeight) || layout.fs * 1.6;
      return Math.round(el.getBoundingClientRect().height / lh);
    },
    setVariant(v) {
      page.className = `page measure side-right variant-${v}`;
    },
    destroy() {
      root.remove();
    },
  };
}

/* ------------------------------------------------------------------ */
/*  Core flow algorithm                                                 */
/* ------------------------------------------------------------------ */

const MIN_SPLIT_WORDS = 14;
const MIN_TAIL_WORDS = 8;

function trySplit(cur: FB[], b: TextFB, m: Measurer): [TextFB, TextFB] | null {
  const n = b.words.length;
  if (n < MIN_SPLIT_WORDS) return null;
  const head = (k: number): TextFB => ({ ...b, words: b.words.slice(0, k), contNext: true });

  // Largest k that fits.
  let lo = 0;
  let hi = n - 1;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (m.fits([...cur, head(mid)])) lo = mid;
    else hi = mid - 1;
  }
  let k = lo;
  if (k < 1) return null;

  // Never leave a tiny orphan tail on the next page.
  if (n - k < MIN_TAIL_WORDS) k = n - MIN_TAIL_WORDS;
  if (k < 1) return null;

  // Never leave a one-line stub at the bottom of the page.
  m.fits([...cur, head(k)]);
  if (m.lastBlockLines() < 2) return null;

  const tailType: TextType = b.type === 'promise' ? 'promise' : b.type === 'center' ? 'center' : 'pc';
  return [head(k), { type: tailType, words: b.words.slice(k), contNext: b.contNext }];
}

function flow(blocks: FB[], m: Measurer): PBlock[][] {
  const pages: PBlock[][] = [];
  let cur: FB[] = [];
  const queue = [...blocks];

  const flush = () => {
    // Keep headings together with the text that follows them.
    const carry: FB[] = [];
    while (cur.length > 1 && HOLD_WITH_NEXT.has(cur[cur.length - 1].type)) carry.unshift(cur.pop()!);
    pages.push(cur.map(toPBlock));
    cur = carry;
  };

  let guard = 0;
  while (queue.length && guard++ < 20000) {
    const b = queue.shift()!;
    if (m.fits([...cur, b])) {
      cur.push(b);
      continue;
    }
    if (isText(b) && (b.type === 'p' || b.type === 'pc' || b.type === 'promise')) {
      const split = trySplit(cur, b, m);
      if (split) {
        cur.push(split[0]);
        queue.unshift(split[1]);
        flush();
        continue;
      }
    }
    if (cur.length === 0) {
      // A purely decorative divider that lands at the very top of a page adds nothing.
      if (b.type === 'divider' && pages.length > 0) continue;
      // Nothing smaller to try: place it anyway so no content is ever dropped.
      cur.push(b);
      flush();
      continue;
    }
    // A closing block (signature / final promise) should never sit alone on a page:
    // carry the paragraph(s) just before it over to the next page as well.
    const closingTail = queue.length === 0 && isText(b) && b.type === 'p' && b.words.length <= 30;
    if (KEEP_WITH_PREVIOUS.has(b.type) || closingTail) {
      const pulled: FB[] = [];
      while (
        pulled.length < 2 &&
        cur.length > 1 &&
        (cur[cur.length - 1].type === 'divider' ||
          cur[cur.length - 1].type === 'finale' ||
          isText(cur[cur.length - 1]))
      ) {
        pulled.unshift(cur.pop()!);
      }
      if (pulled.length) {
        flush();
        queue.unshift(...pulled, b);
        continue;
      }
    }
    flush();
    queue.unshift(b);
  }
  if (cur.length) pages.push(cur.map(toPBlock));
  return pages;
}

/* ------------------------------------------------------------------ */
/*  Spec -> blocks                                                      */
/* ------------------------------------------------------------------ */

function textBlocks(text: string, type: TextType, dropCap = false): TextFB {
  return { type, words: toWords(parseInline(text)), dropCap };
}

function authorToFB(b: AuthorBlock, dropCap: boolean): FB {
  if (typeof b === 'string') {
    if (/^(-{3,}|\*\s?\*\s?\*)$/.test(b.trim())) return { type: 'divider' };
    return textBlocks(b, 'p', dropCap);
  }
  switch (b.type) {
    case 'paragraph':
      return textBlocks(b.text, 'p', dropCap);
    case 'center':
      return textBlocks(b.text, 'center');
    case 'signature':
      return textBlocks(b.text, 'signature');
    case 'promise':
      return textBlocks(b.text, 'promise');
    case 'finale':
      return { type: 'finale', html: inlineHtml(b.text) };
    case 'say':
      return { type: 'say', side: b.side, name: b.name, html: inlineHtml(b.text) };
    case 'heading':
      return { type: 'heading', html: inlineHtml(b.text) };
    case 'subheading':
      return { type: 'subheading', html: inlineHtml(b.text) };
    case 'divider':
      return { type: 'divider' };
    case 'ornament':
      return { type: 'ornament', kind: b.kind ?? 'flourish' };
    case 'photo':
      return { type: 'photo', src: b.src, caption: b.caption, hint: b.hint, size: b.size ?? 'small' };
  }
}

function specBlocks(spec: TextPageSpec): FB[] {
  const variant: TextVariant = spec.variant ?? 'plain';
  const out: FB[] = [];

  const ornament: OrnamentKind | 'none' =
    spec.ornament ?? (variant === 'letter' || variant === 'prologue' ? 'feather' : 'none');
  if (ornament !== 'none') out.push({ type: 'ornament', kind: ornament });
  if (spec.kicker) out.push({ type: 'kicker', html: inlineHtml(spec.kicker) });
  if (spec.title) out.push({ type: 'title', html: inlineHtml(spec.title) });
  if (spec.subtitle) out.push({ type: 'subtitle', html: inlineHtml(spec.subtitle) });

  const wantDrop = spec.dropCap ?? variant === 'letter';
  spec.content.forEach((b, i) => out.push(authorToFB(b, wantDrop && i === 0)));
  return out;
}

/* ------------------------------------------------------------------ */
/*  Public API                                                          */
/* ------------------------------------------------------------------ */

function formatDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function paginate(chapters: Chapter[], layout: Layout): RenderedPage[] {
  const pages: RenderedPage[] = [];
  const m = createMeasurer(layout);

  try {
    for (const ch of chapters) {
      let first = true;
      const push = (p: Omit<RenderedPage, 'id' | 'number' | 'header' | 'chapterId' | 'chapterLabel' | 'music'>) => {
        const header = first && ch.date ? `${ch.label} · ${formatDate(ch.date)}` : ch.label;
        first = false;
        pages.push({
          ...p,
          id: `${ch.id}-${pages.length + 1}`,
          chapterId: ch.id,
          chapterLabel: ch.label,
          header,
          number: pages.length + 1,
          music: ch.music,
        });
      };

      for (const spec of ch.pages) {
        switch (spec.type) {
          case 'text': {
            const variant: TextVariant = spec.variant ?? 'plain';
            m.setVariant(variant);
            const flowed = flow(specBlocks(spec), m);
            const centered = flowed.length === 1 && (variant === 'prologue' || variant === 'dedication');
            for (const blocks of flowed) push({ kind: 'text', variant, blocks, centered });
            break;
          }
          case 'image':
            push({ kind: 'image', image: { src: spec.src, caption: spec.caption, alt: spec.alt, hint: spec.hint } });
            break;
          case 'gallery':
            push({ kind: 'gallery', gallery: { title: spec.title, photos: spec.photos.slice(0, 4) } });
            break;
          case 'illustration':
            push({ kind: 'illustration', illustration: { kind: spec.kind, caption: spec.caption } });
            break;
        }
      }
      if (ch.specialMessage) push({ kind: 'message', message: ch.specialMessage });
    }
  } finally {
    m.destroy();
  }

  // The ribbon page: always the last page, so the bookmark follows the story's end.
  const last = chapters[chapters.length - 1];
  pages.push({
    id: 'bookmark',
    kind: 'bookmark',
    chapterId: last?.id ?? 'end',
    chapterLabel: last?.label ?? '',
    header: last?.label ?? '',
    number: pages.length + 1,
  });

  return pages;
}
