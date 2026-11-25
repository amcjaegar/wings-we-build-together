import type { AuthorBlock } from '../types/book';

/**
 * Turns a plain-text letter (see src/content/letters/*.txt) into content blocks.
 *
 * Format:
 *   - Paragraphs are separated by a blank line.
 *   - A single line break inside a paragraph is kept as a line break
 *     (so "Dear Cristine,\nMy love," stays on two lines).
 *   - A line containing only "---" becomes a decorative divider.
 *   - Lines that start with "%%" are comments and are ignored.
 *   - *italic* and **bold** work as in the rest of the book.
 *
 * The wording is never changed: this only decides how paragraphs are styled.
 */

export interface LetterOptions {
  /** Path shown in the notice if the letter file is still empty. */
  fileHint: string;
  /** If set, the paragraph containing this line gets the grand "finale" treatment. */
  finaleLine?: string;
  /** How many paragraphs right before the finale line get the "promise" styling. */
  promiseCount?: number;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function parseLetterText(raw: string): AuthorBlock[] {
  const text = raw
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .filter((line) => !line.trimStart().startsWith('%%'))
    .join('\n');

  const blocks: AuthorBlock[] = [];
  for (const chunk of text.split(/\n\s*\n/)) {
    const p = chunk.trim();
    if (!p) continue;
    if (/^(-{3,}|\*\s?\*\s?\*|\*{3})$/.test(p)) {
      blocks.push({ type: 'divider' });
      continue;
    }
    // ">> text" = the big glowing finale line (only the lines YOU mark)
    if (p.startsWith('>>')) {
      blocks.push({ type: 'finale', text: p.replace(/^>>\s*/, '').replace(/\n+/g, ' ') });
      continue;
    }
    // "[Cristine] I love you"  -> speech on the left
    // "[Andree] I love you too" -> speech on the right (any other name goes right)
    const lines = p.split('\n').map((l) => l.trim()).filter(Boolean);
    const said = lines.map((l) => /^\[([^\]]+)\]\s*(.+)$/.exec(l));
    if (said.every(Boolean)) {
      for (const m of said) {
        const name = m![1].trim();
        blocks.push({ type: 'say', side: /^(cristine|crs\.?tn~?)$/i.test(name) ? 'left' : 'right', name, text: m![2].trim() });
      }
      continue;
    }
    blocks.push(p);
  }
  return blocks;
}

export function letterBlocks(raw: string, opts: LetterOptions): AuthorBlock[] {
  const blocks = parseLetterText(raw);

  if (blocks.length === 0) {
    return [
      { type: 'center', text: '*This letter has not been added yet.*' },
      {
        type: 'center',
        text: `Paste it into\n**${opts.fileHint}**\nand save the file.`,
      },
    ];
  }

  if (!opts.finaleLine) return blocks;

  // Find the last paragraph that contains the finale line.
  const core = opts.finaleLine
    .trim()
    .split(/\s+/)
    .map(escapeRe)
    .join('\\s+');
  const re = new RegExp(`\\*{0,3}${core}\\*{0,3}`, 'g');

  let idx = -1;
  let match: RegExpExecArray | null = null;
  for (let i = blocks.length - 1; i >= 0; i--) {
    const b = blocks[i];
    if (typeof b !== 'string') continue;
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    let last: RegExpExecArray | null = null;
    while ((m = re.exec(b))) last = m;
    if (last) {
      idx = i;
      match = last;
      break;
    }
  }
  if (idx < 0 || !match) return blocks;

  const para = blocks[idx] as string;
  const before = para.slice(0, match.index).trim();
  const after = para.slice(match.index + match[0].length).trim();

  const count = opts.promiseCount ?? 2;
  const out: AuthorBlock[] = [];
  const promiseFrom = Math.max(0, idx - count);

  blocks.forEach((b, i) => {
    if (i < idx) {
      if (i >= promiseFrom && typeof b === 'string') out.push({ type: 'promise', text: b });
      else out.push(b);
    }
  });
  if (before) out.push({ type: 'promise', text: before });
  out.push({ type: 'finale', text: opts.finaleLine.trim() });
  if (after) out.push(after);
  for (let i = idx + 1; i < blocks.length; i++) out.push(blocks[i]);
  return out;
}
