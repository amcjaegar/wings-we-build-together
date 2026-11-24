interface Props {
  /** Horizontal position inside the book frame, in px. */
  x: number;
  /** Where the ribbon emerges (the bottom edge of the page), in px from the frame top. */
  y: number;
  label: string;
  /** Delay so the ribbon only appears once the page has finished turning. */
  delayMs: number;
}

/**
 * The ribbon bookmark. It is rendered by the viewer on whichever page is the
 * last page of the book, so it always rests at the end of the latest chapter.
 */
export function Bookmark({ x, y, label, delayMs }: Props) {
  return (
    <div className="bookmark" style={{ left: x, top: y, animationDelay: `${delayMs}ms` }} role="img" aria-label={label}>
      <svg className="ribbon" viewBox="0 0 44 172" width="40" height="156" aria-hidden="true">
        <defs>
          <linearGradient id="ribbonFill" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#5e1228" />
            <stop offset="0.45" stopColor="#8e2342" />
            <stop offset="1" stopColor="#4f0f22" />
          </linearGradient>
        </defs>
        <path d="M3 0h38v168l-19-15L3 168z" fill="url(#ribbonFill)" stroke="#d9b25f" strokeWidth="1" />
        <path d="M8 0v150M36 0v150" stroke="#e8cf8c" strokeWidth=".8" strokeDasharray="2 3.2" opacity=".75" />
        <path d="M22 62l2.2 6.8 6.8 2.2-6.8 2.2L22 80l-2.2-6.8L13 71l6.8-2.2z" fill="#f1dc9b" opacity=".9" />
      </svg>
      <div className="bm-tag">
        <span>{label}</span>
      </div>
    </div>
  );
}
