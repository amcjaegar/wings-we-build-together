import { bookConfig } from '../data/config';
import { Ornament } from './Ornament';
import { PhotoPlaceholder } from './PhotoPlaceholder';

const lines = (s: string) =>
  s.split('\n').map((l, i, a) => (
    <span key={i}>
      {l}
      {i < a.length - 1 && <br />}
    </span>
  ));

/** The front cover: antique leather, gold foil, a portrait set into the upper-centre. */
export function CoverFront() {
  return (
    <div className="cover cover-front">
      <div className="cover-leather" />
      <div className="cover-frame">
        <Ornament kind="corner" className="cover-corner tl" />
        <Ornament kind="corner" className="cover-corner tr" />
        <Ornament kind="corner" className="cover-corner bl" />
        <Ornament kind="corner" className="cover-corner br" />

        <div className="cover-photo">
          <PhotoPlaceholder
            src={bookConfig.coverPhoto.src}
            fallbackSrc={bookConfig.coverPhoto.fallback}
            alt="A photograph of Andree and Cristine"
            hint="public/assets/images/cover-photo.jpg"
          />
          <Ornament kind="star" className="cover-photo-star" />
        </div>

        <h1 className="cover-title">{bookConfig.title}</h1>
        <Ornament kind="flourish" className="cover-flourish" />
        <p className="cover-author">{lines(bookConfig.author)}</p>
        <p className="cover-message">{lines(bookConfig.coverMessage)}</p>
      </div>
      <div className="cover-sheen" />
    </div>
  );
}

/** The back cover, seen once the book has closed. */
export function CoverBack() {
  return (
    <div className="cover cover-back">
      <div className="cover-leather" />
      <div className="cover-frame back-frame">
        <Ornament kind="corner" className="cover-corner tl" />
        <Ornament kind="corner" className="cover-corner tr" />
        <Ornament kind="corner" className="cover-corner bl" />
        <Ornament kind="corner" className="cover-corner br" />
        <Ornament kind="phoenix" className="back-phoenix" />
        <p className="back-text">{lines(bookConfig.bookmarkLabel.replace(/\.\.\.$/, '…'))}</p>
      </div>
      <div className="cover-sheen" />
    </div>
  );
}

/** Marbled inside-cover paper. The left one carries a bookplate. */
export function Endpaper({ side }: { side: 'left' | 'right' }) {
  return (
    <div className={`endpaper endpaper-${side}`}>
      <div className="endpaper-pattern" />
      {side === 'left' && (
        <div className="bookplate">
          <Ornament kind="star" />
          <span className="bookplate-small">This book belongs to</span>
          <span className="bookplate-name">Cristine</span>
          <Ornament kind="flourish" />
          <span className="bookplate-small">and was written for her, one month at a time.</span>
        </div>
      )}
    </div>
  );
}
