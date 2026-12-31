import { useEffect, useId, useRef, useState } from 'react';
import {
  SIGNATURE_VIEWBOX,
  SIGNATURE_STROKES,
} from '../data/signatureData';

/* Real fountain-pen animated SVG signature (pure vector, zero canvas / zero blur).
 * Replays naturally whenever the footer enters view or when clicked/tapped. */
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
            x1="12"
            y1="20"
            x2="292"
            y2="180"
          >
            <stop offset="0%" stopColor="#fffdf8" />
            <stop offset="58%" stopColor="#efeae0" />
            <stop offset="100%" stopColor="#e8c776" />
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
            <path
              key={i}
              d={s.ribbon}
              fill={`url(#${gradId})`}
              mask={`url(#${uid}-m-${i})`}
            />
          )
        )}
      </svg>
    </button>
  );
}
