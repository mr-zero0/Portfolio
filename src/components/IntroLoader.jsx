import React, { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/portfolio';

/* Editorial architectural curtain preloader:
   1) Masked baseline wordmark rise + smooth 00 -> 100 monospace counter
   2) Crisp amber hairline rule sweeping across the bottom edge
   3) Seamless upward clip-path curtain wipe revealing the live hero */
export default function IntroLoader({ onComplete, onStartRide, onStrike }) {
  const [phase, setPhase] = useState('enter'); // enter -> hold -> lift -> done
  const [pct, setPct] = useState(0);
  const doneRef = useRef(false);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || window.scrollY > 24) {
      doneRef.current = true;
      onStrike?.();
      onStartRide?.();
      onComplete?.();
      return undefined;
    }

    const start = performance.now();
    const countDur = 760;
    let raf = 0;
    let t1 = 0;
    let t2 = 0;
    let t3 = 0;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / countDur);
      // Smooth cubic ease-out counter
      const eased = 1 - Math.pow(1 - t, 3);
      setPct(Math.round(eased * 100));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setPhase('hold');
        onStrike?.();
        t1 = window.setTimeout(() => {
          setPhase('lift');
          onStartRide?.();
        }, 160);
        t2 = window.setTimeout(() => {
          if (!doneRef.current) {
            doneRef.current = true;
            setPhase('done');
            onComplete?.();
          }
        }, 880);
      }
    };
    raf = requestAnimationFrame(tick);

    // Safety fallback so content is never trapped
    t3 = window.setTimeout(() => {
      if (!doneRef.current) {
        doneRef.current = true;
        setPhase('done');
        onStartRide?.();
        onComplete?.();
      }
    }, 2400);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [onComplete, onStartRide, onStrike]);

  if (phase === 'done') return null;

  const padded = String(pct).padStart(2, '0');

  return (
    <div className={`intro-loader intro-loader--${phase}`} aria-hidden="true">
      <div className="intro-loader__grid" />

      <div className="intro-loader__top">
        <span className="intro-loader__brand">
          <i className="intro-loader__dot" />
          {PROFILE.name.toUpperCase()} · PORTFOLIO 2026
        </span>
        <span className="intro-loader__count">{padded}%</span>
      </div>

      <div className="intro-loader__center">
        <div className="intro-loader__mask">
          <div className="intro-loader__word">{PROFILE.wordmark}</div>
        </div>
        <div className="intro-loader__mask">
          <div className="intro-loader__sub">
            {PROFILE.title.toUpperCase()} · HCLTECH · GENAI &amp; AGENTIC AI
          </div>
        </div>
      </div>

      <div className="intro-loader__bar">
        <div
          className="intro-loader__bar-fill"
          style={{ transform: `scaleX(${(pct / 100).toFixed(4)})` }}
        />
      </div>
    </div>
  );
}
