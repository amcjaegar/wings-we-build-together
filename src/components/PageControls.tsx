interface Props {
  visible: boolean;
  canPrev: boolean;
  /** At the very last page the "next" control becomes the seal that closes the book. */
  mode: 'next' | 'close';
  disabled: boolean;
  onPrev: () => void;
  onNext: () => void;
}

function Clasp({ children }: { children: React.ReactNode }) {
  return (
    <span className="clasp" aria-hidden="true">
      <svg className="clasp-ring" viewBox="0 0 64 64" fill="none" stroke="currentColor">
        <circle cx="32" cy="32" r="29.5" strokeWidth="1.4" />
        <circle cx="32" cy="32" r="25" strokeWidth=".8" strokeDasharray="1.6 3.2" />
        <circle cx="32" cy="32" r="21" strokeWidth=".8" />
        {Array.from({ length: 8 }).map((_, i) => (
          <path key={i} d="M32 0.8v5" strokeWidth="1.2" transform={`rotate(${i * 45} 32 32)`} />
        ))}
      </svg>
      <span className="clasp-core">{children}</span>
    </span>
  );
}

/** The ornamental golden page-turn controls, always in the same place. */
export function PageControls({ visible, canPrev, mode, disabled, onPrev, onNext }: Props) {
  return (
    <>
      <button
        type="button"
        className={`nav-btn nav-prev ${visible && canPrev ? 'show' : ''}`}
        onClick={onPrev}
        disabled={disabled || !visible || !canPrev}
        aria-label="Previous page"
        title="Previous page"
        tabIndex={visible && canPrev ? 0 : -1}
      >
        <Clasp>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14.5 5.5L8 12l6.5 6.5" />
          </svg>
        </Clasp>
      </button>

      <button
        type="button"
        className={`nav-btn nav-next ${mode === 'close' ? 'is-close' : ''} ${visible ? 'show' : ''}`}
        onClick={onNext}
        disabled={disabled || !visible}
        aria-label={mode === 'close' ? 'Close the book' : 'Next page'}
        title={mode === 'close' ? 'Close the book' : 'Next page'}
        tabIndex={visible ? 0 : -1}
      >
        <Clasp>
          {mode === 'close' ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 6.5c3-1.5 6-1.5 8 .5 2-2 5-2 8-.5v11c-3-1.5-6-1.5-8 .5-2-2-5-2-8-.5z" />
              <path d="M12 7v11" />
              <path d="M12 2.2l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" fill="currentColor" stroke="none" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9.5 5.5L16 12l-6.5 6.5" />
            </svg>
          )}
        </Clasp>
        {mode === 'close' && <span className="nav-caption">Close the book</span>}
      </button>
    </>
  );
}
