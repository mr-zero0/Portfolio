import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Glass, GlassThemeProvider } from 'open-glass-ui';
import {
  EDUCATION,
  FAQ,
  FUN,
  PROFILE,
  SKILLS,
  WORK,
  WORK_FILTERS,
} from './data/portfolio';
import {
  buildTimeline,
  clamp,
  getActiveSectionId,
  getSectionScrollTarget,
  getTimelineScale,
  lerp,
  segProgress,
  smoothstep,
} from './utils/scrollTimeline';
import IntroLoader from './components/IntroLoader';
import TopBar from './components/TopBar';
import ChapterRail from './components/ChapterRail';
import HeroFacePortal from './components/HeroFacePortal';
import HeroDeskLamp from './components/HeroDeskLamp';
import MaskedPhone from './components/MaskedPhone';
import ExperienceSection, { FLAT_EXPERIENCE } from './components/ExperienceSection';
import SkateboardStage from './components/SkateboardStage';
import PosterArt from './components/PosterArt';
import SignatureMark from './components/SignatureMark';
import { CompanyLogo, TechLogo } from './components/Logos';

const CobblestoneWorld = lazy(() => import('./components/CobblestoneWorld'));
const ChessBackdrop = lazy(() => import('./components/ChessBackdrop'));
const InteractiveChess = lazy(() => import('./components/InteractiveChess'));
const ContactDrawer = lazy(() => import('./components/ContactDrawer'));
const ProjectModal = lazy(() => import('./components/ProjectModal'));
import Noise from './components/reactbits/Noise';
import ImageTrail from './components/reactbits/ImageTrail';
import ClickSpark from './components/reactbits/ClickSpark';
import Magnet from './components/reactbits/Magnet';
import BlurText from './components/reactbits/BlurText';
import { animateArrow, resetArrow, scrambleText } from './utils/scramble';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Database,
  ExternalLink,
  FileText,
  GitHubIcon,
  Globe,
  GmailIcon,
  GraduationCap,
  HackerEarthIcon,
  HelpCircle,
  Layers,
  Layers3,
  LinkedInIcon,
  Mail,
  MessageSquare,
  Play,
  Plug,
  Sparkles,
  User,
} from './components/Icons';

