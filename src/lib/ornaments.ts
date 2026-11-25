/**
 * Decorative SVG line-art, kept as strings so the very same artwork can be used
 * both inside React components and inside the paginated page HTML.
 * All strokes use `currentColor` so CSS decides the gold.
 */

const FEATHER_PATHS = `
  <path d="M38 5C24 8 14 18 11 40c5-3 9-7 12-12 4-1 8-4 10-8-2 1-5 1-7 0 3-2 6-6 8-14z"/>
  <path d="M10 43c3-8 8-15 17-23"/>
  <path d="M19 31c2 0 4-.6 6-2M16 36c2 0 5-1 7-3"/>`;

export const featherSvg = `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${FEATHER_PATHS}</svg>`;

export const starSvg = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.5l2.1 8.4 8.4 2.1-8.4 2.1L12 22.5l-2.1-8.4L1.5 12l8.4-2.1z"/></svg>`;

export const flourishSvg = `<svg viewBox="0 0 160 20" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" aria-hidden="true">
  <path d="M4 10h54c6 0 8-6 14-6M156 10h-54c-6 0-8-6-14-6"/>
  <path d="M58 10c5 0 7 5 12 5M102 10c-5 0-7 5-12 5"/>
  <path d="M80 3.5l4.5 6.5L80 16.5 75.5 10z" fill="currentColor" stroke="none"/>
  <circle cx="66" cy="10" r="1.3" fill="currentColor" stroke="none"/>
  <circle cx="94" cy="10" r="1.3" fill="currentColor" stroke="none"/>
</svg>`;

/** A fan of feathers: used for the phoenix illustration page and the back cover. */
export const phoenixSvg = (() => {
  const angles = [-72, -48, -24, 0, 24, 48, 72];
  const scales = [0.62, 0.78, 0.92, 1.1, 0.92, 0.78, 0.62];
  const g = angles
    .map(
      (a, i) =>
        `<g transform="translate(100 150) rotate(${a}) scale(${scales[i] * 2.6}) translate(-24 -44)">${FEATHER_PATHS}</g>`,
    )
    .join('');
  return `<svg viewBox="0 0 200 170" fill="none" stroke="currentColor" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${g}<circle cx="100" cy="150" r="2.2" fill="currentColor" stroke="none"/></svg>`;
})();

export const starsSvg = `<svg viewBox="0 0 200 120" fill="currentColor" aria-hidden="true">
  <g transform="translate(100 60) scale(2.6) translate(-12 -12)"><path d="M12 1.5l2.1 8.4 8.4 2.1-8.4 2.1L12 22.5l-2.1-8.4L1.5 12l8.4-2.1z"/></g>
  <g transform="translate(40 30) scale(1.1) translate(-12 -12)"><path d="M12 1.5l2.1 8.4 8.4 2.1-8.4 2.1L12 22.5l-2.1-8.4L1.5 12l8.4-2.1z"/></g>
  <g transform="translate(160 36) scale(.9) translate(-12 -12)"><path d="M12 1.5l2.1 8.4 8.4 2.1-8.4 2.1L12 22.5l-2.1-8.4L1.5 12l8.4-2.1z"/></g>
  <g transform="translate(150 98) scale(.6) translate(-12 -12)"><path d="M12 1.5l2.1 8.4 8.4 2.1-8.4 2.1L12 22.5l-2.1-8.4L1.5 12l8.4-2.1z"/></g>
  <g transform="translate(48 94) scale(.7) translate(-12 -12)"><path d="M12 1.5l2.1 8.4 8.4 2.1-8.4 2.1L12 22.5l-2.1-8.4L1.5 12l8.4-2.1z"/></g>
</svg>`;

export const cornerSvg = `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" aria-hidden="true">
  <path d="M3 77V28C3 14 14 3 28 3h49"/>
  <path d="M11 77V32c0-12 9-21 21-21h45" opacity=".55"/>
  <path d="M3 40c10 0 14-6 14-14 0-5-3-8-7-8s-6 3-6 6 2 5 5 5"/>
  <path d="M40 3c0 10 6 14 14 14 5 0 8-3 8-7s-3-6-6-6-5 2-5 5"/>
  <circle cx="20" cy="20" r="1.6" fill="currentColor" stroke="none"/>
</svg>`;

export const ornamentByKind = {
  feather: featherSvg,
  star: starsSvgSmall(),
  flourish: flourishSvg,
} as const;

function starsSvgSmall(): string {
  return `<svg viewBox="0 0 72 20" fill="currentColor" aria-hidden="true">
    <g transform="translate(36 10) scale(.62) translate(-12 -12)"><path d="M12 1.5l2.1 8.4 8.4 2.1-8.4 2.1L12 22.5l-2.1-8.4L1.5 12l8.4-2.1z"/></g>
    <g transform="translate(14 10) scale(.3) translate(-12 -12)"><path d="M12 1.5l2.1 8.4 8.4 2.1-8.4 2.1L12 22.5l-2.1-8.4L1.5 12l8.4-2.1z"/></g>
    <g transform="translate(58 10) scale(.3) translate(-12 -12)"><path d="M12 1.5l2.1 8.4 8.4 2.1-8.4 2.1L12 22.5l-2.1-8.4L1.5 12l8.4-2.1z"/></g>
    <path d="M22 10h6M44 10h6" stroke="currentColor" stroke-width=".8" fill="none"/>
  </svg>`;
}

/** A small hand-drawn flower on a stem, for Cristine's lines. */
export const flowerSvg = `<svg viewBox="0 0 48 56" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <g transform="translate(24 17)">
    <ellipse cx="0" cy="-8.5" rx="4.6" ry="7.6"/>
    <ellipse cx="0" cy="-8.5" rx="4.6" ry="7.6" transform="rotate(72)"/>
    <ellipse cx="0" cy="-8.5" rx="4.6" ry="7.6" transform="rotate(144)"/>
    <ellipse cx="0" cy="-8.5" rx="4.6" ry="7.6" transform="rotate(216)"/>
    <ellipse cx="0" cy="-8.5" rx="4.6" ry="7.6" transform="rotate(288)"/>
    <circle cx="0" cy="0" r="2.6"/>
  </g>
  <path d="M24 28c-1 8 1 16-1 26"/>
  <path d="M23.6 44c-5-1-9-4-10-9 5 0 9 3 10 9z"/>
  <path d="M23.4 38c4-1 8-4 9-9-5 0-8 4-9 9z"/>
</svg>`;

/** A quill pen with its nib, for Andree's lines. */
export const quillSvg = `<svg viewBox="0 0 48 52" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M42 4C28 7 17 18 14 40c5-3 9-7 12-12 4-1 8-4 10-8-2 1-5 1-7 0 3-2 6-6 8-14z"/>
  <path d="M13 43c3-8 8-15 18-24"/>
  <path d="M22 31c2 0 4-.6 6-2M18 36c2 0 5-1 7-3"/>
  <path d="M14 40l-4 8 6-3"/>
  <path d="M10 48l-1.5 2.5"/>
</svg>`;
