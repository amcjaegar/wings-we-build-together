/**
 * Tiny inline-markup engine: *italic*, **bold**, "\n" line breaks.
 * Text is tokenised so the paginator can split a paragraph across pages
 * on word boundaries without ever losing or altering a single character.
 */

export interface Tok {
  text: string;
  em: boolean;
  strong: boolean;
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function parseInline(src: string): Tok[] {
  const out: Tok[] = [];
  let em = false;
  let strong = false;
  let buf = '';
  const flush = () => {
    if (buf) out.push({ text: buf, em, strong });
    buf = '';
  };
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === '\\' && src[i + 1] === '*') {
      buf += '*';
      i++;
    } else if (c === '*' && src[i + 1] === '*') {
      flush();
      strong = !strong;
      i++;
    } else if (c === '*') {
      flush();
      em = !em;
    } else {
      buf += c;
    }
  }
  flush();
  return out;
}

/** Split tokens into word-sized chunks (a word plus its trailing whitespace). */
export function toWords(tokens: Tok[]): Tok[] {
  const words: Tok[] = [];
  for (const t of tokens) {
    const chunks = t.text.match(/\S+\s*|\s+/g) ?? [];
    for (const chunk of chunks) words.push({ text: chunk, em: t.em, strong: t.strong });
  }
  return words;
}

const OPENING_PUNCT = /^["'“‘(\[«¿¡—-]$/;

export function tokensToHtml(tokens: Tok[], opts: { dropCap?: boolean } = {}): string {
  let html = '';
  let current: Tok | null = null;
  let run = '';
  const emit = () => {
    if (!current || !run) return;
    let h = escapeHtml(run).replace(/\n/g, '<br>');
    if (current.em) h = `<em>${h}</em>`;
    if (current.strong) h = `<strong>${h}</strong>`;
    html += h;
    run = '';
  };

  let dropDone = !opts.dropCap;
  for (const t of tokens) {
    let text = t.text;
    if (!dropDone && text.trim()) {
      const lead = text.match(/^\s*/)![0];
      const rest = text.slice(lead.length);
      let take = 1;
      if (OPENING_PUNCT.test(rest[0]) && rest.length > 1) take = 2;
      const cap = rest.slice(0, take);
      const after = rest.slice(take);
      emit();
      current = t;
      let h = `<span class="dropcap">${escapeHtml(cap)}</span>`;
      if (t.em) h = `<em>${h}</em>`;
      if (t.strong) h = `<strong>${h}</strong>`;
      html += lead + h;
      current = null;
      text = after;
      dropDone = true;
      if (!text) continue;
    }
    if (current && (current.em !== t.em || current.strong !== t.strong)) emit();
    if (!current || current.em !== t.em || current.strong !== t.strong) current = t;
    run += text;
  }
  emit();
  return html;
}

export function inlineHtml(src: string, opts: { dropCap?: boolean } = {}): string {
  return tokensToHtml(parseInline(src), opts);
}