function makeTrailImages() {
  return WORK.map((w) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="440" height="275" viewBox="0 0 440 275">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${w.palette[0]}"/><stop offset="100%" stop-color="${w.palette[1]}"/></linearGradient></defs>
      <rect width="440" height="275" fill="url(#g)"/>
      <rect x="18" y="18" width="404" height="239" fill="none" stroke="rgba(237,236,231,0.18)"/>
      <text x="34" y="54" fill="#ffba19" font-family="monospace" font-size="13" letter-spacing="1.5">(${w.num}) ${w.category}</text>
      <text x="34" y="162" fill="#edece7" font-family="sans-serif" font-weight="600" font-size="42" letter-spacing="-1">${w.title}</text>
      <text x="34" y="218" fill="#edece7" opacity="0.72" font-family="monospace" font-size="14">${w.stat} · ${w.statLabel}</text>
      <circle cx="384" cy="52" r="7" fill="${w.accent}"/>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

const ARTBOARD_FRAMES = [
  { num: '01', label: 'Start',      target: 'hero',       accent: 'dark',  tag: 'INTRO',     icon: User },
  { num: '02', label: 'Experience', target: 'experience', accent: 'wall',  tag: '3 ORGS',    icon: Briefcase },
  { num: '03', label: 'Projects',   target: 'work',       accent: 'quote', tag: '9 BUILDS',  icon: Code2 },
  { num: '04', label: 'Skills',     target: 'stack',      accent: 'paper', tag: 'AGENTIC',   icon: Layers },
  { num: '05', label: 'Education',  target: 'about',      accent: 'dark',  tag: 'IIIT UNA',  icon: GraduationCap },
  { num: '06', label: 'FAQ',        target: 'faq',        accent: 'faq',   tag: '06 ITEMS',  icon: HelpCircle },
  { num: '07', label: 'Contact',    target: 'contact',    accent: 'world', tag: 'FINALE',    icon: Mail },
  { num: '+',  label: 'Talk',       target: 'drawer',     accent: 'plus',  tag: '',          icon: MessageSquare },
];

const SKILL_ICONS = [Sparkles, Code2, Plug, Database, Award];

export default function App() {
  const [introDone, setIntroDone] = useState(false);
  const [rideReady, setRideReady] = useState(false);
  const [heroShock, setHeroShock] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMounted, setDrawerMounted] = useState(false);
  const [selectedWork, setSelectedWork] = useState(null);
  const [activeId, setActiveId] = useState('hero');
  const [activeExpIdx, setActiveExpIdx] = useState(0);
  const [workFilter, setWorkFilter] = useState('all');
  const [activeWorkIdx, setActiveWorkIdx] = useState(0);
  const [lightMode, setLightMode] = useState(false);
  const [isFooter, setIsFooter] = useState(false);
  const [boardGrabbed, setBoardGrabbed] = useState(false);
  const [worldActive, setWorldActive] = useState(false);
  const [footerActive, setFooterActive] = useState(false);
  const [chessOpen, setChessOpen] = useState(false);
  const [chessHover, setChessHover] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [vp, setVp] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));

  const timelineRef = useRef(buildTimeline(getTimelineScale(vp.w)));
  const spacerRef = useRef(null);

  // Layer refs for zero-React-overhead 60fps damped rAF loop
  const heroLayerRef = useRef(null);
  const scrollProgressRef = useRef(null);
  const punchLayerRef = useRef(null);
  const expLayerRef = useRef(null);
  const workLayerRef = useRef(null);
  const workBgRefs = useRef([]);
  const workMetaRef = useRef(null);
  const posterRefs = useRef([]);
  const stackLayerRef = useRef(null);
  const aboutLayerRef = useRef(null);
  const aboutPhotoRef = useRef(null);
  const faqLayerRef = useRef(null);
  const faqInnerRef = useRef(null);
  const artboardLayerRef = useRef(null);
  const pxCounterRef = useRef(null);
  const contactLayerRef = useRef(null);
  const footerLayerRef = useRef(null);
  const footerMailArrowRef = useRef(null);
  const footerMailTxtRef = useRef(null);
  const dragStateRef = useRef({ active: false, startX: 0, startClientY: 0, startY: 0, moved: 0, axis: null });

  const trailImages = useMemo(() => makeTrailImages(), []);
  const filteredWork = useMemo(
    () => (workFilter === 'all' ? WORK : WORK.filter((w) => w.group === workFilter)),
    [workFilter]
  );
  const filteredWorkRef = useRef(filteredWork);
  filteredWorkRef.current = filteredWork;

  useEffect(() => {
    if (drawerOpen) setDrawerMounted(true);
  }, [drawerOpen]);

  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setVp({ w, h });
      const next = buildTimeline(getTimelineScale(w));
      timelineRef.current = next;
      if (spacerRef.current) {
        spacerRef.current.style.height = `${next.totalScroll}px`;
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleStrike = useCallback(() => {
    setHeroShock(true);
    window.setTimeout(() => setHeroShock(false), 680);
  }, []);
  const handleStartRide = useCallback(() => setRideReady(true), []);
  const handleIntroComplete = useCallback(() => {
    setRideReady(true);
    setIntroDone(true);
  }, []);

  const handleFacePulse = useCallback(() => {
    window.__boardTrigger?.('ollie');
  }, []);

  const jumpTo = useCallback((target) => {
    if (target === 'drawer') {
      setDrawerOpen(true);
      return;
    }
    const y = getSectionScrollTarget(target, timelineRef.current);
    window.scrollTo({ top: y, behavior: 'smooth' });
  }, []);

  const jumpToExpIndex = useCallback((idx) => {
    const clamped = clamp(idx, 0, FLAT_EXPERIENCE.length - 1);
    setActiveExpIdx(clamped);
    const seg = timelineRef.current.map.experience;
    const y = seg.start + ((clamped + 0.35) / FLAT_EXPERIENCE.length) * (seg.len - 160);
    window.scrollTo({ top: y, behavior: 'smooth' });
  }, []);

  const jumpToWorkIndex = useCallback((idx) => {
    const list = filteredWorkRef.current;
    const clamped = clamp(idx, 0, Math.max(0, list.length - 1));
    setActiveWorkIdx(clamped);
    const seg = timelineRef.current.map.work;
    if (list.length <= 1) {
      window.scrollTo({ top: seg.start + 180, behavior: 'smooth' });
      return;
    }
    const span = seg.len - 200;
    const y = seg.start + (clamped / (list.length - 1)) * span;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }, []);

  const handleWorkFilter = useCallback((nextFilter) => {
    setWorkFilter(nextFilter);
    setActiveWorkIdx(0);
    workBgRefs.current = [];
    posterRefs.current = [];
    const seg = timelineRef.current.map.work;
    window.scrollTo({ top: seg.start + 100, behavior: 'instant' });
  }, []);

  const modalIdx = selectedWork ? filteredWork.findIndex((w) => w.id === selectedWork.id) : -1;
  const openModalPrev = useCallback(() => {
    const list = filteredWorkRef.current;
    if (!selectedWork || list.length <= 1) return;
    const cur = list.findIndex((w) => w.id === selectedWork.id);
    const nextIdx = (cur - 1 + list.length) % list.length;
    setSelectedWork(list[nextIdx]);
    setActiveWorkIdx(nextIdx);
  }, [selectedWork]);
  const openModalNext = useCallback(() => {
    const list = filteredWorkRef.current;
    if (!selectedWork || list.length <= 1) return;
    const cur = list.findIndex((w) => w.id === selectedWork.id);
    const nextIdx = (cur + 1) % list.length;
    setSelectedWork(list[nextIdx]);
    setActiveWorkIdx(nextIdx);
  }, [selectedWork]);

  const handleWorkDragStart = (e) => {
    if (e.target.closest('button, a') && !e.target.closest('.work-poster')) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX ?? e.touches?.[0]?.clientX ?? 0,
      startClientY: e.clientY ?? e.touches?.[0]?.clientY ?? 0,
      startY: window.scrollY,
      moved: 0,
      axis: null,
    };
  };

  const handleWorkDragMove = (e) => {
    const ds = dragStateRef.current;
    if (!ds.active) return;
    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY ?? ds.startClientY;
    if (clientX == null) return;
    const dx = ds.startX - clientX;
    const dy = ds.startClientY - clientY;
    if (!ds.axis && (Math.abs(dx) > 7 || Math.abs(dy) > 7)) {
      ds.axis = Math.abs(dx) > Math.abs(dy) * 1.15 ? 'x' : 'y';
    }
    if (ds.axis !== 'x') return;
    ds.moved = Math.max(ds.moved, Math.abs(dx));
    const seg = timelineRef.current.map.work;
    const nextY = clamp(ds.startY + dx * 2.1, seg.start - 40, seg.end - 180);
    window.scrollTo({ top: nextY, behavior: 'instant' });
  };

  const handleWorkDragEnd = () => {
    dragStateRef.current.active = false;
    dragStateRef.current.axis = null;
  };

  const copyFooterEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 1800);
    } catch {
      setDrawerOpen(true);
    }
  };

  // Master 60fps DAMPED INERTIA choreography loop
  useEffect(() => {
    let raf = 0;
    let smoothSy = window.scrollY;
    let lastTime = performance.now();
    let lastActive = 'hero';
    let lastExpIdx = 0;
    let lastWorkIdx = 0;
    let lastLight = false;
    let lastFooter = false;
    let lastFooterMount = false;
    let lastWorld = false;
    let lastWorkMetaKey = '';
    const isTouchLike = window.matchMedia?.('(pointer: coarse)').matches || window.innerWidth < 810;

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const tl = timelineRef.current;
      const m = tl.map;
      const rawSy = window.scrollY;

      const snap = isTouchLike || Math.abs(rawSy - smoothSy) > 2200;
      smoothSy = snap ? rawSy : smoothSy + (rawSy - smoothSy) * (1 - Math.exp(-dt * 9.5));
      const sy = smoothSy;

      const h = window.innerHeight;
      const w = window.innerWidth;

      const curActive = getActiveSectionId(sy, tl);
      if (curActive !== lastActive) {
        lastActive = curActive;
        setActiveId(curActive);
      }

      if (scrollProgressRef.current) {
        const maxS = Math.max(1, tl.totalScroll - h);
        const pct = clamp(sy / maxS, 0, 1);
        scrollProgressRef.current.style.transform = `scaleY(${pct.toFixed(4)})`;
      }

      const showLayer = (el, vis, peThreshold = 0.4) => {
        if (!el) return;
        const on = vis > 0.004;
        el.style.opacity = String(vis);
        el.style.visibility = on ? 'visible' : 'hidden';
        if (isTouchLike) {
          el.style.display = on ? '' : 'none';
        }
        el.style.pointerEvents = vis > peThreshold ? 'auto' : 'none';
      };

      // 01 HERO
      const pHeroOut = smoothstep(m.hero.start + 120, m.hero.end - 180, sy);
      if (heroLayerRef.current) {
        heroLayerRef.current.style.opacity = String(1 - pHeroOut);
        if (isTouchLike) heroLayerRef.current.style.display = pHeroOut >= 0.995 ? 'none' : '';
        heroLayerRef.current.style.transform = `translate3d(0, ${(-pHeroOut * 84).toFixed(1)}px, 0)`;
        heroLayerRef.current.style.pointerEvents = pHeroOut > 0.85 ? 'none' : 'auto';
      }

      // 02 PUNCH
      const pIn = smoothstep(m.punch.start - 180, m.punch.start + 180, sy);
      const pOut = smoothstep(m.punch.end - 440, m.punch.end - 110, sy);
      const pVis = pIn * (1 - pOut);
      if (punchLayerRef.current) {
        showLayer(punchLayerRef.current, pVis);
        punchLayerRef.current.classList.toggle('is-in', pVis > 0.32);
        const lift = (1 - pIn) * 42 - pOut * 42;
        punchLayerRef.current.style.transform = `translate3d(0, ${lift.toFixed(1)}px, 0) scale(${(0.95 + pIn * 0.05).toFixed(3)})`;
      }

      // 03 EXPERIENCE — Scroll-synced résumé dossier with real company logos
      const eIn = smoothstep(m.experience.start - 60, m.experience.start + 180, sy);
      const eOut = smoothstep(m.experience.end - 260, m.experience.end + 120, sy);
      const eVis = eIn * (1 - eOut);
      const eProg = segProgress(sy, m.experience);
      if (expLayerRef.current) {
        showLayer(expLayerRef.current, eVis);
        expLayerRef.current.classList.toggle('is-in', eVis > 0.28);
      }
      if (eVis > 0.25) {
        const nextExp = clamp(Math.floor(eProg * FLAT_EXPERIENCE.length), 0, FLAT_EXPERIENCE.length - 1);
        if (nextExp !== lastExpIdx) {
          lastExpIdx = nextExp;
          setActiveExpIdx(nextExp);
        }
      }

      // 04 PROJECTS (WORK) — Zero overlapping title ABOVE cards + silky 3D arc
      const wIn = smoothstep(m.work.start - 280, m.work.start + 180, sy);
      const wOut = smoothstep(m.work.end - 220, m.work.end + 180, sy);
      const wVis = wIn * (1 - wOut);
      if (workLayerRef.current) {
        showLayer(workLayerRef.current, wVis);
      }
      const activeList = filteredWorkRef.current;
      const listLen = activeList.length;
      const wProg = clamp((sy - m.work.start) / Math.max(1, m.work.len - 200), 0, 1);
      const continuousIdx = listLen <= 1 ? 0 : wProg * (listLen - 1);
      const nearestIdx = clamp(Math.round(continuousIdx), 0, Math.max(0, listLen - 1));
      if (nearestIdx !== lastWorkIdx) {
        lastWorkIdx = nearestIdx;
        setActiveWorkIdx(nearestIdx);
      }

      const posterSpacing = Math.min(860, Math.max(w * 0.68, 360));
      for (let idx = 0; idx < listLen; idx++) {
        const el = posterRefs.current[idx];
        if (!el) continue;
        const rel = idx - continuousIdx;
        const absRel = Math.abs(rel);
        const tx = rel * posterSpacing;
        const ty = absRel * absRel * 16;
        const tz = 24 - absRel * 210;
        const ry = clamp(-rel * 19, -28, 28);
        const sc = clamp(1 - absRel * 0.16, 0.72, 1);
        const op = clamp(1 - Math.max(0, absRel - 0.5) * 0.95, 0, 1);
        el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
        el.style.opacity = op.toFixed(4);
        el.style.zIndex = String(20 - Math.round(absRel * 6));
      }

      // Clean non-overlapping header title cross-fade ABOVE poster cards
      for (let idx = 0; idx < listLen; idx++) {
        const el = workBgRefs.current[idx];
        if (!el) continue;
        const rel = idx - continuousIdx;
        const absRel = Math.abs(rel);
        const op = absRel >= 0.45 ? 0 : Math.cos((absRel / 0.45) * Math.PI * 0.5);
        const ty = rel * 24;
        el.style.opacity = (op * op).toFixed(4);
        el.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
      }

      if (workMetaRef.current) {
        const active = activeList[nearestIdx];
        const nextKey = active ? `${active.num}-${active.category}-${active.year}` : '';
        if (active && nextKey !== lastWorkMetaKey) {
          lastWorkMetaKey = nextKey;
          workMetaRef.current.innerHTML = `<span class="acc">(${active.num})</span> ${active.category} — ${active.year}`;
        }
      }

      // 05 SKILLS (STACK) — diagonal paper (#edece7) wipe
      const stIn = smoothstep(m.stack.start - 360, m.stack.start + 320, sy);
      const stOut = smoothstep(m.stack.end - 220, m.stack.end + 260, sy);
      const wipeTop = lerp(118, 0, stIn);
      const slant = w < 810 ? 9 : 14;
      const yL = wipeTop - slant * (1 - stIn);
      const yR = wipeTop + slant * (1 - stIn);
      const exitY = -stOut * 112;
      if (stackLayerRef.current) {
        const visible = stIn > 0.005 && stOut < 0.995;
        stackLayerRef.current.style.visibility = visible ? 'visible' : 'hidden';
        if (isTouchLike) stackLayerRef.current.style.display = visible ? '' : 'none';
        stackLayerRef.current.style.pointerEvents = stIn > 0.65 && stOut < 0.45 ? 'auto' : 'none';
        if (stOut > 0.01) {
          stackLayerRef.current.style.clipPath = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
          stackLayerRef.current.style.transform = `translate3d(0, ${exitY.toFixed(2)}%, 0)`;
        } else {
          stackLayerRef.current.style.transform = 'translate3d(0, 0, 0)';
          const edgeL = clamp(yL - 6 * Math.sin(stIn * Math.PI), 0, 115);
          const edgeR = clamp(yR + 6 * Math.sin(stIn * Math.PI), 0, 115);
          stackLayerRef.current.style.clipPath = `polygon(0% ${edgeL.toFixed(2)}%, 100% ${edgeR.toFixed(2)}%, 100% 100%, 0% 100%)`;
        }
      }
      const nextLight = stIn > 0.72 && stOut < 0.35;
      if (nextLight !== lastLight) {
        lastLight = nextLight;
        setLightMode(nextLight);
      }

      // 06 EDUCATION & SUMMARY (ABOUT)
      const aIn = smoothstep(m.about.start - 200, m.about.start + 240, sy);
      const aOut = smoothstep(m.about.end - 220, m.about.end + 200, sy);
      const aVis = aIn * (1 - aOut);
      if (aboutLayerRef.current) {
        showLayer(aboutLayerRef.current, aVis);
        aboutLayerRef.current.classList.toggle('is-in', aVis > 0.25);
      }
      if (aboutPhotoRef.current) {
        const aProg = segProgress(sy, m.about);
        aboutPhotoRef.current.style.transform = `translate3d(0, ${((aProg - 0.5) * -42).toFixed(1)}px, 0) scale(${(1.04 + aProg * 0.06).toFixed(3)})`;
      }

      // 07 FAQ
      const fIn = smoothstep(m.faq.start - 220, m.faq.start + 180, sy);
      const fOut = smoothstep(m.faq.end - 220, m.faq.end + 180, sy);
      const fVis = fIn * (1 - fOut);
      const fProg = segProgress(sy, m.faq);
      if (faqLayerRef.current) {
        showLayer(faqLayerRef.current, fVis);
        faqLayerRef.current.classList.toggle('is-in', fVis > 0.25);
      }
      if (faqInnerRef.current) {
        const maxShift = Math.max(0, faqInnerRef.current.scrollHeight - h * 0.68);
        faqInnerRef.current.style.transform = `translate3d(0, ${(-maxShift * fProg).toFixed(1)}px, 0)`;
      }

      // 08 ARTBOARD INSPECTOR
      const abIn = smoothstep(m.artboard.start - 260, m.artboard.start + 180, sy);
      const abOut = smoothstep(m.artboard.end - 320, m.artboard.end - 60, sy);
      const abVis = abIn * (1 - abOut);
      if (artboardLayerRef.current) {
        showLayer(artboardLayerRef.current, abVis);
        artboardLayerRef.current.classList.toggle('is-in', abVis > 0.14);
      }
      if (pxCounterRef.current) {
        pxCounterRef.current.textContent = `${Math.round(sy).toLocaleString()} px`;
      }

      // 09 CONTACT — Cobblestone world finale
      const maxScroll = Math.max(0, tl.totalScroll - h);
      const ftStart = Math.max(0, Math.min(m.footer.start - 180, maxScroll - 420));
      const ftEnd = Math.max(ftStart + 220, maxScroll - 16);
      const ftIn = smoothstep(ftStart, ftEnd, sy);

      const cIn = smoothstep(m.contact.start - 40, m.contact.start + 220, sy);
      const cOut = smoothstep(ftStart - 160, ftStart + 120, sy);
      const cVis = cIn * (1 - cOut);
      if (contactLayerRef.current) {
        showLayer(contactLayerRef.current, cVis);
        contactLayerRef.current.classList.toggle('is-in', cVis > 0.25);
      }
      const needWorld = cVis > 0.01;
      if (needWorld !== lastWorld) {
        lastWorld = needWorld;
        setWorldActive(needWorld);
      }

      // 10 FOOTER
      if (footerLayerRef.current) {
        showLayer(footerLayerRef.current, ftIn);
      }
      const nextFooter = ftIn > 0.5;
      if (nextFooter !== lastFooter) {
        lastFooter = nextFooter;
        setIsFooter(nextFooter);
        if (!nextFooter) {
          setChessOpen(false);
          setChessHover(false);
        }
      }
      const needFooter = ftIn > 0.01;
      if (needFooter !== lastFooterMount) {
        lastFooterMount = needFooter;
        setFooterActive(needFooter);
      }
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [rideReady]);

  const initialHeight = timelineRef.current.totalScroll;
  const isSmallScreen = vp.w < 640;
  const isNarrowChess = vp.w < 810;

  const openChessFromClick = useCallback(() => {
    setChessHover(false);
    setChessOpen(true);
  }, []);

  const closeChess = useCallback(() => {
    setChessHover(false);
    setChessOpen(false);
  }, []);

  return (
    <ClickSpark
      sparkColor="#ffba19"
      sparkSize={12}
      sparkRadius={26}
      sparkCount={8}
      duration={460}
      className="app-spark-root"
    >
      <div className={`app-shell ${boardGrabbed ? 'is-grabbing' : ''}`}>
        {!introDone && (
          <IntroLoader
            onStrike={handleStrike}
            onStartRide={handleStartRide}
            onComplete={handleIntroComplete}
          />
        )}

        <TopBar
          lightMode={lightMode}
          isFooter={isFooter}
          visible={rideReady}
          activeId={activeId}
          onJump={jumpTo}
          onOpenDrawer={() => setDrawerOpen(true)}
        />

        <ChapterRail
          activeId={activeId}
          lightMode={lightMode}
          visible={rideReady && !isFooter}
          progressRef={scrollProgressRef}
          onJump={jumpTo}
        />

        <div
          ref={spacerRef}
          className="scroll-spacer"
          style={{ height: `${initialHeight}px` }}
          aria-hidden="true"
        />

        <main className="stage" id="top">
          <div className="stage-bg" aria-hidden="true">
            <div className="stage-bg__aurora stage-bg__aurora--a" />
            <div className="stage-bg__aurora stage-bg__aurora--b" />
            <div className="stage-bg__aurora stage-bg__aurora--c" />
            <div className="stage-bg__lines" />
            <div className="stage-bg__grid" />
            <div className="stage-bg__floor" />
            <div className="stage-bg__vignette" />
          </div>

          {!isNarrowChess && (
            <div className="grain-layer" aria-hidden="true">
              <Noise
                opacity={0.042}
                size={1}
                fps={14}
                blendMode="overlay"
                contrast={0.62}
                colored={false}
              />
            </div>
          )}

          {/* 01 HERO — Editorial staggered opening + refined studio portrait */}
          <section ref={heroLayerRef} className={`layer layer--hero ${rideReady ? 'is-ready' : ''} ${heroShock ? 'is-shock' : ''}`}>
            <div className="hero-stage-lines" aria-hidden="true">
              <span /><span />
            </div>
            <div className="hero-ambient-bloom" aria-hidden="true" />
            <div className="hero-top-row">
              <div className="hero-id-stack">
                <div className="hero-eyebrow hero-stagger hero-stagger--1">
                  <span className="mono-dim"><i className="hero-live-dot" /> (01) {PROFILE.title.toUpperCase()}</span>
                  <span className="hero-cred-pill">
                    <CompanyLogo id="hcl" size={14} />
                    <span>·</span>
                    <CompanyLogo id="db" size={13} />
                    <span>GENAI &amp; AGENTS</span>
                  </span>
                </div>
                <p className="hero-sub hero-stagger hero-stagger--2">
                  <span className="hero-greet">Hi, I’m Aman —</span> I build GenAI and agentic AI workflows for enterprise teams.{' '}<br />
                  Scroll down and the board rides through my résumé.
                </p>
                <div className="hero-stagger hero-stagger--3">
                  <Glass
                    as="div"
                    tone="dark"
                    material="frosted"
                    interactive
                    look={{ blur: 1.15, opacity: 0.56, rim: 1.35, lensing: 1.3 }}
                    className="hero-social-dock"
                  >
                    <a href={PROFILE.github} target="_blank" rel="noreferrer" className="glass-social-chip" aria-label="GitHub">
                      <GitHubIcon size={13} /><span>GitHub</span>
                    </a>
                    <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="glass-social-chip" aria-label="LinkedIn">
                      <LinkedInIcon size={13} /><span>LinkedIn</span>
                    </a>
                    <a href={`mailto:${PROFILE.email}`} className="glass-social-chip" aria-label="Gmail">
                      <GmailIcon size={13} color /><span>Gmail</span>
                    </a>
                    <a href={PROFILE.hackerearth} target="_blank" rel="noreferrer" className="glass-social-chip hide-sm" aria-label="HackerEarth">
                      <HackerEarthIcon size={13} /><span>HackerEarth</span>
                    </a>
                    <a href={PROFILE.resume} target="_blank" rel="noreferrer" className="glass-social-chip glass-social-chip--acc" aria-label="Résumé PDF">
                      <FileText size={13} /><span>Résumé</span>
                    </a>
                  </Glass>
                </div>
              </div>

              <div className="hero-face-slot hero-stagger hero-stagger--2">
                <HeroFacePortal revealed={rideReady} onPulse={handleFacePulse} />
              </div>
            </div>
            <HeroDeskLamp text={PROFILE.wordmark} ready={rideReady} />
            <button
              type="button"
              className="hero-scroll-cue hero-stagger hero-stagger--4"
              onClick={() => jumpTo('experience')}
              aria-label="Scroll to explore experience"
            >
              <span className="hero-scroll-cue__line" aria-hidden="true" />
              <span>SCROLL TO EXPLORE</span>
            </button>
          </section>

          {/* 02 IMPACT SNAPSHOT (upgraded from single-line punch quote) */}
          <section ref={punchLayerRef} className="layer layer--punch" style={{ opacity: 0, visibility: 'hidden' }}>
            <div className="punch-wrap">
              <div className="punch-eyebrow mono-dim">
                <Sparkles size={12} className="acc" />
                <span>IMPACT SNAPSHOT · ENTERPRISE AI &amp; LIVE BUILDS</span>
              </div>
              <h2 className="punch-quote">
                <span className="punch-word punch-word--1"><span className="acc">“</span><span className="punch-shimmer">40%</span></span>{' '}
                <span className="punch-word punch-word--2">faster</span>{' '}
                <span className="punch-word punch-word--3">workflows.<span className="acc">”</span></span>
              </h2>
              <p className="punch-sub">
                Measured across daily client-facing delivery at Deutsche Bank inside HCLTech AIForce — backed by 6 live-deployed open-source apps.
              </p>

              <div className="punch-metrics" role="list" aria-label="Verified impact metrics">
                <Glass as="div" role="listitem" tone="dark" material="frosted" look={{ blur: 1.15, opacity: 0.56, rim: 1.25 }} className="punch-stat" style={{ '--i': 0 }}>
                  <span className="punch-stat__val">~70%</span>
                  <span className="punch-stat__lbl">Output accuracy</span>
                  <span className="punch-stat__note">RAG + multi-agent compliance</span>
                </Glass>
                <Glass as="div" role="listitem" tone="dark" material="frosted" look={{ blur: 1.2, opacity: 0.62, rim: 1.45 }} className="punch-stat punch-stat--accent" style={{ '--i': 1 }}>
                  <span className="punch-stat__val">~40%</span>
                  <span className="punch-stat__lbl">Efficiency gain</span>
                  <span className="punch-stat__note">Compliance &amp; migration workflows</span>
                </Glass>
                <Glass as="div" role="listitem" tone="dark" material="frosted" look={{ blur: 1.15, opacity: 0.56, rim: 1.25 }} className="punch-stat" style={{ '--i': 2 }}>
                  <span className="punch-stat__val">~20%</span>
                  <span className="punch-stat__lbl">Shorter SDLC</span>
                  <span className="punch-stat__note">End-to-end delivery cycle time</span>
                </Glass>
                <Glass as="div" role="listitem" tone="dark" material="frosted" look={{ blur: 1.15, opacity: 0.56, rim: 1.25 }} className="punch-stat" style={{ '--i': 3 }}>
                  <span className="punch-stat__val">6–7</span>
                  <span className="punch-stat__lbl">Enterprise teams</span>
                  <span className="punch-stat__note">7–8 Python tool connectors</span>
                </Glass>
                <Glass
                  as="button"
                  type="button"
                  role="listitem"
                  tone="dark"
                  material="frosted"
                  interactive
                  look={{ blur: 1.15, opacity: 0.56, rim: 1.3 }}
                  className="punch-stat punch-stat--link"
                  style={{ '--i': 4 }}
                  onClick={() => {
                    setWorkFilter('live');
                    setActiveWorkIdx(0);
                    workBgRefs.current = [];
                    posterRefs.current = [];
                    jumpTo('work');
                  }}
                >
                  <span className="punch-stat__val">6</span>
                  <span className="punch-stat__lbl">Live apps ↗</span>
                  <span className="punch-stat__note">3D, WebGL2, Stockfish &amp; games</span>
                </Glass>
              </div>

              <Glass
                as="div"
                tone="dark"
                material="frosted"
                look={{ blur: 1.0, opacity: 0.55, rim: 1.25 }}
                className="punch-by-pill"
              >
                <CompanyLogo id="db" size={16} />
                <span className="mono-dim">DEUTSCHE BANK</span>
                <span className="mono-dim">·</span>
                <CompanyLogo id="hcl" size={15} />
                <CompanyLogo id="aiforce" size={17} />
                <span className="mono-dim hide-sm">·</span>
                <CompanyLogo id="keysight" size={16} className="hide-sm" />
                <span className="mono-dim hide-sm">KEYSIGHT</span>
                <button type="button" className="punch-jump-btn" onClick={() => jumpTo('experience')}>
                  <span>EXPERIENCE →</span>
                </button>
              </Glass>
            </div>
          </section>

          {/* 03 EXPERIENCE — Full résumé timeline with real company logos */}
          <section ref={expLayerRef} className="layer layer--experience" style={{ opacity: 0, visibility: 'hidden' }}>
            <ExperienceSection activeIdx={activeExpIdx} onSelect={jumpToExpIndex} />
          </section>

          {/* 04 PROJECTS (WORK) — Filterable 3D Carousel w/ Live + GitHub + Explainable Modal */}
          <section
            ref={workLayerRef}
            className="layer layer--work"
            style={{ opacity: 0, visibility: 'hidden' }}
            onPointerDown={handleWorkDragStart}
            onPointerMove={handleWorkDragMove}
            onPointerUp={handleWorkDragEnd}
            onPointerCancel={handleWorkDragEnd}
            onPointerLeave={handleWorkDragEnd}
          >
            <div className="work-header">
              <div className="work-header-top">
                <Glass
                  as="div"
                  tone="dark"
                  material="frosted"
                  look={{ blur: 1.0, opacity: 0.52, rim: 1.2 }}
                  className="work-meta-pill"
                >
                  <span ref={workMetaRef} className="mono-dim">
                    <span className="acc">({filteredWork[0]?.num || '01'})</span> {filteredWork[0]?.category || ''} — {filteredWork[0]?.year || ''}
                  </span>
                </Glass>

                <Glass
                  as="div"
                  tone="dark"
                  material="frosted"
                  look={{ blur: 1.1, opacity: 0.58, rim: 1.25 }}
                  className="work-filter-bar"
                  role="tablist"
                  aria-label="Filter projects"
                >
                  {WORK_FILTERS.map((f) => {
                    const count = f.id === 'all' ? WORK.length : WORK.filter((w) => w.group === f.id).length;
                    const active = workFilter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        className={`work-filter-btn ${active ? 'is-active' : ''}`}
                        onClick={() => handleWorkFilter(f.id)}
                      >
                        <span>{f.label}</span>
                        <span className="work-filter-cnt">{count}</span>
                      </button>
                    );
                  })}
                </Glass>
              </div>
              <div className="work-title-stage" aria-live="polite">
                {filteredWork.map((item, idx) => (
                  <h2
                    key={`${workFilter}-${item.id}`}
                    ref={(el) => { workBgRefs.current[idx] = el; }}
                    className="work-header-title"
                  >
                    {item.companyLogo && <CompanyLogo id={item.companyLogo} size={30} />}
                    <span>{item.title}</span>
                  </h2>
                ))}
              </div>
            </div>

            <div className="work-track">
              {filteredWork.map((item, idx) => (
                <div
                  key={`${workFilter}-${item.id}`}
                  ref={(el) => { posterRefs.current[idx] = el; }}
                  className="work-poster"
                  onClick={() => {
                    if (dragStateRef.current.moved > 10) return;
                    if (Math.abs(idx - activeWorkIdx) >= 1) jumpToWorkIndex(idx);
                    else setSelectedWork(item);
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Open ${item.title} details`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedWork(item);
                    }
                  }}
                >
                  <Glass
                    as="div"
                    tone="dark"
                    material="clear"
                    interactive
                    look={{ blur: 0.5, opacity: 0.3, rim: 1.4, highlight: 1.3, lensing: 1.25, shadow: 1.25 }}
                    className="work-poster__face"
                  >
                    <PosterArt item={item} />

                    {/* Top-right clickable action pills: Details + Live (verified HTTP 200) + GitHub */}
                    <div className="work-poster__actions" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className="work-poster__btn work-poster__btn--details"
                        onClick={() => setSelectedWork(item)}
                        aria-label={`Explain ${item.title}`}
                      >
                        <span>Details</span>
                      </button>
                      {item.liveUrl && (
                        <a
                          href={item.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="work-poster__btn work-poster__btn--live"
                          aria-label={`${item.title} live demo`}
                        >
                          <Globe size={12} />
                          <span>Live</span>
                          <ExternalLink size={10} />
                        </a>
                      )}
                      {item.github && (
                        <a
                          href={item.github}
                          target="_blank"
                          rel="noreferrer"
                          className="work-poster__btn"
                          aria-label={`${item.title} on GitHub`}
                        >
                          <GitHubIcon size={12} />
                          <span>GitHub</span>
                          <ExternalLink size={10} />
                        </a>
                      )}
                    </div>

                    {/* Tech logo chips strip cleanly tucked bottom-left inside poster */}
                    <div className="work-poster__logos" aria-hidden="true">
                      {item.tech.slice(0, 4).map((t) => (
                        <span key={t} className="work-tech-chip" title={t}>
                          <TechLogo name={t} size={11} tone="dark" />
                          <span>{t}</span>
                        </span>
                      ))}
                    </div>
                  </Glass>
                  <div className="work-poster__reflect" aria-hidden="true">
                    <PosterArt item={item} />
                  </div>
                </div>
              ))}
            </div>

            <div className="work-controls">
              <Glass
                as="button"
                type="button"
                tone="dark"
                material="frosted"
                interactive
                look={{ blur: 1.15, opacity: 0.65, rim: 1.35 }}
                className="work-nav-btn"
                aria-label="Previous project"
                disabled={activeWorkIdx === 0 || filteredWork.length <= 1}
                onClick={() => jumpToWorkIndex(activeWorkIdx - 1)}
              >
                <ChevronLeft size={16} />
              </Glass>

              <Glass
                as="div"
                tone="dark"
                material="frosted"
                interactive
                look={{ blur: 1.25, opacity: 0.68, rim: 1.4, lensing: 1.35 }}
                className="work-dock"
              >
                {filteredWork.map((item, idx) => (
                  <button
                    key={`${workFilter}-${item.id}`}
                    type="button"
                    className={`work-dock__item ${idx === activeWorkIdx ? 'is-active' : ''}`}
                    onClick={() => jumpToWorkIndex(idx)}
                  >
                    <span className="work-dock__num">{item.num}</span>
                    <span className="work-dock__name">{item.title}</span>
                  </button>
                ))}
              </Glass>

              <Glass
                as="button"
                type="button"
                tone="dark"
                material="frosted"
                interactive
                look={{ blur: 1.15, opacity: 0.65, rim: 1.35 }}
                className="work-nav-btn"
                aria-label="Next project"
                disabled={activeWorkIdx >= filteredWork.length - 1 || filteredWork.length <= 1}
                onClick={() => jumpToWorkIndex(activeWorkIdx + 1)}
              >
                <ChevronRight size={16} />
              </Glass>
            </div>
          </section>

          {/* 05 CORE SKILLS (STACK) — Warm paper (#edece7) diagonal wipe + real tech logos */}
          <section ref={stackLayerRef} className="layer layer--stack" style={{ visibility: 'hidden' }}>
            <div className="stack-trail" aria-hidden="true">
              <ImageTrail
                items={trailImages}
                size={215}
                aspectRatio={1.6}
                radius={4}
                threshold={64}
                lifetime={0.55}
                appearScale={0.94}
                exitScale={0.86}
                rotation={3}
                stack={5}
              />
            </div>
            <GlassThemeProvider appearance="light" design="liquid">
              <div className="stack-inner">
                <div className="stack-eyebrow mono-ink">
                  <Layers size={12} /> (04) CORE SKILLS &amp; CERTIFICATIONS
                </div>
                <BlurText
                  text="Agentic AI. Built for production."
                  animateBy="words"
                  direction="bottom"
                  delay={45}
                  stepDuration={0.32}
                  blur={6}
                  distance={24}
                  className="stack-head"
                />
                <Glass
                  as="div"
                  tone="light"
                  material="frosted"
                  interactive
                  look={{ blur: 1.2, opacity: 0.62, rim: 1.4, highlight: 1.3, lensing: 1.35 }}
                  className="stack-lead-row"
                >
                  <div className="stack-price">5+ Years Exp.</div>
                  <p className="stack-copy">
                    Direct client-facing delivery from problem discovery and Python connectors through RAG evaluation and human-in-the-loop iteration. Move your cursor to preview builds.
                  </p>
                  <Magnet padding={28} magnetStrength={4}>
                    <button type="button" className="btn-ink-outline" onClick={() => setDrawerOpen(true)}>
                      <MessageSquare size={13} />
                      <span>START A CONVERSATION →</span>
                    </button>
                  </Magnet>
                </Glass>
                <div className="stack-table">
                  {SKILLS.map((g, idx) => {
                    const Icon = SKILL_ICONS[idx] || Sparkles;
                    return (
                      <Glass
                        key={g.num}
                        as="div"
                        tone="light"
                        material="clear"
                        interactive
                        look={{ blur: 0.9, opacity: 0.45, rim: 1.15 }}
                        className="stack-row"
                      >
                        <span className="stack-row__num">{g.num}</span>
                        <span className="stack-row__label">
                          <Icon size={15} className="stack-row__ico" />
                          <span>{g.label}</span>
                        </span>
                        <span className="stack-row__chips">
                          {g.items.map((skill) => (
                            <span key={skill} className="skill-logo-chip">
                              <TechLogo name={skill} size={13} tone="light" />
                              <span>{skill}</span>
                            </span>
                          ))}
                        </span>
                      </Glass>
                    );
                  })}
                </div>
              </div>
            </GlassThemeProvider>
          </section>

          {/* 06 EDUCATION, CERTIFICATIONS & SUMMARY (ABOUT) */}
          <section ref={aboutLayerRef} className="layer layer--about" style={{ opacity: 0, visibility: 'hidden' }}>
            <div ref={aboutPhotoRef} className="about-backdrop" aria-hidden="true">
              <div className="about-ledge" />
              <div className="about-glow" />
            </div>
            <div className="about-inner">
              <div className="about-top mono-dim">
                <span><GraduationCap size={12} className="acc" /> (05) EDUCATION &amp; SUMMARY</span>
                <span>5+ YRS EXPERIENCE</span>
              </div>
              <h2 className="about-head">
                <BlurText
                  text="How I got here."
                  animateBy="words"
                  direction="bottom"
                  delay={60}
                  stepDuration={0.35}
                  blur={8}
                  distance={28}
                />
              </h2>
              <div className="about-cols">
                <Glass
                  as="div"
                  tone="dark"
                  material="frosted"
                  look={{ blur: 1.1, opacity: 0.48, rim: 1.2 }}
                  className="about-card"
                >
                  <div className="about-card__hd mono-acc"><Briefcase size={11} /> PROFESSIONAL SUMMARY</div>
                  <p className="about-bio">
                    Forward Deployed Engineer with 5 years of software engineering experience, including 2+ years working directly with client stakeholders across 6–7 teams at Deutsche Bank delivering GenAI and agentic AI workflows inside HCLTech AIForce.
                  </p>
                  <p className="about-bio about-bio--mt">
                    Previously engineered C# Windows software for Keysight’s LTE &amp; 5G NR simulator, researched patents at TT Consultants, and programmed solar microcontrollers at Signify Innovations. Outside work: {FUN.map((f) => f.title.toLowerCase()).join(' and ')}.
                  </p>
                </Glass>
                <Glass
                  as="div"
                  tone="dark"
                  material="frosted"
                  look={{ blur: 1.1, opacity: 0.48, rim: 1.2 }}
                  className="about-card"
                >
                  <div className="about-card__hd mono-acc"><GraduationCap size={12} /> EDUCATION</div>
                  <div className="about-logo-block">
                    <CompanyLogo id="iiituna" size={40} />
                    <div>
                      <strong className="about-edu-deg">{EDUCATION.degree}</strong>
                      <div className="mono-dim about-edu-school">{EDUCATION.school}</div>
                      <div className="mono-acc about-edu-yr">{EDUCATION.year}</div>
                    </div>
                  </div>
                </Glass>
                <Glass
                  as="div"
                  tone="dark"
                  material="frosted"
                  interactive
                  look={{ blur: 1.2, opacity: 0.56, rim: 1.3 }}
                  className="about-specs"
                >
                  <div className="about-spec-row">
                    <span className="mono-dim"><Award size={12} className="acc" /> CERTIFICATIONS</span>
                    <div className="about-cert-item">
                      <CompanyLogo id="aws" size={22} />
                      <span>AWS Partner: Agentic AI Essentials</span>
                    </div>
                    <div className="about-cert-item">
                      <TechLogo name="ChatGPT" size={14} tone="dark" />
                      <span>Mastering Generative AI and ChatGPT</span>
                    </div>
                  </div>
                  <div className="about-spec-row">
                    <span className="mono-dim"><Building2 size={11} className="acc" /> EXPERIENCE TIMELINE</span>
                    <div className="about-org-logos">
                      <span className="about-org-pill" title="HCLTech"><CompanyLogo id="hcl" size={15} /></span>
                      <span className="about-org-pill" title="HCLTech AI Force"><CompanyLogo id="aiforce" size={16} /></span>
                      <span className="about-org-pill" title="Deutsche Bank"><CompanyLogo id="db" size={16} /></span>
                      <span className="about-org-pill" title="Keysight Technologies"><CompanyLogo id="keysight" size={16} /></span>
                      <span className="about-org-pill" title="TT Consultants Pvt. Ltd."><CompanyLogo id="tt" size={16} compact /></span>
                      <span className="about-org-pill" title="Signify Innovations Pvt. Ltd."><CompanyLogo id="signify" size={16} compact /></span>
                    </div>
                  </div>
                </Glass>
              </div>
            </div>
          </section>

          {/* 07 FAQ */}
          <section ref={faqLayerRef} className="layer layer--faq" style={{ opacity: 0, visibility: 'hidden' }}>
            <div ref={faqInnerRef} className="faq-inner">
              <div className="mono-dim"><HelpCircle size={12} className="acc" /> (06) QUESTIONS</div>
              <h2 className="faq-head">Before we connect.</h2>
              <div className="faq-list">
                {FAQ.map((item) => (
                  <Glass
                    key={item.num}
                    as="article"
                    tone="dark"
                    material="regular"
                    interactive
                    look={{ blur: 1.0, opacity: 0.44, rim: 1.2 }}
                    className="faq-item"
                  >
                    <span className="mono-acc"><HelpCircle size={11} /> {item.num}</span>
                    <h3 className="faq-q">{item.q}</h3>
                    <p className="faq-a">{item.a}</p>
                  </Glass>
                ))}
              </div>
            </div>
          </section>

          {/* 08 META ARTBOARD INSPECTOR */}
          <section ref={artboardLayerRef} className="layer layer--artboard" style={{ opacity: 0, visibility: 'hidden' }}>
            <div className="ab-strip" role="navigation" aria-label="Page artboards">
              {ARTBOARD_FRAMES.map((fr) => {
                const Icon = fr.icon;
                return (
                  <button
                    key={fr.num}
                    type="button"
                    className={`ab-thumb ab-thumb--${fr.accent}`}
                    onClick={() => jumpTo(fr.target)}
                  >
                    <Glass
                      as="div"
                      tone={fr.accent === 'paper' ? 'light' : 'dark'}
                      material="frosted"
                      interactive
                      look={{ blur: 1.0, opacity: fr.accent === 'paper' ? 0.85 : 0.56, rim: 1.25 }}
                      className="ab-thumb__frame"
                    >
                      <Icon size={14} className="ab-thumb__ico" />
                      <span className="ab-thumb__tag">{fr.tag || '+'}</span>
                    </Glass>
                    <div className="ab-thumb__meta">
                      <span>{fr.num} {fr.label}</span>
                      <span>{fr.num === '+' ? '' : '1440×900'}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="ab-body">
              <div className="ab-copy">
                <span className="ab-eyebrow mono-acc">
                  <Sparkles size={11} />
                  <span>PLAY + BUILD · PHILOSOPHY</span>
                </span>
                <h2 className="ab-head">
                  <span className="ab-head__line">Play is just</span>
                  <span className="ab-head__line"><em className="ab-head__serif">debugging</em></span>
                  <span className="ab-head__line">in disguise.</span>
                </h2>
                <p className="ab-sub">
                  You came for the résumé —<br />
                  and stayed <span ref={pxCounterRef} className="acc ab-px">0 px</span> for the craft.
                </p>
              </div>

              <div className="ab-sel-box" aria-hidden="true">
                <span className="ab-sel-tag"><Layers3 size={11} /> PLAY + BUILD · 3D LAYER</span>
                <span className="ab-handle ab-handle--tl" />
                <span className="ab-handle ab-handle--tr" />
                <span className="ab-handle ab-handle--bl" />
                <span className="ab-handle ab-handle--br" />
              </div>
            </div>
          </section>

          {/* 09 CONTACT — Golden-Hour Cobblestone World Finale */}
          <section ref={contactLayerRef} className="layer layer--contact" style={{ opacity: 0, visibility: 'hidden' }}>
            {worldActive && (
              <Suspense fallback={null}>
                <CobblestoneWorld active={worldActive} />
              </Suspense>
            )}
            <div className="world-scrim" aria-hidden="true" />
            <Glass
              as="div"
              tone="dark"
              material="clear"
              look={{ blur: 0.72, opacity: 0.24, rim: 1.25, highlight: 1.15 }}
              className="contact-inner"
            >
              <span className="contact-status-pill">
                <i className="hero-live-dot" />
                <span>OPEN FOR NEW ROLES · 2027</span>
              </span>
              <h2 className="contact-head">
                <span className="contact-line contact-line--1">Let’s build</span>
                <span className="contact-line contact-line--2">something <span className="contact-gold">real.</span></span>
              </h2>
              <p className="contact-sub">
                Tell me about your team or problem.<br />
                I read and reply to every message myself.
              </p>
              <Magnet padding={40} magnetStrength={4}>
                <button type="button" className="btn-accent contact-cta" onClick={() => setDrawerOpen(true)}>
                  <MessageSquare size={14} />
                  <span>START A CONVERSATION →</span>
                </button>
              </Magnet>
            </Glass>
          </section>

          {/* 10 FOOTER — Warm Obsidian Gallery: 3D Chess on scroll -> 2D Playable Board on hover/tap */}
          <section ref={footerLayerRef} className={`layer layer--footer ${chessOpen ? 'is-chess-open' : ''}`} style={{ opacity: 0, visibility: 'hidden' }}>
            <div className="footer-scene" aria-hidden="true">
              <div className="footer-scene__lines" />
              <div className="footer-scene__glow-left" />
              <div className="footer-scene__spot" />
              <div className="footer-scene__dots" />
              <div className="footer-scene__floor" />
            </div>

            {/* Desktop real WebGL 3D Staunton board — disappears instantly when 2D board opens */}
            {!isNarrowChess && footerActive && (
              <Suspense fallback={null}>
                <ChessBackdrop active={footerActive} dimmed={chessOpen} />
              </Suspense>
            )}
            <div className="footer-chess-scrim" aria-hidden="true" />

            {/* Desktop hover zone covering full 3D chessboard: PLAY mounts ONLY while cursor is over the board and unmounts immediately on leave */}
            {!chessOpen && !isNarrowChess && (
              <div
                className="chess-hover-zone"
                aria-label="Interactive chessboard"
                onPointerEnter={() => setChessHover(true)}
                onPointerLeave={() => setChessHover(false)}
                onMouseEnter={() => setChessHover(true)}
                onMouseLeave={() => setChessHover(false)}
              >
                {chessHover && (
                  <button
                    type="button"
                    className="chess-play-btn"
                    onClick={openChessFromClick}
                    aria-label="Play the chess position"
                  >
                    <Play size={13} fill="currentColor" aria-hidden="true" />
                    <span>PLAY</span>
                  </button>
                )}
              </div>
            )}

            {/* Mobile upper-half scrim to dismiss the half-screen chess sheet */}
            {chessOpen && isNarrowChess && (
              <button
                type="button"
                className="chess-mobile-scrim"
                onClick={closeChess}
                aria-label="Close chessboard"
              />
            )}

            <div className={`footer-layout ${chessOpen ? 'is-open' : ''}`}>
              <div className="footer-inner">
                <div className="mono-dim">SESSION’S OVER</div>
                <button
                  type="button"
                  className="footer-email"
                  onClick={copyFooterEmail}
                  onPointerEnter={() => {
                    scrambleText(footerMailTxtRef.current, { text: PROFILE.email });
                    animateArrow(footerMailArrowRef.current, '↗');
                  }}
                  onPointerLeave={() => resetArrow(footerMailArrowRef.current)}
                >
                  <span ref={footerMailTxtRef}>{emailCopied ? 'copied to clipboard' : PROFILE.email}</span>
                  {emailCopied ? <Check size={34} className="acc" /> : <span ref={footerMailArrowRef} className="sk-arrow footer-email__arr">↗</span>}
                </button>

                <div className="footer-cols">
                  <div className="footer-col">
                    <div className="mono-dim footer-col__hd">MENU</div>
                    {[
                      ['EXPERIENCE', 'experience'],
                      ['PROJECTS', 'work'],
                      ['SKILLS', 'stack'],
                      ['EDUCATION', 'about'],
                      ['FAQ', 'faq'],
                      ['CONTACT', 'contact'],
                    ].map(([lbl, id]) => (
                      <button key={id} type="button" className="footer-link" onClick={() => jumpTo(id)}>
                        {lbl}
                      </button>
                    ))}
                  </div>
                  <div className="footer-col">
                    <div className="mono-dim footer-col__hd">ELSEWHERE</div>
                    <Glass as="div" tone="dark" material="frosted" look={{ blur: 1.0, opacity: 0.48, rim: 1.2 }} className="footer-social-grid">
                      <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="footer-pill">
                        <LinkedInIcon size={13} /><span>LINKEDIN · MRZERO0</span><ArrowUpRight size={11} />
                      </a>
                      <a href={PROFILE.github} target="_blank" rel="noreferrer" className="footer-pill">
                        <GitHubIcon size={13} /><span>GITHUB · MR-ZERO0</span><ArrowUpRight size={11} />
                      </a>
                      <a href={PROFILE.hackerearth} target="_blank" rel="noreferrer" className="footer-pill">
                        <HackerEarthIcon size={13} /><span>HACKEREARTH</span><ArrowUpRight size={11} />
                      </a>
                      <MaskedPhone phone={PROFILE.phone} tone="dark" className="footer-pill" />
                      <a href={PROFILE.resume} target="_blank" rel="noreferrer" className="footer-pill footer-pill--acc">
                        <FileText size={13} /><span>RÉSUMÉ PDF</span><ArrowUpRight size={11} />
                      </a>
                    </Glass>
                  </div>
                </div>

                <SignatureMark active={footerActive} />
              </div>

              {/* Laptop: hidden until mouse hover opens it cleanly to the side; Mobile: tilted 3D board opens half-screen sheet on touch */}
              <div
                className={`footer-chess-slot ${chessOpen ? 'is-open' : ''}`}
                onClick={() => { if (isNarrowChess && !chessOpen) setChessOpen(true); }}
              >
                {chessOpen && isNarrowChess && <span className="chess-sheet-handle" aria-hidden="true" />}
                {(footerActive || chessOpen) && (
                  <Suspense fallback={null}>
                    <InteractiveChess onClose={chessOpen ? closeChess : null} />
                  </Suspense>
                )}
              </div>
            </div>

            <div className="footer-bottom">
              <span className="mono-dim">© 2027 {PROFILE.name.toUpperCase()}</span>
              <Glass as="span" tone="dark" material="frosted" look={{ blur: 1.0, opacity: 0.55, rim: 1.35 }} className="footer-avail">
                <i className="footer-sq" /> AVAILABLE FOR NEW ROLES
              </Glass>
            </div>
          </section>

          {/* MASTER 3D SKATEBOARD */}
          <SkateboardStage
            timelineRef={timelineRef}
            ready={rideReady}
            onGrabState={setBoardGrabbed}
          />
        </main>

        {drawerMounted && (
          <Suspense fallback={null}>
            <ContactDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
          </Suspense>
        )}
        {selectedWork && (
          <Suspense fallback={null}>
            <ProjectModal
              item={selectedWork}
              onClose={() => setSelectedWork(null)}
              onPrev={filteredWork.length > 1 ? openModalPrev : null}
              onNext={filteredWork.length > 1 ? openModalNext : null}
              positionLabel={modalIdx >= 0 ? `${modalIdx + 1}/${filteredWork.length}` : null}
            />
          </Suspense>
        )}
      </div>
    </ClickSpark>
  );
}
