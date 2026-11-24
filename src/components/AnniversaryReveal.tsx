import { useEffect, useState } from 'react';
import { bookConfig } from '../data/config';
import { ParticleField } from './ParticleField';

interface Props {
  reduced: boolean;
  onReopen: () => void;
}

/** The full-screen celebration shown only after the book has closed. */
export function AnniversaryReveal({ reduced, onReopen }: Props) {
  const [showReopen, setShowReopen] = useState(false);
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    const t = window.setTimeout(() => setShowReopen(true), reduced ? 1500 : 9000);
    // a golden bloom as the title begins to appear, and another as the message lands
    const b1 = window.setTimeout(() => setBurst(1), reduced ? 100 : 1400);
    const b2 = window.setTimeout(() => setBurst(2), reduced ? 200 : 4600);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(b1);
      window.clearTimeout(b2);
    };
  }, [reduced]);

  const words = bookConfig.reveal.title.split(' ');
  let index = 0;

  return (
    <div className="reveal" role="dialog" aria-label={bookConfig.reveal.title}>
      <div className="reveal-bg" />
      <div className="reveal-rays" aria-hidden="true">
        <div className="rays rays-a" />
        <div className="rays rays-b" />
      </div>
      <div className="reveal-halo" aria-hidden="true" />
      <ParticleField variant="celebration" reduced={reduced} burstKey={burst} />

      <div className="reveal-content">
        <h1 className="reveal-title" aria-label={bookConfig.reveal.title}>
          {words.map((word, w) => (
            <span className="reveal-word" key={w} aria-hidden="true">
              {word.split('').map((ch) => {
                const i = index++;
                return (
                  <span className="reveal-letter" key={i} style={{ '--i': i } as React.CSSProperties}>
                    {ch}
                  </span>
                );
              })}
            </span>
          ))}
        </h1>

        <div className="reveal-rule" aria-hidden="true" />

        <p className="reveal-message">
          {bookConfig.reveal.message.map((line, i) => (
            <span key={i} className="reveal-line" style={{ '--l': i } as React.CSSProperties}>
              {line}
            </span>
          ))}
        </p>

        <button type="button" className={`reopen-btn ${showReopen ? 'show' : ''}`} onClick={onReopen} tabIndex={showReopen ? 0 : -1}>
          Open the book again
        </button>
      </div>
    </div>
  );
}
