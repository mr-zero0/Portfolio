import React, { useEffect, useRef } from 'react';

/* Articulated architectural desk lamp that physically pivots & throws a
   volumetric warm tungsten cone across the hero wordmark ("Mohd Aman").
   Zero React re-renders: all 60fps lamp kinematics update DOM refs/CSS vars. */
export default function HeroDeskLamp({ text = 'Mohd Aman', ready = false }) {
  const stageRef = useRef(null);
  const headPivotRef = useRef(null);
  const armUpperRef = useRef(null);
  const armLowerRef = useRef(null);
  const beamRef = useRef(null);
  const bulbGlowRef = useRef(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let t0 = performance.now();
    let pointerTarget = null; // 0..1 across wordmark when hovering hero
    let smoothX = 0.5;
    let smoothTilt = 0;

    const heroEl = stage.closest('.layer--hero');

    const onPointerMove = (e) => {
      if (reduced) return;
      const rect = stage.getBoundingClientRect();
      if (e.clientY < rect.top - 220 || e.clientY > rect.bottom + 140) {
        pointerTarget = null;
        return;
      }
      const norm = (e.clientX - rect.left) / Math.max(1, rect.width);
      pointerTarget = Math.max(0.06, Math.min(0.94, norm));
    };

    const onPointerLeave = () => {
      pointerTarget = null;
    };

    if (heroEl) {
      heroEl.addEventListener('pointermove', onPointerMove, { passive: true });
      heroEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
    }

    const updateKinematics = (xNorm, flicker) => {
      const pct = xNorm * 100;
      stage.style.setProperty('--lamp-x', `${pct.toFixed(2)}%`);
      stage.style.setProperty('--lamp-intensity', flicker.toFixed(3));

      // Physical lamp head sits near x=50%, top=18 in viewBox 0..1000 x 0..180
      // Compute sweep target point on the wordmark plane below (x=120..880, y=280)
      const targetX = 95 + xNorm * 810;
      const targetY = 300;

      // Subtle articulated arm sway so the entire desk lamp feels alive & weighted
      const sway = (xNorm - 0.5) * 64;
      const shoulderX = 112;
      const shoulderY = 12;
      const elbowX = 320 + sway * 0.5;
      const elbowY = 48 - Math.abs(xNorm - 0.5) * 18;
      const headX = 500 + sway * 1.45;
      const headY = 26 + Math.abs(xNorm - 0.5) * 8;

      if (armLowerRef.current) {
        armLowerRef.current.setAttribute('x1', String(shoulderX));
        armLowerRef.current.setAttribute('y1', String(shoulderY));
        armLowerRef.current.setAttribute('x2', elbowX.toFixed(1));
        armLowerRef.current.setAttribute('y2', elbowY.toFixed(1));
      }
      if (armUpperRef.current) {
        armUpperRef.current.setAttribute('x1', elbowX.toFixed(1));
        armUpperRef.current.setAttribute('y1', elbowY.toFixed(1));
        armUpperRef.current.setAttribute('x2', headX.toFixed(1));
        armUpperRef.current.setAttribute('y2', headY.toFixed(1));
      }

      // Aim shade directly toward targetX on the wordmark
      const dx = targetX - headX;
      const dy = targetY - (headY + 26);
      const aimDeg = (Math.atan2(dx, dy) * 180) / Math.PI;
      const clampedDeg = -Math.max(-44, Math.min(44, aimDeg * 0.72));

      if (headPivotRef.current) {
        headPivotRef.current.setAttribute(
          'transform',
          `translate(${headX.toFixed(1)}, ${headY.toFixed(1)}) rotate(${clampedDeg.toFixed(2)})`
        );
      }

      // Align volumetric cone apex straight out of the lamp shade mouth
      const mouthPct = (headX / 1000) * 100;
      const spreadLeft = Math.max(-4, pct - 24);
      const spreadRight = Math.min(104, pct + 24);
      if (beamRef.current) {
        beamRef.current.style.clipPath = `polygon(${(mouthPct - 2.6).toFixed(2)}% 0%, ${(mouthPct + 2.6).toFixed(2)}% 0%, ${spreadRight.toFixed(2)}% 100%, ${spreadLeft.toFixed(2)}% 100%)`;
        beamRef.current.style.opacity = (0.72 * flicker).toFixed(3);
      }
      if (bulbGlowRef.current) {
        bulbGlowRef.current.style.left = `${mouthPct.toFixed(2)}%`;
        bulbGlowRef.current.style.opacity = (0.85 * flicker).toFixed(3);
      }
    };

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const t = (now - t0) * 0.001;

      if (reduced) {
        updateKinematics(0.5, 1);
        return;
      }

      // Smooth sweeping pendulum across every letter of "Mohd Aman" (time-based for consistent motion!)
      const dt = Math.min(0.12, Math.max(0.001, (now - lastNow) * 0.001));
      lastNow = now;
      const autoX = 0.5 + Math.sin(t * 0.85) * 0.39 + Math.sin(t * 1.7 + 0.5) * 0.04;
      const goalX = pointerTarget !== null ? pointerTarget * 0.84 + autoX * 0.16 : autoX;
      smoothX += (goalX - smoothX) * (1 - Math.exp(-dt * 4.8));
      smoothTilt += ((goalX - smoothX) - smoothTilt) * (1 - Math.exp(-dt * 6));

      // Subtle warm tungsten filament hum (zero harsh strobe)
      const flicker = 0.94 + Math.sin(t * 5.2) * 0.025 + Math.sin(t * 11.7) * 0.015;
      updateKinematics(smoothX, flicker);
    };

    let lastNow = performance.now();
    updateKinematics(0.22, 1);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      if (heroEl) {
        heroEl.removeEventListener('pointermove', onPointerMove);
        heroEl.removeEventListener('pointerleave', onPointerLeave);
      }
    };
  }, []);

  const chars = Array.from(text);

  return (
    <div ref={stageRef} className={`hero-lamp-stage ${ready ? 'is-ready' : ''}`}>
      {/* Articulated matte-charcoal & brass architect desk lamp SVG */}
      <div className="hero-lamp-rig" aria-hidden="true">
        <svg viewBox="0 0 1000 112" className="hero-lamp-svg" preserveAspectRatio="xMidYMin meet">
          <defs>
            <linearGradient id="lampShadeGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3c3a35" />
              <stop offset="48%" stopColor="#1e1d1a" />
              <stop offset="100%" stopColor="#100f0d" />
            </linearGradient>
            <linearGradient id="lampBrass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffdc88" />
              <stop offset="55%" stopColor="#ffba19" />
              <stop offset="100%" stopColor="#a86d00" />
            </linearGradient>
            <radialGradient id="lampBulbGrad" cx="50%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fffef6" />
              <stop offset="45%" stopColor="#ffe08d" />
              <stop offset="100%" stopColor="#ff9f19" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="lampRailGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(255,186,25,0)" />
              <stop offset="14%" stopColor="rgba(255,186,25,0.42)" />
              <stop offset="42%" stopColor="rgba(255,255,255,0.18)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </linearGradient>
          </defs>

          {/* Full-width gallery track rail with end-caps & clamp carriage */}
          <line x1="20" y1="12" x2="980" y2="12" stroke="url(#lampRailGrad)" strokeWidth="2" strokeLinecap="round" />
          <circle cx="20" cy="12" r="3" fill="#47433b" />
          <circle cx="980" cy="12" r="3" fill="#47433b" />
          <rect x="82" y="5" width="60" height="14" rx="4" fill="#23221e" stroke="#625a48" strokeWidth="1.2" />
          <circle cx="112" cy="12" r="5" fill="url(#lampBrass)" />

          {/* Twin articulated struts */}
          <line
            ref={armLowerRef}
            x1="112"
            y1="12"
            x2="320"
            y2="48"
            stroke="#34322d"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <line
            ref={armUpperRef}
            x1="335"
            y1="46"
            x2="500"
            y2="26"
            stroke="#2a2925"
            strokeWidth="5.5"
            strokeLinecap="round"
          />

          {/* Brass elbow tension springs/knobs hint */}
          <g ref={headPivotRef} transform="translate(500, 26) rotate(0)">
            {/* Neck cap */}
            <rect x="-13" y="-6" width="26" height="16" rx="5" fill="#24231f" stroke="url(#lampBrass)" strokeWidth="1.2" />
            {/* Iconic flared dome table-lamp shade */}
            <path
              d="M-17,8 L17,8 L49,44 L-49,44 Z"
              fill="url(#lampShadeGrad)"
              stroke="#5b5548"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {/* Brass trim rim */}
            <line x1="-49" y1="44" x2="49" y2="44" stroke="url(#lampBrass)" strokeWidth="2.4" strokeLinecap="round" />
            {/* Glowing tungsten inner dome + filament bulb */}
            <ellipse cx="0" cy="44" rx="42" ry="7" fill="rgba(255, 224, 140, 0.55)" />
            <circle cx="0" cy="42" r="14" fill="url(#lampBulbGrad)" />
            <circle cx="0" cy="42" r="5.5" fill="#fffdf2" />
          </g>
        </svg>

        {/* Soft point halo right beneath the shade mouth */}
        <div ref={bulbGlowRef} className="hero-lamp-bulb-halo" />
      </div>

      {/* Volumetric light cone cascading down over "Mohd Aman" */}
      <div className="hero-lamp-beam-wrap" aria-hidden="true">
        <div ref={beamRef} className="hero-lamp-beam" />
      </div>

      {/* Dual-layered wordmark: dim etched base + moving lamp-lit ivory/amber layer */}
      <div className="hero-wordmark-mask">
        <h1 className="hero-wordmark hero-wordmark--base" aria-label={text}>
          {chars.map((ch, idx) => (
            <span
              key={`b-${idx}`}
              className={`hero-char ${ch === ' ' ? 'hero-char--space' : ''}`}
              style={{ '--i': idx }}
              aria-hidden="true"
            >
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          ))}
        </h1>

        <div className="hero-wordmark hero-wordmark--bloom" aria-hidden="true">
          {chars.map((ch, idx) => (
            <span
              key={`g-${idx}`}
              className={`hero-char ${ch === ' ' ? 'hero-char--space' : ''}`}
              style={{ '--i': idx }}
            >
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          ))}
        </div>

        <div className="hero-wordmark hero-wordmark--lit" aria-hidden="true">
          {chars.map((ch, idx) => (
            <span
              key={`l-${idx}`}
              className={`hero-char ${ch === ' ' ? 'hero-char--space' : ''}`}
              style={{ '--i': idx }}
            >
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          ))}
        </div>

        {/* Desk-surface warm pool tracking lamp X below the baseline */}
        <div className="hero-lamp-pool" aria-hidden="true" />
      </div>
    </div>
  );
}
