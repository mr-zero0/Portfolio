import React, { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/portfolio';

/* Hybrid intro combining konrad.design wordmark fill-and-scale
   with geoffreyheckmann.com's neonStrike gas-discharge ignition flicker */
export default function IntroLoader({ onComplete, onStartRide, onStrike }) {
  const [phase, setPhase] = useState('fill'); // fill -> strike -> grow -> done
  const [progress, setProgress] = useState(0);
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
    const fillDur = 580;
    let raf = 0;
    let t1 = 0;
    let t2 = 0;
    let t3 = 0;

    const tick = (now) => {
      const p = Math.min(1, (now - start) / fillDur);
      setProgress(p);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setPhase('strike');
        onStrike?.();
        t1 = window.setTimeout(() => {
          setPhase('grow');
          onStartRide?.();
        }, 420);
        t2 = window.setTimeout(() => {
          if (!doneRef.current) {
            doneRef.current = true;
            setPhase('done');
            onComplete?.();
          }
        }, 980);
      }
    };
    raf = requestAnimationFrame(tick);

    // Safety fallback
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

  const pct = (progress * 100).toFixed(1);
  return (
    <div className={`intro-loader intro-loader--${phase}`} aria-hidden="true">
      <div className="intro-loader__glow" />
      <div
        className={`intro-loader__word ${phase === 'strike' ? 'is-striking' : ''}`}
        style={{
          backgroundImage:
            phase === 'fill'
              ? `linear-gradient(90deg, #edece7 ${pct}%, #4d4c47 ${pct}%)`
              : 'linear-gradient(180deg, #fffdf8 0%, #edece7 72%, #ffba19 100%)',
        }}
      >
        {PROFILE.wordmark}
      </div>
      <div className="intro-loader__sub mono-dim">
        {phase === 'fill' ? 'INITIALIZING EXPERIENCE' : 'ONLINE · FDE / GENAI'}
      </div>
    </div>
  );
}
