/* =====================================================================
   SCROLL TIMELINE — Exact choreography phases modeled on konrad.design
   ===================================================================== */

export const SECTIONS = [
  { id: 'hero',     len: 950  },
  { id: 'work',     len: 4320 }, // 6 posters × 720px
  { id: 'punch',    len: 1050 }, // "40% faster workflows."
  { id: 'impact',   len: 2400 }, // Wall: avatar card + 5 engagements + 3 steps
  { id: 'stack',    len: 2150 }, // Paper (#edece7) diagonal wipe + skills + trail
  { id: 'about',    len: 1600 }, // Dark ledge photo + Hi, I'm Aman.
  { id: 'faq',      len: 1850 }, // 6 Q&As with skateboard flyover
  { id: 'artboard', len: 1600 }, // 8 frames strip + SKATEBOARD · 3D LAYER box
  { id: 'contact',  len: 1550 }, // Golden-hour cobblestone world finale
  { id: 'footer',   len: 950  }, // Upright leaning skateboard + email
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

/* Normalized local progress (0..1) inside a timeline segment, plus extended window */
export function segProgress(scrollY, seg) {
  return clamp((scrollY - seg.start) / Math.max(1, seg.len), 0, 1);
}

/* Offset from center of viewport for smooth transition overlap */
export function segRange(scrollY, start, end) {
  return clamp((scrollY - start) / Math.max(1, end - start), 0, 1);
}

export function getTimelineScale(viewportWidth) {
  if (viewportWidth < 810) return 0.78;
  return 1;
}

/* Returns active section id for nav highlighting & artboard strip */
export function getActiveSectionId(scrollY, tl) {
  const mid = scrollY + 260;
  for (let i = tl.list.length - 1; i >= 0; i--) {
    if (mid >= tl.list[i].start) return tl.list[i].id;
  }
  return 'hero';
}

/* Scroll target helpers */
export function getSectionScrollTarget(id, tl) {
  const s = tl.map[id];
  if (!s) return 0;
  switch (id) {
    case 'hero':     return 0;
    case 'work':     return s.start + 120;
    case 'punch':    return s.start + s.len * 0.45;
    case 'impact':   return s.start + s.len * 0.25;
    case 'stack':    return s.start + s.len * 0.42;
    case 'about':    return s.start + s.len * 0.42;
    case 'faq':      return s.start + s.len * 0.12;
    case 'artboard': return s.start + s.len * 0.42;
    case 'contact':  return s.start + s.len * 0.45;
    case 'footer':   return tl.totalScroll;
    default:         return s.start;
  }
}
