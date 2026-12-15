import { useState } from 'react';
import type { CSSProperties } from 'react';
import './ChristmasTheme.css';

// The theme ends at midnight Vietnam time.
const endsAt = new Date('2027-01-01T00:00:00+07:00');

type ChristmasStyle = CSSProperties & {
  [property: `--xmas-${string}`]: string | number;
};

const flakes = Array.from({ length: 30 }, (_, i): ChristmasStyle => ({
  left: `${(17 + i * 37) % 100}%`,
  "--xmas-size": `${3 + (i * 7) % 6}px`,
  "--xmas-drift": `${14 + (i * 11) % 30}px`,
  "--xmas-speed": `${9 + (i * 13) % 12}s`,
  "--xmas-start": `-${(i * 8.3) % 24}s`,
  "--xmas-opacity": (35 + (i * 17) % 35) / 100,
}));

const bulbs = Array.from({ length: 48 }, (_, i): ChristmasStyle => ({
  "--xmas-bulb": ["#c8102e", "#f5c542", "#146b3a", "#f5dd9a"][i % 4],
  animationDelay: `-${(i * 0.71) % 3.8}s`,
}));

function Reindeer({ transform }: { transform: string }) {
  return (
    <g transform={transform} strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 25 1 20 M16 33l-4 9-9 4m24-13 4 7-6 7m17-17 8 7 10-2m-21-4 4 14 9 2" fill="none" stroke="#724131" strokeWidth="3" />
      <path d="M7 25c6-6 22-6 31-4l7-12 8 2 3 7-7 4-4 10c-8 7-24 5-33 1-5-2-7-5-5-8Z" fill="#a86542" />
      <path d="m47 12-5-3-2-8m3 7-6-4m13 6 2-7 5-2m-5 5 6-1" fill="none" stroke="#804c34" strokeWidth="2" />
      <path d="m46 16-5-3 1 5m3 3-4 8" fill="none" stroke="#f5c542" strokeWidth="2" />
      <circle cx="51" cy="14" r="1.3" fill="#33201c" />
      <circle cx="56" cy="17" r="2.1" fill="#c8102e" />
    </g>
  );
}

function Sleigh() {
  return (
    <svg className="xmas-sleigh" viewBox="0 0 258 82" aria-hidden="true">
      <path d="M6 47h5m-9 9h14M9 65h6" stroke="#f5c542" strokeWidth="2" strokeLinecap="round" />
      <path d="M70 43q37 9 77-8m-4 5q33 7 63-13" fill="none" stroke="#b58228" strokeWidth="1.7" />
      <Reindeer transform="translate(111 22)" />
      <Reindeer transform="translate(188 13)" />
      <path d="M22 58c-8-5-8-19-1-27s19-7 25 4l4 20Z" fill="#146b3a" />
      <path d="M20 34q11 4 19-4" fill="none" stroke="#f5c542" strokeWidth="2" />
      <path d="M42 55q1-21 13-22c8 0 15 10 16 22Z" fill="#c8102e" />
      <path d="M61 41q10 8 17-1" fill="none" stroke="#a40f28" strokeWidth="6" strokeLinecap="round" />
      <circle cx="78" cy="40" r="3" fill="#fdf6eb" />
      <circle cx="56" cy="28" r="8" fill="#efb290" />
      <path d="M49 29q4 5 8 2l7-3q2 11-7 12-7-1-8-11Z" fill="#fffaf2" />
      <path d="M47 24q-1-13 9-13 6 0 7 13Z" fill="#c8102e" />
      <path d="M47 24h16" stroke="#fffaf2" strokeWidth="4" strokeLinecap="round" />
      <circle cx="48" cy="13" r="3.5" fill="#fffaf2" />
      <path d="M34 62v12m39-12v12m-53 0h61q15 0 15-11" fill="none" stroke="#b58228" strokeWidth="3" strokeLinecap="round" />
      <path d="M19 48q18 12 46 5 13-3 16-10 9 1 7 9-5 15-31 16H35q-13 0-16-20Z" fill="#c8102e" stroke="#f5c542" strokeWidth="2" />
      <path d="M30 60q20 7 43-3" fill="none" stroke="#f5c542" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export default function ChristmasTheme({ variant = 'full' }: { variant?: 'full' }) {
  const [dismissed, setDismissed] = useState(false);

  if (new Date() >= endsAt) return null;

  return (
    <div className={`xmas-theme-${variant}`} data-html2canvas-ignore="true">
      <div className="xmas-lights" aria-hidden="true">
        {bulbs.map((style, i) => <span className="xmas-bulb" key={i} style={style} />)}
      </div>
      <div className="xmas-overlay">
        <div className="xmas-snow" aria-hidden="true">
          {flakes.map((style, i) => (
            <span className="xmas-flake" key={i} style={style} />
          ))}
        </div>
        <Sleigh />
        {!dismissed && (
          <div className="xmas-greeting">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M3.6 10.6l4-1-.9-4M20.4 13.4l-4 1 .9 4M3.6 13.4l4 1-.9 4M20.4 10.6l-4-1 .9-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span aria-hidden="true">Merry Christmas</span>
            <button className="xmas-close" type="button" aria-label="Đóng lời chúc Merry Christmas" onClick={() => setDismissed(true)}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="m4 4 8 8m0-8-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
