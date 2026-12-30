import React, { useEffect, useRef } from 'react';
import { Glass } from 'open-glass-ui';
import { AVATAR, AVATAR_FALLBACK, PROFILE } from '../data/portfolio';

/* Refined vertical 4:5 studio portrait integrated seamlessly into the dark stage */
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
      ty = nx * 7;
      tx = -ny * 5;
    };

    const tick = () => {
      raf = requestAnimationFrame(tick);
      rx += (tx - rx) * 0.08;
      ry += (ty - ry) * 0.08;
      if (rigRef.current) {
        rigRef.current.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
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
      className={`face-portal face-portal--photo ${revealed ? 'is-revealed' : ''}`}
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
      <div ref={rigRef} className="face-photo-rig">
        <Glass
          as="div"
          tone="dark"
          material="frosted"
          interactive
          look={{ blur: 1.2, opacity: 0.55, rim: 1.4, highlight: 1.25, lensing: 1.3, shadow: 1.3 }}
          className="face-photo-frame"
        >
          <img
            src={AVATAR}
            onError={(e) => { e.currentTarget.src = AVATAR_FALLBACK; }}
            alt={PROFILE.name}
            className="face-photo-img"
            draggable={false}
          />
          <div className="face-photo-matte" aria-hidden="true" />
          <div className="face-photo-cap" aria-hidden="true">
            <span className="face-photo-cap__dot" />
            <span>5+ YRS · AI &amp; ENG.</span>
          </div>
        </Glass>
      </div>
    </div>
  );
}
