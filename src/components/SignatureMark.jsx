import { useEffect, useId, useRef, useState } from 'react';
import {
  SIGNATURE_STROKES,
  SIGNATURE_TOTAL_MS,
} from '../data/signatureData';

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

function formatToday(d = new Date()) {
  const dd = String(d.getDate()).padStart(2, '0');
  const mmm = MONTHS[d.getMonth()];
  return `${dd}-${mmm}-${d.getFullYear()}`;
}

/* Extended viewBox leaves clean breathing room beneath the swoosh for the handwritten date */
const SIGNATURE_DATE_VIEWBOX = '5 14 236 224';

/* Real flex fountain-pen animated SVG signature + auto-updating handwritten DD-MMM-YYYY date.
 * Pure inline SVG — zero canvas, zero backdrop-filter, replays on footer entry or click/tap. */
export default function SignatureMark({ active }) {
  const uid = useId().replace(/:/g, '');
  const [playKey, setPlayKey] = useState(0);
  const [dateText, setDateText] = useState(() => formatToday());
  const wasActiveRef = useRef(false);

  // Keep date automatically synced to the viewer's present local date (midnight rollover + tab focus)
  useEffect(() => {
    let timer = 0;
    const syncDate = () => {
      const now = new Date();
      setDateText(formatToday(now));
      const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
      clearTimeout(timer);
      timer = setTimeout(syncDate, Math.max(1000, nextMidnight.getTime() - now.getTime()));
    };
    syncDate();
    const onVis = () => { if (!document.hidden) syncDate(); };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  useEffect(() => {
    if (active && !wasActiveRef.current) {
      setDateText(formatToday());
      setPlayKey((k) => k + 1);
    }
    wasActiveRef.current = active;
  }, [active]);

  const replay = () => {
    setDateText(formatToday());
    setPlayKey((k) => k + 1);
  };
  const gradId = `sig-ink-${uid}`;
  const dateClipId = `sig-date-clip-${uid}`;
  const dateDelayMs = SIGNATURE_TOTAL_MS + 110;

  return (
    <button
      type="button"
      className={`sig-mark ${active ? 'is-drawing' : ''}`}
      onClick={replay}
      aria-label={`Mohd Aman handwritten signature dated ${dateText} — click to replay`}
      title="Click to replay signature"
    >
      <svg
        key={playKey}
        viewBox={SIGNATURE_DATE_VIEWBOX}
        className="sig-mark__svg"
        fill="none"
        role="img"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={gradId}
            gradientUnits="userSpaceOnUse"
            x1="10"
            y1="24"
            x2="236"
            y2="215"
          >
            <stop offset="0%" stopColor="#fffef9" />
            <stop offset="48%" stopColor="#f2ebdd" />
            <stop offset="78%" stopColor="#e8cf95" />
            <stop offset="100%" stopColor="#ffca4d" />
          </linearGradient>

          {SIGNATURE_STROKES.map((s, i) =>
            s.kind === 'stroke' ? (
              <mask key={i} id={`${uid}-m-${i}`} maskUnits="userSpaceOnUse">
                <rect x="0" y="0" width="320" height="250" fill="#000" />
                <path
                  d={s.d}
                  pathLength="1"
                  fill="none"
                  stroke="#fff"
                  strokeWidth={s.maskWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={active ? 'sig-reveal' : 'sig-reveal-done'}
                  style={
                    active
                      ? {
                          animationDuration: `${s.dur}ms`,
                          animationDelay: `${s.start}ms`,
                        }
                      : undefined
                  }
                />
              </mask>
            ) : null
          )}

          {/* Left-to-right fountain-pen write-in mask for the date right beneath the underline */}
          <clipPath id={dateClipId}>
            <rect
              x="-6"
              y="-34"
              width="196"
              height="48"
              className={active ? 'sig-date-rect' : 'sig-date-rect-done'}
              style={active ? { animationDelay: `${dateDelayMs}ms` } : undefined}
            />
          </clipPath>
        </defs>

        {SIGNATURE_STROKES.map((s, i) =>
          s.kind === 'dot' ? (
            <circle
              key={i}
              cx={s.cx}
              cy={s.cy}
              r={s.r}
              fill={`url(#${gradId})`}
              className={active ? 'sig-dot' : 'sig-dot-done'}
              style={
                active
                  ? {
                      animationDelay: `${s.start}ms`,
                      transformOrigin: `${s.cx}px ${s.cy}px`,
                    }
                  : undefined
              }
            />
          ) : (
            <g key={i}>
              <path
                d={s.ribbon}
                fill={`url(#${gradId})`}
                mask={`url(#${uid}-m-${i})`}
              />
              {active && (
                <g
                  className="sig-nib"
                  style={{
                    offsetPath: `path('${s.d}')`,
                    animationDuration: `${s.dur}ms`,
                    animationDelay: `${s.start}ms`,
                  }}
                >
                  <circle cx="0" cy="0" r="6.5" fill="rgba(255, 202, 77, 0.28)" />
                  <circle cx="0" cy="0" r="2.2" fill="#fffaf0" />
                </g>
              )}
            </g>
          )
        )}

        {/* Present date in matching slender fountain-pen handwriting angled parallel to the swoosh */}
        <g transform="translate(64, 214) rotate(-22)">
          <g clipPath={`url(#${dateClipId})`}>
            <text
              x="0"
              y="0"
              className="sig-date-text"
              fill={`url(#${gradId})`}
            >
              {dateText}
            </text>
          </g>
        </g>
      </svg>
    </button>
  );
}
