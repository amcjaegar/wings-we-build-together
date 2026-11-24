import { memo } from 'react';
import type { RenderedPage } from '../types/book';
import { bookConfig } from '../data/config';
import { blocksHtml } from '../lib/blockHtml';
import { Ornament } from './Ornament';
import { PhotoPlaceholder } from './PhotoPlaceholder';

export type PageSide = 'left' | 'right' | 'single';

function Shell({
  side,
  header,
  number,
  className = '',
  children,
}: {
  side: PageSide;
  header?: string;
  number?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`page side-${side} ${className}`}>
      <div className="page-inner">
        <div className="page-header">{header ? <span>{header}</span> : null}</div>
        {children}
        <div className="page-footer">{number ? <span className="pn">{number}</span> : null}</div>
      </div>
      <Ornament kind="corner" className="page-corner tl" />
      <Ornament kind="corner" className="page-corner br" />
    </div>
  );
}

interface Props {
  page: RenderedPage;
  side: PageSide;
}

/** One physical page of the book. */
export const BookPage = memo(function BookPage({ page, side }: Props) {
  const cls = `kind-${page.kind} variant-${page.variant ?? 'plain'}${page.centered ? ' centered' : ''}`;

  switch (page.kind) {
    case 'text':
      return (
        <Shell side={side} header={page.header} number={page.number} className={cls}>
          <div className="page-body" dangerouslySetInnerHTML={{ __html: blocksHtml(page.blocks ?? []) }} />
        </Shell>
      );

    case 'image':
      return (
        <Shell side={side} header={page.header} number={page.number} className={cls}>
          <div className="page-body image-body">
            <PhotoPlaceholder
              src={page.image?.src}
              alt={page.image?.alt ?? page.image?.caption ?? ''}
              hint={page.image?.hint}
              className="full-photo"
            />
            {page.image?.caption && <p className="photo-caption">{page.image.caption}</p>}
          </div>
        </Shell>
      );

    case 'gallery': {
      const photos = page.gallery?.photos ?? [];
      return (
        <Shell side={side} header={page.header} number={page.number} className={cls}>
          <div className="page-body gallery-body">
            {page.gallery?.title && <h2 className="b-title gallery-title">{page.gallery.title}</h2>}
            <div className={`gallery-grid n-${photos.length}`}>
              {photos.map((p, i) => (
                <figure key={i} className="gallery-item">
                  <PhotoPlaceholder src={p.src} hint={p.hint} alt={p.caption ?? ''} />
                  {p.caption && <figcaption>{p.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </div>
        </Shell>
      );
    }

    case 'illustration':
      return (
        <Shell side={side} header={page.header} number={page.number} className={cls}>
          <div className="page-body illustration-body">
            <Ornament kind={page.illustration?.kind === 'flourish' ? 'flourish' : (page.illustration?.kind ?? 'phoenix')} className="big-illustration" />
            {page.illustration?.caption && <p className="photo-caption">{page.illustration.caption}</p>}
          </div>
        </Shell>
      );

    case 'message':
      return (
        <Shell side={side} header={page.header} number={page.number} className={cls}>
          <div className="page-body message-body">
            <Ornament kind="star" className="msg-star" />
            <p className="message-text">{page.message}</p>
            <Ornament kind="flourish" className="msg-flourish" />
          </div>
        </Shell>
      );

    case 'bookmark':
      return (
        <Shell side={side} header={page.header} number={page.number} className={cls}>
          <div className="page-body bookmark-body">
            <Ornament kind="phoenix" className="bm-phoenix" />
            <Ornament kind="flourish" className="bm-flourish" />
            <p className="bm-note">{bookConfig.bookmarkNote}</p>
          </div>
        </Shell>
      );

    default:
      return <BlankPage side={side} />;
  }
});

/** The empty sheet at the very end when the page count is odd. */
export function BlankPage({ side }: { side: PageSide }) {
  return (
    <Shell side={side} className="kind-blank">
      <div className="page-body blank-body">
        <Ornament kind="feather" className="blank-feather" />
      </div>
    </Shell>
  );
}
