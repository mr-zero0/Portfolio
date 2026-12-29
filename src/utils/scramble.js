/* =====================================================================
   SCRAMBLE & ARROW HOVER — Exact interaction feel from konrad.design
   Characters cycle through uppercase/symbol glyph pool on hover.
   Arrows rotate: → (+45deg), ↓ (-45deg), ↗ (fly diagonal & re-enter).
   ===================================================================== */

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>_';
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
const prefersReduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function randomGlyphFor(ch) {
  if (ch >= '0' && ch <= '9') return String(Math.floor(Math.random() * 10));
  const g = GLYPHS[Math.floor(Math.random() * 26)];
  return ch === ch.toLowerCase() ? g.toLowerCase() : g;
}

export function scrambleText(el, opts = {}) {
  if (!el || prefersReduced()) return () => {};
  const original = opts.text ?? el.dataset.origText ?? el.textContent;
  el.dataset.origText = original;

  const duration = Math.min(420, Math.max(220, original.length * 22));
  const start = performance.now();
  let lastTick = 0;
  let raf = 0;

  const step = (now) => {
    const t = (now - start) / duration;
    if (t >= 1) {
      el.textContent = original;
      return;
    }
    if (now - lastTick > 30) {
      lastTick = now;
      const revealed = Math.floor(t * original.length);
      let out = '';
      for (let i = 0; i < original.length; i++) {
        const ch = original[i];
        out += i < revealed || !/[A-Za-z0-9]/.test(ch) ? ch : randomGlyphFor(ch);
      }
      el.textContent = out;
    }
    raf = requestAnimationFrame(step);
  };

  raf = requestAnimationFrame(step);
  return () => {
    cancelAnimationFrame(raf);
    el.textContent = original;
  };
}

export function scrambleReveal(el, delayMs = 0) {
  if (!el || prefersReduced()) return () => {};
  const original = el.dataset.origText ?? el.textContent;
  el.dataset.origText = original;
  const total = original.length;
  const dur = Math.min(460, Math.max(180, total * 16));
  const start = performance.now();
  let lastTick = 0;
  let raf = 0;

  const paint = (revealed, trail) => {
    let out = '';
    for (let i = 0; i < total; i++) {
      const ch = original[i];
      if (ch === ' ' || ch === '\n' || i < revealed) out += ch;
      else if (i < revealed + trail) out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      else out += '\u00A0';
    }
    el.textContent = out;
  };

  paint(0, 0);

  const tick = (now) => {
    const elapsed = now - start - delayMs;
    if (elapsed < 0) {
      raf = requestAnimationFrame(tick);
      return;
    }
    const t = Math.min(1, elapsed / dur);
    if (t >= 1) {
      el.textContent = original;
      return;
    }
    if (now - lastTick > 28) {
      lastTick = now;
      paint(Math.floor(t * total), 4);
    }
    raf = requestAnimationFrame(tick);
  };

  raf = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(raf);
    el.textContent = original;
  };
}

export function animateArrow(el, glyph) {
  if (!el || prefersReduced()) return;
  if (glyph === '↗') {
    el.animate(
      [
        { transform: 'translate(0, 0)', opacity: 1, easing: 'cubic-bezier(0.55, 0, 0.8, 0.2)' },
        { transform: 'translate(0.55em, -0.55em)', opacity: 0, offset: 0.38 },
        { transform: 'translate(-0.55em, 0.55em)', opacity: 0, offset: 0.4, easing: EASE },
        { transform: 'translate(0, 0)', opacity: 1 },
      ],
      { duration: 600, easing: 'linear' }
    );
  } else {
    el.style.transition = `transform 0.35s ${EASE}`;
    el.style.transform = glyph === '→' ? 'rotate(45deg)' : glyph === '↓' ? 'rotate(-45deg)' : 'rotate(-45deg)';
  }
}

export function resetArrow(el) {
  if (!el) return;
  el.style.transition = `transform 0.35s ${EASE}`;
  el.style.transform = 'rotate(0deg)';
}
