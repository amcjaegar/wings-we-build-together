import {
  cornerSvg,
  featherSvg,
  flourishSvg,
  phoenixSvg,
  starsSvg,
  ornamentByKind,
} from '../lib/ornaments';

export type OrnamentName = 'feather' | 'star' | 'flourish' | 'phoenix' | 'stars' | 'corner';

const MAP: Record<OrnamentName, string> = {
  feather: featherSvg,
  star: ornamentByKind.star,
  flourish: flourishSvg,
  phoenix: phoenixSvg,
  stars: starsSvg,
  corner: cornerSvg,
};

/** Gold line-art decoration. Colour comes from the surrounding CSS (`color`). */
export function Ornament({ kind, className = '' }: { kind: OrnamentName; className?: string }) {
  return (
    <span
      className={`orn orn-${kind} ${className}`}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: MAP[kind] }}
    />
  );
}
