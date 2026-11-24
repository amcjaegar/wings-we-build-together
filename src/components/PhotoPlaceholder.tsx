import { useEffect, useState } from 'react';
import { asset } from '../lib/assets';
import { Ornament } from './Ornament';

interface Props {
  src?: string;
  /** Tried if `src` is missing or fails to load. */
  fallbackSrc?: string;
  alt?: string;
  /** Path shown on the placeholder so you know where to put the real photo. */
  hint?: string;
  className?: string;
}

/**
 * A framed photograph. If the image is missing it shows an elegant placeholder
 * (never a broken-image icon) that tells you where to put the real file.
 */
export function PhotoPlaceholder({ src, fallbackSrc, alt = '', hint, className = '' }: Props) {
  const [candidate, setCandidate] = useState<string | undefined>(src ? asset(src) : undefined);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setCandidate(src ? asset(src) : fallbackSrc ? asset(fallbackSrc) : undefined);
    setReady(false);
  }, [src, fallbackSrc]);

  const onError = () => {
    setReady(false);
    const fb = fallbackSrc ? asset(fallbackSrc) : undefined;
    setCandidate((cur) => (fb && cur !== fb ? fb : undefined));
  };

  const shownHint = hint ?? (src ? `public${src.startsWith('/') ? '' : '/'}${src}` : 'public/assets/images/your-photo.jpg');

  return (
    <div className={`photo-box ${className}`}>
      <div className="ph-underlay">
        <Ornament kind="feather" className="ph-icon" />
        <span className="ph-text">Your photograph lives here</span>
        <span className="ph-hint">{shownHint}</span>
      </div>
      {candidate && (
        <img
          key={candidate}
          className={`ph-img fade ${ready ? 'ready' : ''}`}
          src={candidate}
          alt={alt}
          draggable={false}
          onLoad={() => setReady(true)}
          onError={onError}
        />
      )}
      <span className="photo-corner tl" />
      <span className="photo-corner tr" />
      <span className="photo-corner bl" />
      <span className="photo-corner br" />
    </div>
  );
}
