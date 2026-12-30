import React, { useCallback, useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/portfolio';
import IntroNoiseField from './IntroNoiseField';

/* Cinematic Three-Acts Preloader inspired by geoffreyheckmann.com/en:
   - ACT I  (0.00s -> 2.20s): Swirling chaos storm of gossamer orbital threads & ember spatter
   - ACT II (2.20s -> 4.55s): Bottom-up noise-staggered accretion assembling into sculptural gyroid
   - HOLD   (4.55s -> 5.70s): Resolved form crystallizes at 100%, amber glow & lamp strike trigger
   - LIFT   (5.70s -> 6.65s): Seamless upward curtain wipe + storm dispersion straight into live Hero */
export default function IntroLoader({ onComplete, onStartRide, onStrike }) {
  const [phase, setPhase] = useState('noise'); // noise -> form -> hold -> lift -> done
  const [pct, setPct] = useState(0);
  const doneRef = useRef(false);
  const skippedRef = useRef(false);
  const fieldRef = useRef({ act: 0, fade: 1, lift: 0 });

  const finishNow = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    skippedRef.current = true;
    onStrike?.();
    onStartRide?.();
    setPhase('done');
    onComplete?.();
  }, [onComplete, onStartRide, onStrike]);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || window.scrollY > 24) {
      finishNow();
      return undefined;
    }

    // Clamped dt accumulator guarantees slow cold-load frames / shader compiles
    // never swallow the intro on fresh refresh, while still finishing reliably.
    let elapsedMs = 0;
    let lastNow = 0;
    const noiseEnd = 2200;
    const totalHoldStart = 4550;
    const liftStart = 5700;
    const finishAt = 6650;

    let raf = 0;
    let curPhase = 'noise';
    let struck = false;
    let riding = false;

    const tick = (now) => {
      if (skippedRef.current || doneRef.current) return;
      if (lastNow === 0) {
        lastNow = now;
      } else {
        const dtMs = Math.min(140, Math.max(0, now - lastNow));
        lastNow = now;
        elapsedMs += dtMs;
      }
      const ms = elapsedMs;

      // Smooth ease-in-out progress synced to the 3 acts (00 -> 45 -> 99 -> 100%)
      const pCount = Math.min(1, ms / totalHoldStart);
      const easedPct = pCount < 0.5
        ? 2 * pCount * pCount
        : 1 - Math.pow(-2 * pCount + 2, 2) / 2;
      setPct(Math.round(easedPct * 100));

      // Drive the WebGL Three-Acts shader directly via ref (60fps, zero React churn!)
      if (ms < noiseEnd) {
        const u = ms / noiseEnd;
        fieldRef.current.act = u * 0.14;
        fieldRef.current.fade = Math.min(1, 0.4 + (ms / 320) * 0.6);
        fieldRef.current.lift = 0;
      } else if (ms < totalHoldStart) {
        const u = (ms - noiseEnd) / (totalHoldStart - noiseEnd);
        // Smoothstep into assembled sculptural gyroid
        const e = u * u * (3 - 2 * u);
        fieldRef.current.act = 0.14 + e * 0.86;
        fieldRef.current.fade = 1;
        fieldRef.current.lift = 0;
        if (curPhase !== 'form') {
          curPhase = 'form';
          setPhase('form');
        }
      } else if (ms < liftStart) {
        fieldRef.current.act = 1.0;
        fieldRef.current.fade = 1;
        fieldRef.current.lift = 0;
        if (curPhase !== 'hold') {
          curPhase = 'hold';
          setPhase('hold');
        }
        if (!struck) {
          struck = true;
          onStrike?.();
        }
      } else if (ms < finishAt) {
        const u = (ms - liftStart) / (finishAt - liftStart);
        fieldRef.current.act = 1.0;
        fieldRef.current.fade = Math.max(0, 1 - u * 1.15);
        fieldRef.current.lift = u * u;
        if (curPhase !== 'lift') {
          curPhase = 'lift';
          setPhase('lift');
        }
        if (!riding) {
          riding = true;
          onStartRide?.();
        }
      } else {
        doneRef.current = true;
        setPhase('done');
        onComplete?.();
        return;
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    // Hard safety net (only fires if rAF completely stalls for 26s)
    const safety = window.setTimeout(() => {
      if (!doneRef.current) {
        doneRef.current = true;
        setPhase('done');
        onStrike?.();
        onStartRide?.();
        onComplete?.();
      }
    }, 26000);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(safety);
    };
  }, [finishNow, onComplete, onStartRide, onStrike]);

  if (phase === 'done') return null;

  const padded = String(pct).padStart(2, '0');
  const actMeta =
    phase === 'noise'
      ? { label: 'ACT I · NOISE', line: 'Turning ambiguity into signal.' }
      : phase === 'form'
      ? { label: 'ACT II · FORM', line: 'Structuring systems & architecture.' }
      : { label: 'ACT III · READY', line: 'Engineered for production.' };

  return (
    <div className={`intro-loader intro-loader--${phase}`}>
      <IntroNoiseField progressRef={fieldRef} />
      <div className="intro-loader__grid" aria-hidden="true" />
      <div className="intro-loader__vignette" aria-hidden="true" />

      <div className="intro-loader__top" aria-hidden="true">
        <span className="intro-loader__brand">
          <i className="intro-loader__dot" />
          {PROFILE.name.toUpperCase()} · PORTFOLIO 2026
        </span>
        <span className="intro-loader__count">{padded}%</span>
      </div>

      <div className="intro-loader__center" aria-hidden="true">
        <span className="intro-loader__act">{actMeta.label}</span>
        <div className="intro-loader__mask">
          <div className="intro-loader__word">
            <span>{PROFILE.wordmark.split(' ')[0]}</span>{' '}
            <em className="intro-loader__word-italic">{PROFILE.wordmark.split(' ').slice(1).join(' ')}</em>
          </div>
        </div>
        <div className="intro-loader__mask">
          <div className="intro-loader__sub">{actMeta.line}</div>
        </div>
        <div className="intro-loader__act-rail">
          <span className={phase === 'noise' ? 'is-on' : ''} />
          <span className={phase === 'form' ? 'is-on' : ''} />
          <span className={phase === 'hold' || phase === 'lift' ? 'is-on' : ''} />
        </div>
      </div>

      <div className="intro-loader__bottom">
        <div className="intro-loader__bar" aria-hidden="true">
          <div
            className="intro-loader__bar-fill"
            style={{ transform: `scaleX(${(pct / 100).toFixed(4)})` }}
          />
        </div>
        <button type="button" className="intro-loader__skip" onClick={finishNow}>
          SKIP →
        </button>
      </div>
    </div>
  );
}
