import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Glass, GlassThemeProvider } from 'open-glass-ui';
import {
  AVATAR,
  AVATAR_FALLBACK,
  EDUCATION,
  ENGAGEMENTS,
  FAQ,
  FUN,
  PROFILE,
  SKILLS,
  STEPS,
  WORK,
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
import SkateboardStage from './components/SkateboardStage';
import CobblestoneWorld from './components/CobblestoneWorld';
import PosterArt from './components/PosterArt';
import ContactDrawer from './components/ContactDrawer';
import ProjectModal from './components/ProjectModal';
import Noise from './components/reactbits/Noise';
import ImageTrail from './components/reactbits/ImageTrail';
import ClickSpark from './components/reactbits/ClickSpark';
import Magnet from './components/reactbits/Magnet';
import BlurText from './components/reactbits/BlurText';
import DecryptedText from './components/reactbits/DecryptedText';
import { animateArrow, resetArrow, scrambleText } from './utils/scramble';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Compass,
  Cpu,
  Database,
  ExternalLink,
  FileText,
  GitHubIcon,
  GmailIcon,
  GraduationCap,
  HackerEarthIcon,
  HelpCircle,
  Layers,
  Layers3,
  LinkedInIcon,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Plug,
  Sparkles,
  TrendingUp,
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
  { num: '01', label: 'Work',    target: 'work',    accent: 'dark',  tag: '6 PROJECTS', icon: Briefcase },
  { num: '02', label: 'Impact',  target: 'punch',   accent: 'quote', tag: '~40% FAST',  icon: TrendingUp },
  { num: '03', label: 'Wall',    target: 'impact',  accent: 'wall',  tag: '5 STORIES',  icon: Building2 },
  { num: '04', label: 'Stack',   target: 'stack',   accent: 'paper', tag: 'AGENTIC AI', icon: Layers },
  { num: '05', label: 'About',   target: 'about',   accent: 'dark',  tag: 'IIIT UNA',   icon: User },
  { num: '06', label: 'FAQ',     target: 'faq',     accent: 'faq',   tag: '06 ITEMS',   icon: HelpCircle },
  { num: '07', label: 'Contact', target: 'contact', accent: 'world', tag: 'FINALE',     icon: Mail },
  { num: '+',  label: 'Talk',    target: 'drawer',  accent: 'plus',  tag: '',           icon: MessageSquare },
];

const SKILL_ICONS = [Sparkles, Code2, Plug, Database, Award];
const STEP_ICONS = [Compass, Cpu, CheckCircle2];

