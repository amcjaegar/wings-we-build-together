import { useEffect, useRef, useState } from 'react';

interface Props {
  musicOn: boolean;
  volume: number;
  started: boolean;
  reduced: boolean;
  onToggleMusic: () => void;
  onVolume: (v: number) => void;
  onToggleMotion: () => void;
}

/** Quiet controls in the corner: music on/off, volume, and gentle-motion mode. */
export function MusicPlayer({ musicOn, volume, started, reduced, onToggleMusic, onVolume, onToggleMotion }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('pointerdown', away);
    return () => window.removeEventListener('pointerdown', away);
  }, [open]);

  return (
    <div className="dock" ref={ref}>
      <div className={`volume-pop ${open ? 'open' : ''}`}>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(e: { target: { value: string } }) => onVolume(parseFloat(e.target.value))}
          aria-label="Music volume"
          style={{ '--fill': `${Math.round(volume * 100)}%` } as React.CSSProperties}
        />
      </div>

      <button
        type="button"
        className={`dock-btn ${musicOn ? 'active' : ''}`}
        onClick={onToggleMusic}
        aria-pressed={musicOn}
        aria-label={musicOn ? 'Turn the music off' : 'Turn the music on'}
        title={musicOn ? 'Music on' : 'Music off'}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 17.5V6l10-2v11.5" />
          <circle cx="6.5" cy="17.5" r="2.5" />
          <circle cx="16.5" cy="15.5" r="2.5" />
          {!musicOn && <path d="M3 3l18 18" />}
        </svg>
        {started && musicOn && <span className="eq" aria-hidden="true"><i /><i /><i /></span>}
      </button>

      <button
        type="button"
        className={`dock-btn ${open ? 'active' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Music volume"
        title="Volume"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 10v4h3.5L12 18V6L7.5 10z" />
          <path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11" />
        </svg>
      </button>

      <button
        type="button"
        className={`dock-btn ${reduced ? 'active' : ''}`}
        onClick={onToggleMotion}
        aria-pressed={reduced}
        aria-label={reduced ? 'Turn magical motion back on' : 'Reduce motion'}
        title={reduced ? 'Gentle motion is on' : 'Reduce motion'}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
          <path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z" />
          {reduced && <path d="M3 3l18 18" />}
        </svg>
      </button>
    </div>
  );
}
