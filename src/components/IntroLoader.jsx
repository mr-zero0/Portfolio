import React, { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/portfolio';

/* Exact konrad.design wordmark intro sequence:
   Starts centered at scale(0.2), fills left-to-right #7c7b76 -> #edece7,
   micro-bounces, then scales smoothly into its hero position. */
export default function IntroLoader({ onComplete, onStartRide }) {
  const [phase, setPhase] = useState('fill'); // fill -> grow -> done
  const [progress, setProgress] = useState(0);
  const doneRef = useRef(false);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || window.scrollY > 24) {
      doneRef.current = true;
      onStartRide?.();
      onComplete?.();
      return undefined;
    }

    const start = performance.now();
    const fillDur = 820;
    let raf = 0;
    let timer1 = 0;
    let timer2 = 0;

    const tick = (now) => {
      const p = Math.min(1, (now - start) / fillDur);
      setProgress(p);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setPhase('grow');
        timer1 = window.setTimeout(() => onStartRide?.(), 300);
        timer2 = window.setTimeout(() => {
          if (!doneRef.current) {
            doneRef.current = true;
            setPhase('done');
            onComplete?.();
          }
        }, 760);
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer1);
      window.clearTimeout(timer2);
    };
  }, [onComplete, onStartRide]);

  if (phase === 'done') return null;

  const pct = (progress * 100).toFixed(1);
  return (
    <div className={`intro-loader intro-loader--${phase}`} aria-hidden="true">
      <div
        className="intro-loader__word"
        style={{
          backgroundImage: `linear-gradient(90deg, #edece7 ${pct}%, #5c5b56 ${pct}%)`,
        }}
      >
        {PROFILE.wordmark}
      </div>
    </div>
  );
}