export default function App() {
  const [introDone, setIntroDone] = useState(false);
  const [rideReady, setRideReady] = useState(false);
  const [heroShock, setHeroShock] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedWork, setSelectedWork] = useState(null);
  const [activeId, setActiveId] = useState('hero');
  const [activeWorkIdx, setActiveWorkIdx] = useState(0);
  const [lightMode, setLightMode] = useState(false);
  const [isFooter, setIsFooter] = useState(false);
  const [boardGrabbed, setBoardGrabbed] = useState(false);
  const [trickToast, setTrickToast] = useState(null);
  const [worldActive, setWorldActive] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [vp, setVp] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));

  const timelineRef = useRef(buildTimeline(getTimelineScale(vp.w)));
  const spacerRef = useRef(null);

  // Layer refs for zero-React-overhead 60fps damped rAF loop
  const heroLayerRef = useRef(null);
  const heroWordRef = useRef(null);
  const heroSubRef = useRef(null);
  const heroDockRef = useRef(null);
  const scrollProgressRef = useRef(null);
  const footHudRef = useRef(null);
  const workLayerRef = useRef(null);
  const workBgRefs = useRef([]);
  const workMetaRef = useRef(null);
  const posterRefs = useRef([]);
  const punchLayerRef = useRef(null);
  const impactLayerRef = useRef(null);
  const impactListRef = useRef(null);
  const impactStepsRef = useRef(null);
  const stackLayerRef = useRef(null);
  const aboutLayerRef = useRef(null);
  const aboutPhotoRef = useRef(null);
  const faqLayerRef = useRef(null);
  const faqInnerRef = useRef(null);
  const artboardLayerRef = useRef(null);
  const pxCounterRef = useRef(null);
  const contactLayerRef = useRef(null);
  const footerLayerRef = useRef(null);
  const toastTimerRef = useRef(0);
  const footerMailArrowRef = useRef(null);
  const footerMailTxtRef = useRef(null);
  const dragStateRef = useRef({ active: false, startX: 0, startClientY: 0, startY: 0, moved: 0, axis: null });

  const trailImages = useMemo(() => makeTrailImages(), []);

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

  const handleTrick = useCallback((name) => {
    window.clearTimeout(toastTimerRef.current);
    setTrickToast({ name, id: Date.now() });
    toastTimerRef.current = window.setTimeout(() => setTrickToast(null), 1150);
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

  const jumpTo = useCallback((target) => {
    if (target === 'drawer') {
      setDrawerOpen(true);
      return;
    }
    const y = getSectionScrollTarget(target, timelineRef.current);
    window.scrollTo({ top: y, behavior: 'smooth' });
  }, []);

  const jumpToWorkIndex = useCallback((idx) => {
    const clamped = clamp(idx, 0, WORK.length - 1);
    const seg = timelineRef.current.map.work;
    const span = seg.len - 200;
    const y = seg.start + (clamped / (WORK.length - 1)) * span;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }, []);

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
    let lastWorkIdx = 0;
    let lastLight = false;
    let lastFooter = false;
    let lastWorld = false;

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const tl = timelineRef.current;
      const m = tl.map;
      const rawSy = window.scrollY;

      // Exponentially damped scroll inertia for buttery carousel & transitions
      const snap = Math.abs(rawSy - smoothSy) > 2200;
      smoothSy = snap ? rawSy : smoothSy + (rawSy - smoothSy) * (1 - Math.exp(-dt * 9.5));
      const sy = smoothSy;

      const h = window.innerHeight;
      const w = window.innerWidth;

      const curActive = getActiveSectionId(sy, tl);
      if (curActive !== lastActive) {
        lastActive = curActive;
        setActiveId(curActive);
      }

      // Slim left-edge scroll progress hairline (inspired by geoffreyheckmann.com)
      if (scrollProgressRef.current) {
        const maxS = Math.max(1, tl.totalScroll - h);
        const pct = clamp(sy / maxS, 0, 1);
        scrollProgressRef.current.style.transform = `scaleY(${pct.toFixed(4)})`;
      }

      // 01 HERO
      const pHeroOut = smoothstep(m.hero.start + 120, m.hero.end - 40, sy);
      if (heroLayerRef.current) {
        heroLayerRef.current.style.opacity = String(1 - pHeroOut);
        heroLayerRef.current.style.transform = `translate3d(0, ${(-pHeroOut * 84).toFixed(1)}px, 0)`;
        heroLayerRef.current.style.pointerEvents = pHeroOut > 0.85 ? 'none' : 'auto';
      }

      // 02 WORK — Silky curved 3D perspective carousel + dual cross-fading titles
      const wIn = smoothstep(m.work.start - 280, m.work.start + 180, sy);
      const wOut = smoothstep(m.work.end - 220, m.work.end + 180, sy);
      const wVis = wIn * (1 - wOut);
      if (workLayerRef.current) {
        workLayerRef.current.style.opacity = String(wVis);
        workLayerRef.current.style.visibility = wVis > 0.004 ? 'visible' : 'hidden';
        workLayerRef.current.style.pointerEvents = wVis > 0.4 ? 'auto' : 'none';
      }
      const wProg = clamp((sy - m.work.start) / Math.max(1, m.work.len - 200), 0, 1);
      const continuousIdx = wProg * (WORK.length - 1);
      const nearestIdx = Math.round(continuousIdx);
      if (nearestIdx !== lastWorkIdx) {
        lastWorkIdx = nearestIdx;
        setActiveWorkIdx(nearestIdx);
      }

      const posterSpacing = Math.min(880, Math.max(w * 0.66, 360));
      posterRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rel = idx - continuousIdx;
        const absRel = Math.abs(rel);
        // Gentle curved gallery arc (subtle Y dip & Z depth recess)
        const tx = rel * posterSpacing;
        const ty = absRel * absRel * 18;
        const tz = -absRel * 210;
        const ry = clamp(-rel * 19, -28, 28);
        const sc = clamp(1 - absRel * 0.16, 0.72, 1);
        const op = clamp(1 - Math.max(0, absRel - 0.5) * 0.95, 0, 1);
        el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
        el.style.opacity = op.toFixed(4);
        el.style.zIndex = String(20 - Math.round(absRel * 6));
      });

      // Smooth cosine cross-fade + horizontal slide on background titles (zero pop!)
      workBgRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rel = idx - continuousIdx;
        const absRel = Math.abs(rel);
        const op = absRel >= 1 ? 0 : Math.cos(absRel * Math.PI * 0.5);
        const tx = rel * w * 0.38;
        el.style.opacity = (op * op * 0.92).toFixed(4);
        el.style.transform = `translate3d(${tx.toFixed(2)}px, -50%, 0)`;
      });

      if (workMetaRef.current) {
        const active = WORK[nearestIdx];
        if (active) {
          workMetaRef.current.innerHTML = `<span class="acc">(${active.num})</span> ${active.category} — ${active.year}`;
        }
      }

      // 03 PUNCH
      const pIn = smoothstep(m.punch.start - 240, m.punch.start + 180, sy);
      const pOut = smoothstep(m.punch.end - 220, m.punch.end + 180, sy);
      const pVis = pIn * (1 - pOut);
      if (punchLayerRef.current) {
        punchLayerRef.current.style.opacity = String(pVis);
        punchLayerRef.current.style.visibility = pVis > 0.004 ? 'visible' : 'hidden';
        const lift = (1 - pIn) * 42 - pOut * 42;
        punchLayerRef.current.style.transform = `translate3d(0, ${lift.toFixed(1)}px, 0) scale(${(0.95 + pIn * 0.05).toFixed(3)})`;
      }

      // 04 IMPACT WALL
      const iIn = smoothstep(m.impact.start - 240, m.impact.start + 200, sy);
      const iOut = smoothstep(m.impact.end - 180, m.impact.end + 200, sy);
      const iVis = iIn * (1 - iOut);
      const iProg = segProgress(sy, m.impact);
      if (impactLayerRef.current) {
        impactLayerRef.current.style.opacity = String(iVis);
        impactLayerRef.current.style.visibility = iVis > 0.004 ? 'visible' : 'hidden';
        impactLayerRef.current.style.pointerEvents = iVis > 0.4 ? 'auto' : 'none';
      }
      if (impactListRef.current) {
        const travel = Math.max(0, impactListRef.current.scrollHeight - h * 0.54);
        const iy = -travel * clamp(iProg * 1.12 - 0.05, 0, 1);
        impactListRef.current.style.transform = `translate3d(0, ${iy.toFixed(1)}px, 0)`;
      }
      if (impactStepsRef.current) {
        const sIn = smoothstep(0.5, 0.82, iProg);
        impactStepsRef.current.style.opacity = String(sIn);
        impactStepsRef.current.style.transform = `translate3d(0, ${((1 - sIn) * 28).toFixed(1)}px, 0)`;
      }

      // 05 STACK — diagonal paper (#edece7) wipe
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

      // 06 ABOUT
      const aIn = smoothstep(m.about.start - 200, m.about.start + 240, sy);
      const aOut = smoothstep(m.about.end - 220, m.about.end + 200, sy);
      const aVis = aIn * (1 - aOut);
      if (aboutLayerRef.current) {
        aboutLayerRef.current.style.opacity = String(aVis);
        aboutLayerRef.current.style.visibility = aVis > 0.004 ? 'visible' : 'hidden';
        aboutLayerRef.current.style.pointerEvents = aVis > 0.4 ? 'auto' : 'none';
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
        faqLayerRef.current.style.opacity = String(fVis);
        faqLayerRef.current.style.visibility = fVis > 0.004 ? 'visible' : 'hidden';
        faqLayerRef.current.style.pointerEvents = fVis > 0.4 ? 'auto' : 'none';
      }
      if (faqInnerRef.current) {
        const maxShift = Math.max(0, faqInnerRef.current.scrollHeight - h * 0.68);
        faqInnerRef.current.style.transform = `translate3d(0, ${(-maxShift * fProg).toFixed(1)}px, 0)`;
      }

      // 08 ARTBOARD INSPECTOR
      const abIn = smoothstep(m.artboard.start - 260, m.artboard.start + 220, sy);
      const abOut = smoothstep(m.artboard.end - 220, m.artboard.end + 200, sy);
      const abVis = abIn * (1 - abOut);
      if (artboardLayerRef.current) {
        artboardLayerRef.current.style.opacity = String(abVis);
        artboardLayerRef.current.style.visibility = abVis > 0.004 ? 'visible' : 'hidden';
        artboardLayerRef.current.style.pointerEvents = abVis > 0.4 ? 'auto' : 'none';
      }
      if (pxCounterRef.current) {
        pxCounterRef.current.textContent = `${Math.round(sy).toLocaleString()} px`;
      }

      // 09 CONTACT — Cobblestone world finale
      const cIn = smoothstep(m.contact.start - 260, m.contact.start + 220, sy);
      const cOut = smoothstep(m.contact.end - 620, m.contact.end - 160, sy);
      const cVis = cIn * (1 - cOut);
      if (contactLayerRef.current) {
        contactLayerRef.current.style.opacity = String(cVis);
        contactLayerRef.current.style.visibility = cVis > 0.004 ? 'visible' : 'hidden';
        contactLayerRef.current.style.pointerEvents = cVis > 0.4 ? 'auto' : 'none';
      }
      const needWorld = cVis > 0.01;
      if (needWorld !== lastWorld) {
        lastWorld = needWorld;
        setWorldActive(needWorld);
      }

      // 10 FOOTER
      const ftIn = smoothstep(m.footer.start - 420, m.footer.end - h - 20, sy);
      if (footerLayerRef.current) {
        footerLayerRef.current.style.opacity = String(ftIn);
        footerLayerRef.current.style.visibility = ftIn > 0.004 ? 'visible' : 'hidden';
        footerLayerRef.current.style.pointerEvents = ftIn > 0.4 ? 'auto' : 'none';
      }
      const nextFooter = ftIn > 0.5;
      if (nextFooter !== lastFooter) {
        lastFooter = nextFooter;
        setIsFooter(nextFooter);
      }

      if (footHudRef.current) {
        const hudFade = 1 - smoothstep(m.footer.start - 500, m.footer.start - 120, sy);
        footHudRef.current.style.opacity = String(rideReady ? hudFade : 0);
      }
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [rideReady]);

  const initialHeight = timelineRef.current.totalScroll;
  const hudTone = lightMode ? 'light' : 'dark';
  const isSmallScreen = vp.w < 640;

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
          <div className="stage-bg" aria-hidden="true" />

          <div className="grain-layer" aria-hidden="true">
            <Noise
              opacity={isSmallScreen ? 0.05 : 0.07}
              size={1}
              fps={isSmallScreen ? 10 : 18}
              blendMode="overlay"
              contrast={0.75}
              colored={false}
            />
          </div>

          {/* 01 HERO — hybrid konrad.design wordmark + geoffreyheckmann.com face lens & neonStrike bloom */}
          <section ref={heroLayerRef} className={`layer layer--hero ${rideReady ? 'is-ready' : ''} ${heroShock ? 'is-shock' : ''}`}>
            <div className="hero-ambient-bloom" aria-hidden="true" />
            <div className="hero-top-row">
              <div ref={heroDockRef} className="hero-id-stack">
                <span className="mono-dim"><Sparkles size={11} className="acc" /> (01) AI + ENGINEERING</span>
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
                <p ref={heroSubRef} className="hero-sub">
                  I build GenAI and agentic AI workflows for enterprise banking.{' '}<br />
                  Scroll down and the board rides through my work :)
                </p>
              </div>

              <div className="hero-face-slot">
                <HeroFacePortal
                  revealed={rideReady}
                  onPulse={() => window.__boardTrigger?.('ollie')}
                />
              </div>
            </div>
            <h1 ref={heroWordRef} className={`hero-wordmark ${rideReady ? 'is-lit' : ''}`} aria-label={PROFILE.wordmark}>
              {PROFILE.wordmark}
            </h1>
          </section>

          {/* 02 WORK — Silky damped 3D carousel with drag, buttons & liquid glass scrubber */}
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
            <div className="work-bg-word" aria-hidden="true">
              {WORK.map((item, idx) => (
                <span
                  key={item.id}
                  ref={(el) => { workBgRefs.current[idx] = el; }}
                  className="work-bg-title"
                >
                  {item.title}
                </span>
              ))}
            </div>

            <Glass
              as="div"
              tone="dark"
              material="frosted"
              look={{ blur: 1.0, opacity: 0.52, rim: 1.2 }}
              className="work-meta-pill"
            >
              <span ref={workMetaRef} className="mono-dim">
                <span className="acc">(01)</span> {WORK[0].category} — {WORK[0].year}
              </span>
            </Glass>

            <div className="work-track">
              {WORK.map((item, idx) => (
                <div
                  key={item.id}
                  ref={(el) => { posterRefs.current[idx] = el; }}
                  className="work-poster"
                  onClick={() => {
                    if (dragStateRef.current.moved > 10) return;
                    if (Math.abs(idx - activeWorkIdx) >= 1) jumpToWorkIndex(idx);
                    else setSelectedWork(item);
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Open ${item.title} case study`}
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
                    {item.github && (
                      <a
                        href={item.github}
                        target="_blank"
                        rel="noreferrer"
                        className="work-poster__gh"
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`${item.title} on GitHub`}
                        title="Open GitHub repository"
                      >
                        <GitHubIcon size={13} />
                        <span>GitHub</span>
                        <ExternalLink size={11} />
                      </a>
                    )}
                  </Glass>
                  <div className="work-poster__reflect" aria-hidden="true">
                    <PosterArt item={item} />
                  </div>
                </div>
              ))}
            </div>

            {/* Liquid Glass Carousel Controls & Scrubber Dock */}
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
                disabled={activeWorkIdx === 0}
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
                {WORK.map((item, idx) => (
                  <button
                    key={item.id}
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
                disabled={activeWorkIdx === WORK.length - 1}
                onClick={() => jumpToWorkIndex(activeWorkIdx + 1)}
              >
                <ChevronRight size={16} />
              </Glass>
            </div>
          </section>

          {/* 03 PUNCH QUOTE */}
          <section ref={punchLayerRef} className="layer layer--punch" style={{ opacity: 0, visibility: 'hidden' }}>
            <div className="punch-wrap">
              <h2 className="punch-quote">
                <span className="acc">“</span>40% faster workflows.<span className="acc">”</span>
              </h2>
              <Glass
                as="div"
                tone="dark"
                material="frosted"
                look={{ blur: 1.0, opacity: 0.55, rim: 1.25 }}
                className="punch-by-pill"
              >
                <Building2 size={12} className="acc" />
                <span className="mono-dim">DEUTSCHE BANK · HCLTECH AIFORCE</span>
              </Glass>
            </div>
          </section>

          {/* 04 IMPACT WALL */}
          <section ref={impactLayerRef} className="layer layer--impact" style={{ opacity: 0, visibility: 'hidden' }}>
            <div className="impact-grid">
              <Glass
                as="div"
                tone="dark"
                material="frosted"
                interactive
                look={{ blur: 1.2, opacity: 0.58, rim: 1.35, lensing: 1.3, shadow: 1.2 }}
                className="impact-feature"
              >
                <img
                  src={AVATAR}
                  onError={(e) => { e.currentTarget.src = AVATAR_FALLBACK; }}
                  alt={PROFILE.name}
                  className="impact-feature__img"
                />
                <div className="impact-feature__shade" />
                <div className="impact-feature__meta">
                  <span className="mono-acc"><Briefcase size={11} /> HCLTECH · 2022–PRESENT</span>
                  <strong>{PROFILE.name}</strong>
                  <span className="mono-dim">{PROFILE.title.toUpperCase()}</span>
                </div>
              </Glass>

              <div className="impact-col-right">
                <div ref={impactListRef} className="impact-list">
                  {ENGAGEMENTS.map((e) => (
                    <Glass
                      key={e.num}
                      as="article"
                      tone="dark"
                      material="regular"
                      interactive
                      look={{ blur: 1.05, opacity: 0.42, rim: 1.15 }}
                      className="impact-item-glass"
                    >
                      <div className="impact-num mono-acc">
                        <Building2 size={11} /> {e.num}
                      </div>
                      <blockquote className="impact-quote">
                        <span className="acc">“</span>{e.quote}
                      </blockquote>
                      <div className="impact-who">
                        <strong>{e.who}</strong>
                        <span className="mono-dim"> · {e.role}</span>
                      </div>
                    </Glass>
                  ))}
                </div>
              </div>
            </div>

            <div ref={impactStepsRef} className="impact-steps">
              {STEPS.map((st, idx) => {
                const Icon = STEP_ICONS[idx];
                return (
                  <Glass
                    key={st.num}
                    as="div"
                    tone="dark"
                    material="frosted"
                    interactive
                    look={{ blur: 1.1, opacity: 0.55, rim: 1.25 }}
                    className="impact-step"
                  >
                    <div className="impact-step__head">
                      <span className="mono-acc">{st.num}</span>
                      <Icon size={14} className="acc" />
                    </div>
                    <div className="impact-step__title">{st.title}</div>
                    <p className="impact-step__text">{st.text}</p>
                  </Glass>
                );
              })}
            </div>
          </section>

          {/* 05 STACK — Warm paper (#edece7) diagonal wipe + Light Liquid Glass + ImageTrail */}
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
                  <Layers size={12} /> (04) CAPABILITIES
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
                        <span className="stack-row__items">{g.items.join(' · ')}</span>
                      </Glass>
                    );
                  })}
                </div>
              </div>
            </GlassThemeProvider>
          </section>

          {/* 06 ABOUT */}
          <section ref={aboutLayerRef} className="layer layer--about" style={{ opacity: 0, visibility: 'hidden' }}>
            <div ref={aboutPhotoRef} className="about-backdrop" aria-hidden="true">
              <div className="about-ledge" />
              <div className="about-glow" />
            </div>
            <div className="about-inner">
              <div className="about-top mono-dim">
                <span><User size={11} className="acc" /> (05) ABOUT</span>
                <span><MapPin size={11} className="acc" /> FIG. 05 · MEERUT → NOIDA, IN</span>
              </div>
              <h2 className="about-head">
                <BlurText
                  text="Hi, I’m Aman."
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
                  <p className="about-bio">
                    Forward Deployed Engineer with 5 years of software engineering experience, including 2+ years working directly with client stakeholders across 6–7 teams at Deutsche Bank delivering GenAI and agentic AI workflows inside HCLTech AIForce.
                  </p>
                </Glass>
                <Glass
                  as="div"
                  tone="dark"
                  material="frosted"
                  look={{ blur: 1.1, opacity: 0.48, rim: 1.2 }}
                  className="about-card"
                >
                  <p className="about-bio">
                    Before GenAI, I built C# Windows software for Keysight’s LTE &amp; 5G NR simulator, researched patents at TT Consultants, and programmed solar microcontrollers at Signify Innovations. Outside work: {FUN.map((f) => f.title.toLowerCase()).join(' and ')}.
                  </p>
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
                    <span className="mono-dim"><MapPin size={11} className="acc" /> BASED</span>
                    <span>{PROFILE.locationShort}</span>
                  </div>
                  <div className="about-spec-row">
                    <span className="mono-dim"><GraduationCap size={12} className="acc" /> EDUCATION</span>
                    <span>{EDUCATION.degree}</span>
                    <span className="mono-dim">{EDUCATION.school} · {EDUCATION.year}</span>
                  </div>
                  <div className="about-spec-row">
                    <span className="mono-dim"><Award size={12} className="acc" /> CERTIFICATIONS</span>
                    <span>AWS Partner: Agentic AI Essentials</span>
                    <span className="mono-dim">Mastering Generative AI and ChatGPT</span>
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
                <h2 className="ab-head">
                  A skateboard has<br />
                  nothing to do with<br />
                  agentic AI.
                </h2>
                <p className="ab-sub">
                  You played with one for <span ref={pxCounterRef} className="acc">0 px</span> anyway. And<br />
                  looked through my work on the way.
                </p>
              </div>

              <div className="ab-sel-box" aria-hidden="true">
                <span className="ab-sel-tag"><Layers3 size={11} /> SKATEBOARD · 3D LAYER</span>
                <span className="ab-handle ab-handle--tl" />
                <span className="ab-handle ab-handle--tr" />
                <span className="ab-handle ab-handle--bl" />
                <span className="ab-handle ab-handle--br" />
              </div>
            </div>
          </section>

          {/* 09 CONTACT — Cobblestone World Finale */}
          <section ref={contactLayerRef} className="layer layer--contact" style={{ opacity: 0, visibility: 'hidden' }}>
            <CobblestoneWorld active={worldActive} />
            <div className="world-scrim" aria-hidden="true" />
            <div className="contact-inner">
              <h2 className="contact-head">
                Let’s build<br />something real.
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
            </div>
          </section>

          {/* 10 FOOTER */}
          <section ref={footerLayerRef} className="layer layer--footer" style={{ opacity: 0, visibility: 'hidden' }}>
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
                  {['work', 'impact', 'stack', 'about', 'faq', 'contact'].map((id) => (
                    <button key={id} type="button" className="footer-link" onClick={() => jumpTo(id)}>
                      {id.toUpperCase()}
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
                    <a href={`tel:${PROFILE.phone}`} className="footer-pill">
                      <Phone size={13} /><span>{PROFILE.phone}</span>
                    </a>
                    <a href={PROFILE.resume} target="_blank" rel="noreferrer" className="footer-pill footer-pill--acc">
                      <FileText size={13} /><span>RÉSUMÉ PDF</span><ArrowUpRight size={11} />
                    </a>
                  </Glass>
                </div>
              </div>
            </div>

            <div className="footer-bottom">
              <span className="mono-dim">© 2026 {PROFILE.name.toUpperCase()}</span>
              <span className="mono-dim"><MapPin size={11} className="acc" /> {PROFILE.locationShort}</span>
              <Glass as="span" tone="dark" material="frosted" look={{ blur: 1.0, opacity: 0.55, rim: 1.35 }} className="footer-avail">
                <i className="footer-sq" /> AVAILABLE FOR NEW ROLES
              </Glass>
            </div>
          </section>

          {/* MASTER 3D SKATEBOARD */}
          <SkateboardStage
            timelineRef={timelineRef}
            ready={rideReady}
            onTrick={handleTrick}
            onGrabState={setBoardGrabbed}
          />

          {/* Floating Liquid Glass trick readout */}
          {trickToast && (
            <Glass
              key={trickToast.id}
              as="div"
              tone="dark"
              material="frosted"
              look={{ blur: 1.2, opacity: 0.85, rim: 1.4 }}
              className="trick-toast"
              aria-live="polite"
            >
              <Sparkles size={12} />
              <DecryptedText
                text={trickToast.name.toUpperCase()}
                animateOn="view"
                speed={28}
                maxIterations={5}
              />
            </Glass>
          )}

          {/* Fixed Bottom Liquid Glass HUD */}
          <div ref={footHudRef} className={`fbot-wrap ${lightMode ? 'fbot--ink' : ''}`} aria-hidden="true">
            <Glass
              as="div"
              tone={hudTone}
              material="clear"
              look={{ blur: 1.15, opacity: lightMode ? 0.62 : 0.48, rim: 1.2, lensing: 1.25 }}
              className="fbot"
            >
              <span><MapPin size={11} /> {PROFILE.locationShort}</span>
              <span>SCROLL TO CRUISE · DRAG WORK</span>
              <span>CLICK, FLICK, OR DRAG BOARD</span>
              <span className="fbot__avail"><i className="footer-sq" /> AVAILABLE</span>
            </Glass>
          </div>
        </main>

        <ContactDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
        <ProjectModal item={selectedWork} onClose={() => setSelectedWork(null)} />
      </div>
    </ClickSpark>
  );
}
