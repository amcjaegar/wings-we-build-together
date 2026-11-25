import type { PBlock } from '../types/book';
import { asset } from './assets';
import { escapeHtml } from './inline';
import { featherSvg, flourishSvg, flowerSvg, ornamentByKind, quillSvg } from './ornaments';

/**
 * Renders paginated blocks to an HTML string.
 * The paginator measures this exact string and React renders this exact string,
 * so what is measured is precisely what the reader sees.
 */

function photoHtml(b: Extract<PBlock, { type: 'photo' }>): string {
  const hint = b.hint ?? (b.src ? b.src.replace(/^\//, '') : 'public/assets/images/your-photo.jpg');
  const img = b.src
    ? `<img class="ph-img" src="${escapeHtml(asset(b.src))}" alt="${escapeHtml(b.caption ?? '')}" loading="lazy" draggable="false" onerror="this.remove()" />`
    : '';
  return `<figure class="b-photo size-${b.size}">
    <div class="photo-box">
      <div class="ph-underlay"><span class="ph-icon">${featherSvg}</span><span class="ph-text">Your photograph lives here</span><span class="ph-hint">${escapeHtml(hint)}</span></div>
      ${img}
      <span class="photo-corner tl"></span><span class="photo-corner tr"></span><span class="photo-corner bl"></span><span class="photo-corner br"></span>
    </div>
    ${b.caption ? `<figcaption>${escapeHtml(b.caption)}</figcaption>` : ''}
  </figure>`;
}

export function blockHtml(b: PBlock): string {
  switch (b.type) {
    case 'kicker':
      return `<div class="b-kicker">${b.html}</div>`;
    case 'title':
      return `<h2 class="b-title">${b.html}</h2>`;
    case 'subtitle':
      return `<div class="b-subtitle">${b.html}</div>`;
    case 'heading':
      return `<h3 class="b-heading">${b.html}</h3>`;
    case 'subheading':
      return `<h4 class="b-subheading">${b.html}</h4>`;
    case 'p':
      return `<p class="b-p${b.contNext ? ' cont-next' : ''}">${b.html}</p>`;
    case 'pc':
      return `<p class="b-p b-pc${b.contNext ? ' cont-next' : ''}">${b.html}</p>`;
    case 'center':
      return `<p class="b-center">${b.html}</p>`;
    case 'signature':
      return `<p class="b-signature">${b.html}</p>`;
    case 'promise':
      return `<p class="b-promise${b.contNext ? ' cont-next' : ''}">${b.html}</p>`;
    case 'finale':
      return `<div class="b-finale"><span class="b-finale-orn">${flourishSvg}</span><p>${b.html}</p><span class="b-finale-orn">${flourishSvg}</span></div>`;
    case 'say':
      return `<div class="b-say ${b.side}"><div class="say-bubble"><span class="say-name">${escapeHtml(b.name)}</span><span class="say-text">${b.html}</span><div class="say-rule"><span class="say-icon">${b.side === 'left' ? flowerSvg : quillSvg}</span><i></i></div></div></div>`;
    case 'divider':
      return `<div class="b-divider">${flourishSvg}</div>`;
    case 'ornament':
      return `<div class="b-ornament k-${b.kind}">${ornamentByKind[b.kind]}</div>`;
    case 'photo':
      return photoHtml(b);
  }
}

export function blocksHtml(blocks: PBlock[]): string {
  return blocks.map(blockHtml).join('');
}
