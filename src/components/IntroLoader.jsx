import React, { useCallback, useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/portfolio';
import IntroNoiseField from './IntroNoiseField';

/* Kinetic Glyph Scramble -> Sculptural Slot-Lock -> Molten Specular Sweep Preloader.
   Synced 1:1 to the Three-Acts WebGL gyroid assembly (zero per-frame React churn):
   - ACT I  (0.00s -> 2.20s): Name is concealed inside drifting signal-noise glyphs
   - ACT II (2.20s -> 4.55s): Letters crystallize one by one (tracking tightens, rise + lock glint)
   - HOLD   (4.55s -> 5.70s): Full specular light sweep + hairline rule bloom as gyroid holds 100%
   - LIFT   (5.70s -> 6.65s): Curtain lifts while the resolved wordmark drifts upward into Hero */

const NOISE_GLYPHS = '01+×/\\#*=—·ABCDEFGHJKLMNPRSTUVWXYZ';
const WORD_FIRST = PROFILE.wordmark.split(' ')[0] || 'Mohd';
const WORD_LAST = PROFILE.wordmark.split(' ').slice(1).join(' ') || 'Aman';
const FULL_CHARS = [...WORD_FIRST, ' ', ...WORD_LAST];
const NON_SPACE_INDICES = FULL_CHARS.map((ch, i) => (ch === ' ' ? -1 : i)).filter((i) => i >= 0);

function randomGlyph(seed) {
  const idx = Math.abs(Math.floor(seed)) % NOISE_GLYPHS.length;
  return NOISE_GLYPHS[idx];
}

export default function IntroLoader({ onComplete, onStartRide, onStrike }) {
  const [phase, setPhase] = useState('noise'); // noise -> form -> hold -> lift -> done
  const [pct, setPct] = useState(0);
  const doneRef = useRef(false);
  const skippedRef = useRef(false);
  const fieldRef = useRef({ act: 0, fade: 1, lift: 0 });
  const charRefs = useRef([]);
  const subRef = useRef(null);
  const wordWrapRef = useRef(null);
  const lockedRef = useRef(FULL_CHARS.map(() => false));

  const finishNow = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    skippedRef.current = true;
    try {
      window.sessionStorage.setItem('aman_intro_seen', '1');
    } catch {
      /* ignore restricted storage */
    }
    onStrike?.();
    onStartRide?.();
    setPhase('done');
    onComplete?.();
  }, [onComplete, onStartRide, onStrike]);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let seenThisSession = false;
    let forceReplay = false;
    try {
      forceReplay = new URLSearchParams(window.location.search).get('intro') === '1';
      seenThisSession = !forceReplay && window.sessionStorage.getItem('aman_intro_seen') === '1';
    } catch {
      seenThisSession = false;
    }
    if (reduced || seenThisSession || window.scrollY > 24) {
      finishNow();
      return undefined;
    }

    let elapsedMs = 0;
    let lastNow = 0;
    let lastScrambleBucket = -1;
    let lastSubText = '';

    const noiseEnd = 2200;
    const totalHoldStart = 4550;
    const liftStart = 5700;
    const finishAt = 6650;

    // Seed initial character spans with noise glyphs so frame 0 NEVER flashes the plain name
    FULL_CHARS.forEach((ch, i) => {
      const el = charRefs.current[i];
      if (!el || ch === ' ') return;
      el.textContent = randomGlyph(i * 7 + 3);
      el.dataset.state = 'noise';
    });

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

      // Smooth ease-in-out progress synced to the 3 acts (00 -> 100%)
      const pCount = Math.min(1, ms / totalHoldStart);
      const easedPct = pCount < 0.5
        ? 2 * pCount * pCount
        : 1 - Math.pow(-2 * pCount + 2, 2) / 2;
      setPct(Math.round(easedPct * 100));

      // Update tracking / wordmark choreography smoothly (synced to faster text lock-in)
      if (wordWrapRef.current) {
        const formU = Math.max(0, Math.min(1, (ms - 1050) / 1650));
        const eForm = 1 - Math.pow(1 - formU, 3);
        const trackEm = (0.12 - eForm * 0.12).toFixed(4); // 0.12em airy noise -> 0em natural cursive flow
        const liftShift = ms >= liftStart
          ? -((ms - liftStart) / (finishAt - liftStart)) * 28
          : 0;
        const scale = ms >= liftStart
          ? 1 + ((ms - liftStart) / (finishAt - liftStart)) * 0.045
          : 0.96 + eForm * 0.04;
        wordWrapRef.current.style.letterSpacing = `${trackEm}em`;
        wordWrapRef.current.style.transform = `translate3d(0, ${liftShift.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      }

      // Per-character kinetic scramble & faster staggered lock-in (resolves ~1.5s sooner!)
      const bucket = Math.floor(ms / 45); // ~22Hz snappy ticker scramble
      const totalChars = NON_SPACE_INDICES.length;
      const shouldStepGlyphs = bucket !== lastScrambleBucket;
      if (shouldStepGlyphs) lastScrambleBucket = bucket;

      NON_SPACE_INDICES.forEach((charIdx, orderIdx) => {
        const el = charRefs.current[charIdx];
        if (!el) return;
        const ch = FULL_CHARS[charIdx];
        // Spread locks crisply from 1150ms -> 2650ms so full cursive name settles early
        const lockAt = 1150 + (orderIdx / Math.max(1, totalChars - 1)) * 1500;

        if (ms < lockAt) {
          if (shouldStepGlyphs) {
            // Brief soft drift phase in Act I, waking up just before lock
            const preFade = Math.max(0, Math.min(1, (ms - 80) / 420));
            const approaching = ms > lockAt - 360;
            el.textContent = randomGlyph(bucket * 17 + charIdx * 31 + charIdx * charIdx * 7 + orderIdx * 11);
            el.dataset.state = approaching ? 'primed' : 'noise';
            const waveY = Math.sin(ms * 0.0042 + orderIdx * 0.9) * (approaching ? 6 : 10);
            el.style.opacity = approaching ? '0.92' : String((0.28 + 0.34 * preFade).toFixed(2));
            el.style.transform = `translate3d(0, ${waveY.toFixed(1)}px, 0)`;
          }
        } else if (!lockedRef.current[charIdx]) {
          lockedRef.current[charIdx] = true;
          el.textContent = ch;
          el.dataset.state = 'locked';
          el.style.opacity = '1';
          el.style.transform = 'translate3d(0, 0, 0)';
        }
      });

      // Subtle subtitle scramble-to-copy sync (no plain jump)
      if (subRef.current && shouldStepGlyphs) {
        const targetSub =
          ms < noiseEnd
            ? 'Turning ambiguity into signal.'
            : ms < totalHoldStart
            ? 'Structuring systems & architecture.'
            : 'Engineered for production.';
        const subStart = ms < noiseEnd ? 0 : ms < totalHoldStart ? noiseEnd : totalHoldStart;
        const subU = Math.max(0, Math.min(1, (ms - subStart) / 440));
        const revealCount = Math.floor(subU * targetSub.length);
        const built = targetSub
          .split('')
          .map((c, i) => (c === ' ' || i < revealCount ? c : randomGlyph(bucket * 19 + i * 29 + i * i * 3)))
          .join('');
        if (built !== lastSubText) {
          lastSubText = built;
          subRef.current.textContent = built;
        }
      }

      // Drive the WebGL Three-Acts shader directly via ref (60fps)
      if (ms < noiseEnd) {
        const u = ms / noiseEnd;
        fieldRef.current.act = u * 0.14;
        fieldRef.current.fade = Math.min(1, 0.4 + (ms / 320) * 0.6);
        fieldRef.current.lift = 0;
      } else if (ms < totalHoldStart) {
        const u = (ms - noiseEnd) / (totalHoldStart - noiseEnd);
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
        try { window.sessionStorage.setItem('aman_intro_seen', '1'); } catch { /* ignore */ }
        setPhase('done');
        onComplete?.();
        return;
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    const safety = window.setTimeout(() => {
      if (!doneRef.current) {
        doneRef.current = true;
        try { window.sessionStorage.setItem('aman_intro_seen', '1'); } catch { /* ignore */ }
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
  const actLabel =
    phase === 'noise'
      ? 'ACT I · NOISE'
      : phase === 'form'
      ? 'ACT II · FORM'
      : 'ACT III · READY';

  const firstLen = WORD_FIRST.length;

  return (
    <div className={`intro-loader intro-loader--${phase}`}>
      <IntroNoiseField progressRef={fieldRef} />
      <div className="intro-loader__grid" aria-hidden="true" />
      <div className="intro-loader__vignette" aria-hidden="true" />

      <div className="intro-loader__top" aria-hidden="true">
        <span className="intro-loader__brand">
          <i className="intro-loader__dot" />
          {PROFILE.name.toUpperCase()} · PORTFOLIO 2027
        </span>
        <span className="intro-loader__count">{padded}%</span>
      </div>

      <div className="intro-loader__center" aria-hidden="true">
        <span className="intro-loader__act">{actLabel}</span>

        <div className="intro-loader__word-stage">
          <div
            ref={wordWrapRef}
            className={`intro-loader__word ${phase === 'hold' || phase === 'lift' ? 'is-resolved' : ''}`}
            aria-label={PROFILE.wordmark}
          >
            {FULL_CHARS.map((ch, i) => {
              if (ch === ' ') {
                return <span key={i} className="intro-ch-space">&nbsp;</span>;
              }
              const isLast = i > firstLen;
              return (
                <span
                  key={i}
                  ref={(el) => { charRefs.current[i] = el; }}
                  className={`intro-ch ${isLast ? 'intro-ch--italic' : 'intro-ch--first'}`}
                  data-state="noise"
                >
                  {randomGlyph(i * 7 + 3)}
                </span>
              );
            })}
          </div>
          {/* Optical amber scan-sweep crossing the wordmark once resolved */}
          {(phase === 'form' || phase === 'hold') && (
            <span className={`intro-word-beam ${phase === 'hold' ? 'is-sweep' : ''}`} aria-hidden="true" />
          )}
        </div>

        <span className={`intro-loader__flourish ${phase === 'hold' || phase === 'lift' ? 'is-on' : ''}`} />

        <div className="intro-loader__mask">
          <div ref={subRef} className="intro-loader__sub">
            Turning ambiguity into signal.
          </div>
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
