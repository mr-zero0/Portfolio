/* =====================================================================
   SCROLL TIMELINE — Résumé-matched choreography order
   Hero → Punch → Experience → Projects (Work) → Skills (Stack) →
   Education (About) → FAQ → Artboard → Contact → Footer
   ===================================================================== */

export const SECTIONS = [
  { id: 'hero',       len: 980  },
  { id: 'punch',      len: 980  }, // "40% faster workflows."
  { id: 'experience', len: 2950 }, // Full Experience timeline w/ company logos
  { id: 'work',       len: 4320 }, // 9 Projects × 480px (carousel)
  { id: 'stack',      len: 2150 }, // Paper (#edece7) diagonal wipe + Core Skills logos
  { id: 'about',      len: 1650 }, // Education (IIIT Una logo) + Certs (AWS) + Summary
  { id: 'faq',        len: 1800 }, // 6 Q&As with skateboard flyover
  { id: 'artboard',   len: 1550 }, // 8 frames strip + SKATEBOARD · 3D LAYER box
  { id: 'contact',    len: 1500 }, // Golden-hour cobblestone world finale
  { id: 'footer',     len: 1450 }, // Interactive heirloom chessboard + email
];

export function buildTimeline(scale = 1) {
  let cursor = 0;
  const map = {};
  const list = SECTIONS.map((s) => {
    const len = Math.round(s.len * scale);
    const entry = { id: s.id, start: cursor, end: cursor + len, len };
    map[s.id] = entry;
    cursor += len;
    return entry;
  });
  return {
    list,
    map,
    totalScroll: cursor,
  };
}

export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};
export const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const easeInOutQuart = (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - 8 * Math.pow(1 - t, 4));

export function segProgress(scrollY, seg) {
  return clamp((scrollY - seg.start) / Math.max(1, seg.len), 0, 1);
}

export function segRange(scrollY, start, end) {
  return clamp((scrollY - start) / Math.max(1, end - start), 0, 1);
}

export function getTimelineScale(viewportWidth) {
  if (viewportWidth < 810) return 0.62;
  return 1;
}

export function getActiveSectionId(scrollY, tl) {
  const mid = scrollY + 260;
  for (let i = tl.list.length - 1; i >= 0; i--) {
    if (mid >= tl.list[i].start) return tl.list[i].id;
  }
  return 'hero';
}

export function getSectionScrollTarget(id, tl) {
  const s = tl.map[id];
  if (!s) return 0;
  switch (id) {
    case 'hero':       return 0;
    case 'punch':      return s.start + s.len * 0.45;
    case 'experience': return s.start + s.len * 0.22;
    case 'work':       return s.start + 120;
    case 'stack':      return s.start + s.len * 0.42;
    case 'about':      return s.start + s.len * 0.42;
    case 'faq':        return s.start + s.len * 0.12;
    case 'artboard':   return s.start + s.len * 0.42;
    case 'contact':    return s.start + s.len * 0.45;
    case 'footer':     return tl.totalScroll;
    default:           return s.start;
  }
}
