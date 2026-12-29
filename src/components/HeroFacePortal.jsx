import React, { useEffect, useRef, useState } from 'react';
import { Glass } from 'open-glass-ui';
import { AVATAR, AVATAR_FALLBACK, PROFILE } from '../data/portfolio';

/* Original interactive face/portrait lens inspired by geoffreyheckmann.com HeroHead:
   - Spring-damped 3D cursor/touch tilt + grab-to-spin inertia
   - Elliptical orbiting AI/FDE telemetry chips (simplified on mobile)
   - Subtle amber holographic rim & click pulse interaction
   - Uses Mohd Aman's own avatar inside an OpenGlass UI liquid lens */
const ORBIT_CHIPS = [
  { label: 'GENAI',     angle: -78 },
  { label: 'RAG',       angle: -22 },
  { label: 'PYTHON',    angle:  28 },
  { label: 'C# · .NET', angle:  84 },
  { label: 'AIFORCE',   angle: 142 },
  { label: 'IIIT UNA',  angle: 198 },
];

export default function HeroFacePortal({ revealed = true, onPulse }) {
  const wrapRef = useRef(null);
  const cardRef = useRef(null);
  const orbitRefs = useRef([]);
  const [pulse, setPulse] = useState(false);

  const physRef = useRef({
    rx: 0,
    ry: 0,
    vx: 0,
    vy: 0,
    tx: 0,
    ty: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    let raf = 0;
    let last = performance.now();

    const onMove = (e) => {
      if (reduced || !wrapRef.current) return;
      const p = physRef.current;
      if (p.dragging) {
        const dx = e.clientX - p.lastX;
        const dy = e.clientY - p.lastY;
        p.lastX = e.clientX;
        p.lastY = e.clientY;
        p.vy += dx * 0.16;
        p.vx -= dy * 0.16;
        return;
      }
      if (isTouch) return;
      const r = wrapRef.current.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / Math.max(260, window.innerWidth * 0.42)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / Math.max(260, window.innerHeight * 0.42)));
      p.ty = nx * 16;
      p.tx = -ny * 13;
    };

    const onUp = () => {
      physRef.current.dragging = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const p = physRef.current;
      if (!reduced) {
        // Spring return & momentum damping
        const k = p.dragging ? 0.5 : 10;
        const d = p.dragging ? 8 : 5.2;
        p.vx += ((p.tx - p.rx) * k - p.vx * d) * dt;
        p.vy += ((p.ty - p.ry) * k - p.vy * d) * dt;
        p.rx = Math.max(-28, Math.min(28, p.rx + p.vx * dt));
        p.ry = Math.max(-32, Math.min(32, p.ry + p.vy * dt));
      }

      if (cardRef.current) {
        const idleY = reduced ? 0 : Math.sin(now * 0.0014) * 4;
        cardRef.current.style.transform = `perspective(720px) translate3d(0, ${idleY.toFixed(2)}px, 0) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg)`;
      }

      // Gently orbit the telemetry chips around the OUTSIDE perimeter of the face lens
      const t = reduced ? 0 : now * 0.0002;
      const box = wrapRef.current ? wrapRef.current.offsetWidth : 210;
      const radiusX = box * 0.72;
      const radiusY = box * 0.62;
      orbitRefs.current.forEach((el, idx) => {
        if (!el) return;
        const baseRad = (ORBIT_CHIPS[idx].angle * Math.PI) / 180;
        const a = baseRad + t;
        const px = Math.cos(a) * radiusX;
        const py = Math.sin(a) * radiusY;
        const depth = Math.sin(a); // -1 back/top, +1 front/bottom
        const sc = 0.88 + (depth + 1) * 0.07;
        const op = 0.62 + (depth + 1) * 0.19;
        el.style.transform = `translate(-50%, -50%) translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
        el.style.opacity = op.toFixed(3);
      });
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, []);

  const handleDown = (e) => {
    physRef.current.dragging = true;
    physRef.current.lastX = e.clientX;
    physRef.current.lastY = e.clientY;
  };

  const handleTap = () => {
    physRef.current.vx -= 14;
    physRef.current.vy += 22;
    setPulse(true);
    window.setTimeout(() => setPulse(false), 620);
    onPulse?.();
  };

  return (
    <div
      ref={wrapRef}
      className={`face-portal ${revealed ? 'is-revealed' : ''} ${pulse ? 'is-pulsing' : ''}`}
      onPointerDown={handleDown}
      onClick={handleTap}
      role="button"
      tabIndex={0}
      aria-label={`${PROFILE.name} interactive portrait — drag to tilt, click to pulse`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleTap();
        }
      }}
    >
      {/* Orbiting mono telemetry tags */}
      <div className="face-orbit" aria-hidden="true">
        {ORBIT_CHIPS.map((c, idx) => (
          <span
            key={c.label}
            ref={(el) => { orbitRefs.current[idx] = el; }}
            className="face-orbit__chip"
            style={{ left: '50%', top: '50%' }}
          >
            {c.label}
          </span>
        ))}
      </div>

      {/* Liquid glass lens + rotating rim ring */}
      <div ref={cardRef} className="face-lens-rig">
        <div className="face-ring" aria-hidden="true" />
        <Glass
          as="div"
          tone="dark"
          material="frosted"
          interactive
          look={{ blur: 1.25, opacity: 0.45, rim: 1.6, highlight: 1.4, lensing: 1.45, shadow: 1.3 }}
          className="face-lens"
        >
          <img
            src={AVATAR}
            onError={(e) => { e.currentTarget.src = AVATAR_FALLBACK; }}
            alt={PROFILE.name}
            className="face-lens__img"
            draggable={false}
          />
          <div className="face-lens__scan" aria-hidden="true" />
          <div className="face-lens__rim" aria-hidden="true" />
          <div className="face-lens__badge" aria-hidden="true">
            <span className="face-dot" />
            <span>LIVE</span>
          </div>
        </Glass>
      </div>
    </div>
  );
}
