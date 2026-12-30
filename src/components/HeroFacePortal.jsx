import React, { useEffect, useRef } from 'react';
import { AVATAR_CUTOUT, AVATAR_FALLBACK, PROFILE } from '../data/portfolio';

/* Seamless borderless studio cutout portrait blended directly into the dark obsidian hero stage */
export default function HeroFacePortal({ revealed = true, onPulse }) {
  const wrapRef = useRef(null);
  const rigRef = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    if (reduced || isTouch) return undefined;

    let raf = 0;
    let rx = 0, ry = 0, tx = 0, ty = 0;

    const onMove = (e) => {
      if (!wrapRef.current) return;
      const r = wrapRef.current.getBoundingClientRect();
      const cx = r.left + r.width * 0.5;
      const cy = r.top + r.height * 0.5;
      const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / Math.max(260, window.innerWidth * 0.45)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / Math.max(260, window.innerHeight * 0.45)));
      ty = nx * 6;
      tx = -ny * 4;
    };

    const tick = () => {
      raf = requestAnimationFrame(tick);
      rx += (tx - rx) * 0.08;
      ry += (ty - ry) * 0.08;
      if (rigRef.current) {
        rigRef.current.style.transform = `perspective(960px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className={`face-portal face-portal--blend ${revealed ? 'is-revealed' : ''}`}
      onClick={() => onPulse?.()}
      role="button"
      tabIndex={0}
      aria-label={PROFILE.name}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onPulse?.();
        }
      }}
    >
      {/* Warm atmospheric rim aura behind silhouette so the subject emerges from the stage */}
      <div className="face-aura" aria-hidden="true" />
      <div className="face-aura-ring" aria-hidden="true" />

      <div ref={rigRef} className="face-cutout-rig">
        <div className="face-cutout-mask">
          <img
            src={AVATAR_CUTOUT}
            onError={(e) => { e.currentTarget.src = AVATAR_FALLBACK; }}
            alt={PROFILE.name}
            className="face-cutout-img"
            draggable={false}
          />
        </div>
        <div className="face-photo-cap face-photo-cap--blend" aria-hidden="true">
          <span className="face-photo-cap__dot" />
          <span>5+ YRS · AI &amp; ENG.</span>
        </div>
      </div>
    </div>
  );
}
