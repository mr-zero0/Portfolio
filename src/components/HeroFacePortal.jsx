import React, { useEffect, useRef } from 'react';
import { Glass } from 'open-glass-ui';
import { AVATAR, AVATAR_FALLBACK, PROFILE } from '../data/portfolio';

/* Clean, refined editorial portrait photo of Mohd Aman
   inside a sleek liquid-glass squircle frame with subtle desktop tilt */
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
      ty = nx * 9;
      tx = -ny * 7;
    };

    const tick = () => {
      raf = requestAnimationFrame(tick);
      rx += (tx - rx) * 0.08;
      ry += (ty - ry) * 0.08;
      if (rigRef.current) {
        rigRef.current.style.transform = `perspective(800px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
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
          look={{ blur: 1.2, opacity: 0.5, rim: 1.35, highlight: 1.2, lensing: 1.25, shadow: 1.2 }}
          className="face-photo-frame"
        >
          <img
            src={AVATAR}
            onError={(e) => { e.currentTarget.src = AVATAR_FALLBACK; }}
            alt={PROFILE.name}
            className="face-photo-img"
            draggable={false}
          />
          <div className="face-photo-vignette" aria-hidden="true" />
        </Glass>
      </div>
    </div>
  );
}
