import { useEffect, useId, useRef, useState } from 'react';
import {
  SIGNATURE_VIEWBOX,
  SIGNATURE_STROKES,
} from '../data/signatureData';

/* Real flex fountain-pen animated SVG signature (oblique thick/thin contrast + hairlines + subtle nib glint).
 * Pure inline SVG — zero canvas, zero backdrop-filter, replays on footer entry or click/tap. */
export default function SignatureMark({ active }) {
  const uid = useId().replace(/:/g, '');
  const [playKey, setPlayKey] = useState(0);
  const wasActiveRef = useRef(false);

  useEffect(() => {
    if (active && !wasActiveRef.current) {
      setPlayKey((k) => k + 1);
    }
    wasActiveRef.current = active;
  }, [active]);

  const replay = () => setPlayKey((k) => k + 1);
  const gradId = `sig-ink-${uid}`;

  return (
    <button
      type="button"
      className={`sig-mark ${active ? 'is-drawing' : ''}`}
      onClick={replay}
      aria-label="Mohd Aman handwritten signature — click to replay"
      title="Click to replay signature"
    >
      <svg
        key={playKey}
        viewBox={SIGNATURE_VIEWBOX}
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
            y2="190"
          >
            <stop offset="0%" stopColor="#fffef9" />
            <stop offset="48%" stopColor="#f2ebdd" />
            <stop offset="78%" stopColor="#e8cf95" />
            <stop offset="100%" stopColor="#ffca4d" />
          </linearGradient>

          {SIGNATURE_STROKES.map((s, i) =>
            s.kind === 'stroke' ? (
              <mask key={i} id={`${uid}-m-${i}`} maskUnits="userSpaceOnUse">
                <rect x="0" y="0" width="320" height="220" fill="#000" />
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
      </svg>
    </button>
  );
}
