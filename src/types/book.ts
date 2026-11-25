/* ------------------------------------------------------------------ */
/*  AUTHORING TYPES — what you write in src/data/chapters.ts            */
/* ------------------------------------------------------------------ */

/**
 * Inline markup supported inside any text string:
 *   *italic*     **bold**     \n  (line break)
 */

/** One block of content inside a text page. A bare string is a normal paragraph. */
export type AuthorBlock =
  | string
  | { type: 'paragraph'; text: string }
  | { type: 'center'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'subheading'; text: string }
  | { type: 'signature'; text: string }
  | { type: 'promise'; text: string }
  | { type: 'finale'; text: string }
  /** A spoken line, like a message: side 'left' (Cristine) or 'right' (Andree). */
  | { type: 'say'; side: 'left' | 'right'; name: string; text: string }
  | { type: 'divider' }
  | { type: 'ornament'; kind?: OrnamentKind }
  | { type: 'photo'; src?: string; caption?: string; size?: PhotoSize; hint?: string };

export type OrnamentKind = 'feather' | 'star' | 'flourish';
export type PhotoSize = 'small' | 'medium' | 'wide';
export type TextVariant = 'prologue' | 'dedication' | 'letter' | 'plain';

/** Long-form text. Flows automatically across as many physical pages as needed. */
export interface TextPageSpec {
  type: 'text';
  variant?: TextVariant;
  kicker?: string;
  title?: string;
  subtitle?: string;
  /** Ornament shown above the title. Default: feather for letters, none otherwise. */
  ornament?: OrnamentKind | 'none';
  /** Decorative drop cap on the first paragraph. Default: true for letters. */
  dropCap?: boolean;
  content: AuthorBlock[];
}

/** One full-page photograph with an optional caption. */
export interface ImagePageSpec {
  type: 'image';
  src?: string;
  caption?: string;
  alt?: string;
  /** Shown on the placeholder until the real photo exists. */
  hint?: string;
}

/** 2–4 photographs on one page. */
export interface GalleryPageSpec {
  type: 'gallery';
  title?: string;
  photos: { src?: string; caption?: string; hint?: string }[];
}

/** A decorative illustration page. */
export interface IllustrationPageSpec {
  type: 'illustration';
  kind: 'feather' | 'phoenix' | 'stars' | 'flourish';
  caption?: string;
}

export type PageSpec = TextPageSpec | ImagePageSpec | GalleryPageSpec | IllustrationPageSpec;

/** One chapter = one monthly anniversary (or the introduction). */
export interface Chapter {
  /** Unique, e.g. "month-03". */
  id: string;
  /** Small running header, e.g. "The Third Month". */
  label: string;
  /** Anniversary month number (1, 2, 3 …). Omit for the introduction. */
  month?: number;
  /** ISO date, e.g. "2026-12-24". Shown on the chapter's first page. */
  date?: string;
  /** Optional: a music file that plays while this chapter is being read. */
  music?: string;
  /** Optional: a short special message printed on its own page at the end of the chapter. */
  specialMessage?: string;
  pages: PageSpec[];
}

/* ------------------------------------------------------------------ */
/*  RENDERED TYPES — produced by the paginator (not edited by hand)     */
/* ------------------------------------------------------------------ */

/** Paginated, ready-to-render block. */
export type PBlock =
  | { type: 'kicker' | 'title' | 'subtitle' | 'heading' | 'subheading'; html: string }
  | { type: 'p' | 'pc' | 'center' | 'signature' | 'promise' | 'finale'; html: string; dropCap?: boolean; contNext?: boolean }
  | { type: 'say'; side: 'left' | 'right'; name: string; html: string }
  | { type: 'divider' }
  | { type: 'ornament'; kind: OrnamentKind }
  | { type: 'photo'; src?: string; caption?: string; size: PhotoSize; hint?: string };

export type RenderedKind =
  | 'text'
  | 'image'
  | 'gallery'
  | 'illustration'
  | 'message'
  | 'bookmark'
  | 'blank';

export interface RenderedPage {
  id: string;
  kind: RenderedKind;
  chapterId: string;
  chapterLabel: string;
  /** Text shown in the small running header. */
  header: string;
  /** Printed page number (1-based). */
  number: number;
  variant?: TextVariant;
  /** Vertically centre the content (short special pages). */
  centered?: boolean;
  blocks?: PBlock[];
  image?: { src?: string; caption?: string; alt?: string; hint?: string };
  gallery?: { title?: string; photos: { src?: string; caption?: string; hint?: string }[] };
  illustration?: { kind: IllustrationPageSpec['kind']; caption?: string };
  message?: string;
  music?: string;
}

export interface Layout {
  mode: 'spread' | 'single';
  /** page width / height in CSS px */
  pw: number;
  ph: number;
  /** base body font-size in px */
  fs: number;
}

export interface BookConfig {
  title: string;
  author: string;
  coverMessage: string;
  coverPhoto: { src: string; fallback: string };
  bookmarkLabel: string;
  bookmarkNote: string;
  reveal: { title: string; message: string[] };
  audio: {
    music: string;
    pageTurn: string;
    bookOpen: string;
    bookClose: string;
    magicReveal: string;
  };
}
