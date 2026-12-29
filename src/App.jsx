import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import SpotlightCard from './components/reactbits/SpotlightCard';
import { animateArrow, resetArrow, scrambleText } from './utils/scramble';

/* Generate crisp inline SVG data-URI preview cards for React Bits ImageTrail */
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
  { num: '01', label: 'Work',     target: 'work',     accent: 'dark',  tag: '6 PROJECTS' },
  { num: '02', label: 'Impact',   target: 'punch',    accent: 'quote', tag: '~40% FASTER' },
  { num: '03', label: 'Wall',     target: 'impact',   accent: 'wall',  tag: '5 STORIES' },
  { num: '04', label: 'Stack',    target: 'stack',    accent: 'paper', tag: 'AGENTIC AI' },
  { num: '05', label: 'About',    target: 'about',    accent: 'dark',  tag: 'IIIT UNA' },
  { num: '06', label: 'FAQ',      target: 'faq',      accent: 'faq',   tag: '06 ITEMS' },
  { num: '07', label: 'Contact',  target: 'contact',  accent: 'world', tag: 'FINALE' },
  { num: '+',  label: 'Let’s talk', target: 'drawer', accent: 'plus',  tag: '' },
];

export default function App() {
  const [introDone, setIntroDone] = useState(false);
  const [rideReady, setRideReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedWork, setSelectedWork] = useState(null);
  const [activeId, setActiveId] = useState('hero');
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

  // Layer refs for zero-React-overhead 60fps rAF scroll updates
  const heroLayerRef = useRef(null);
  const footHudRef = useRef(null);
  const workLayerRef = useRef(null);
  const workTitleRef = useRef(null);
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

  const trailImages = useMemo(() => makeTrailImages(), []);

  // Recompute timeline on resize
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

  const copyFooterEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 1800);
    } catch {
      setDrawerOpen(true);
    }
  };

  // Master 60fps scroll choreography loop
  useEffect(() => {
    let raf = 0;
    let lastActive = 'hero';
    let lastLight = false;
    let lastFooter = false;
    let lastWorld = false;

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const tl = timelineRef.current;
      const m = tl.map;
      const sy = window.scrollY;
      const h = window.innerHeight;
      const w = window.innerWidth;

      // Update React state only when discrete zone flips
      const curActive = getActiveSectionId(sy, tl);
      if (curActive !== lastActive) {
        lastActive = curActive;
        setActiveId(curActive);
      }

      // 01 HERO — wordmark & eyebrow fade upward as scroll enters Work
      const pHeroOut = smoothstep(m.hero.start + 120, m.hero.end - 40, sy);
      if (heroLayerRef.current) {
        heroLayerRef.current.style.opacity = String(1 - pHeroOut);
        heroLayerRef.current.style.transform = `translate3d(0, ${-pHeroOut * 84}px, 0)`;
        heroLayerRef.current.style.pointerEvents = pHeroOut > 0.85 ? 'none' : 'auto';
      }

      // 02 WORK — horizontal 3D perspective poster stage + giant background title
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
      const posterSpacing = Math.min(980, Math.max(w * 0.72, 460));

      posterRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rel = idx - continuousIdx;
        const absRel = Math.abs(rel);
        const tx = rel * posterSpacing;
        const tz = -absRel * 180;
        const ry = clamp(-rel * 16, -24, 24);
        const sc = clamp(1 - absRel * 0.14, 0.76, 1);
        const op = clamp(1 - Math.max(0, absRel - 0.55) * 1.1, 0, 1);
        el.style.transform = `translate3d(${tx.toFixed(1)}px, 0, ${tz.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        el.style.opacity = op.toFixed(3);
        el.style.zIndex = String(10 - Math.round(absRel * 4));
      });

      if (workTitleRef.current) {
        const slideX = -(continuousIdx - nearestIdx) * w * 0.42;
        workTitleRef.current.textContent = WORK[nearestIdx]?.title || '';
        workTitleRef.current.style.transform = `translate3d(${slideX.toFixed(1)}px, -50%, 0)`;
      }
      if (workMetaRef.current) {
        const active = WORK[nearestIdx];
        if (active) {
          workMetaRef.current.innerHTML = `<span class="acc">(${active.num})</span> ${active.category} — ${active.year}`;
        }
      }

      // 03 PUNCH — "~40% faster workflows."
      const pIn = smoothstep(m.punch.start - 240, m.punch.start + 180, sy);
      const pOut = smoothstep(m.punch.end - 220, m.punch.end + 180, sy);
      const pVis = pIn * (1 - pOut);
      if (punchLayerRef.current) {
        punchLayerRef.current.style.opacity = String(pVis);
        punchLayerRef.current.style.visibility = pVis > 0.004 ? 'visible' : 'hidden';
        const lift = (1 - pIn) * 42 - pOut * 42;
        punchLayerRef.current.style.transform = `translate3d(0, ${lift.toFixed(1)}px, 0) scale(${(0.95 + pIn * 0.05).toFixed(3)})`;
      }

      // 04 IMPACT WALL — pinned left avatar card + scrolling 5 engagements + bottom 3 steps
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
        const travel = Math.max(0, impactListRef.current.scrollHeight - h * 0.56);
        const iy = -travel * clamp(iProg * 1.12 - 0.05, 0, 1);
        impactListRef.current.style.transform = `translate3d(0, ${iy.toFixed(1)}px, 0)`;
      }
      if (impactStepsRef.current) {
        const sIn = smoothstep(0.55, 0.85, iProg);
        impactStepsRef.current.style.opacity = String(sIn);
        impactStepsRef.current.style.transform = `translate3d(0, ${(1 - sIn) * 28}px, 0)`;
      }

      // 05 STACK — diagonal paper (#edece7) wipe sweeping up bottom-left to top-right!
      const stIn = smoothstep(m.stack.start - 360, m.stack.start + 320, sy);
      const stOut = smoothstep(m.stack.end - 220, m.stack.end + 260, sy);
      const wipeTop = lerp(118, 0, stIn);
      const slant = w < 810 ? 9 : 14;
      const yL = wipeTop - slant * (1 - stIn) + (stIn > 0.99 ? 0 : 0);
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
          // Tilted diagonal cut sweeping upward like konrad.design 05_p48_y9994.png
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

      // 06 ABOUT — dark textured ledge + Hi, I'm Aman.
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
        aboutPhotoRef.current.style.transform = `translate3d(0, ${(aProg - 0.5) * -42}px, 0) scale(${1.04 + aProg * 0.06})`;
      }

      // 07 FAQ — scrolling Q&A sheet with skateboard cruising straight across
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

      // 08 ARTBOARD INSPECTOR — 8 frames strip + SKATEBOARD · 3D LAYER box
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

      // 09 CONTACT — Golden-hour cobblestone world finale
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

      // 10 FOOTER — Minimal bar + giant email + leaning upright board on right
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

      // Bottom HUD bar hides cleanly before the footer enters
      if (footHudRef.current) {
        const hudFade = 1 - smoothstep(m.footer.start - 500, m.footer.start - 120, sy);
        footHudRef.current.style.opacity = String(rideReady ? hudFade : 0);
      }
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [rideReady]);

  const initialHeight = timelineRef.current.totalScroll;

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
        {/* Preloader wordmark fill-and-grow */}
        {!introDone && (
          <IntroLoader onStartRide={handleStartRide} onComplete={handleIntroComplete} />
        )}

        {/* Fixed 4-column top bar */}
        <TopBar
          lightMode={lightMode}
          isFooter={isFooter}
          visible={rideReady}
          activeId={activeId}
          onJump={jumpTo}
          onOpenDrawer={() => setDrawerOpen(true)}
        />

        {/* Scroll spacer driving the fixed cinematic stage */}
        <div
          ref={spacerRef}
          className="scroll-spacer"
          style={{ height: `${initialHeight}px` }}
          aria-hidden="true"
        />

        {/* Fixed Viewport Stage */}
        <main className="stage" id="top">
          {/* Base dark radial stage glow */}
          <div className="stage-bg" aria-hidden="true" />

          {/* Procedural film grain from React Bits <Noise /> */}
          <div className="grain-layer" aria-hidden="true">
            <Noise
              opacity={0.075}
              size={1}
              fps={18}
              blendMode="overlay"
              contrast={0.78}
              colored={false}
            />
          </div>

          {/* 01 HERO */}
          <section ref={heroLayerRef} className={`layer layer--hero ${rideReady ? 'is-ready' : ''}`}>
            <div className="hero-top-row">
              <span className="mono-dim">(01) AI + ENGINEERING</span>
              <p className="hero-sub">
                I build GenAI and agentic AI workflows for enterprise banking.<br />
                Scroll down and the board rides through my work :)
              </p>
            </div>
            <h1 className="hero-wordmark" aria-label={PROFILE.wordmark}>
              {PROFILE.wordmark}
            </h1>
          </section>

          {/* 02 WORK — Horizontal 3D perspective poster stage */}
          <section ref={workLayerRef} className="layer layer--work" style={{ opacity: 0, visibility: 'hidden' }}>
            <div className="work-bg-word" aria-hidden="true">
              <span ref={workTitleRef}>{WORK[0].title}</span>
            </div>
            <div ref={workMetaRef} className="work-meta mono-dim">
              <span className="acc">(01)</span> {WORK[0].category} — {WORK[0].year}
            </div>
            <div className="work-track">
              {WORK.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  ref={(el) => { posterRefs.current[idx] = el; }}
                  className="work-poster"
                  onClick={() => setSelectedWork(item)}
                  aria-label={`Open ${item.title} case study`}
                >
                  <div className="work-poster__face">
                    <PosterArt item={item} />
                  </div>
                  <div className="work-poster__reflect" aria-hidden="true">
                    <PosterArt item={item} />
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* 03 PUNCH QUOTE */}
          <section ref={punchLayerRef} className="layer layer--punch" style={{ opacity: 0, visibility: 'hidden' }}>
            <div className="punch-wrap">
              <h2 className="punch-quote">
                <span className="acc">“</span>40% faster workflows.<span className="acc">”</span>
              </h2>
              <div className="punch-by mono-dim">
                <span className="punch-rule" /> DEUTSCHE BANK · HCLTECH AIFORCE
              </div>
            </div>
          </section>

          {/* 04 IMPACT WALL */}
          <section ref={impactLayerRef} className="layer layer--impact" style={{ opacity: 0, visibility: 'hidden' }}>
            <div className="impact-grid">
              <SpotlightCard
                className="impact-feature"
                spotlightColor="rgba(255, 186, 25, 0.16)"
                borderGlow={0.4}
                intensity={0.18}
              >
                <img
                  src={AVATAR}
                  onError={(e) => { e.currentTarget.src = AVATAR_FALLBACK; }}
                  alt={PROFILE.name}
                  className="impact-feature__img"
                />
                <div className="impact-feature__shade" />
                <div className="impact-feature__meta">
                  <span className="mono-acc">HCLTECH · 2022–PRESENT</span>
                  <strong>{PROFILE.name}</strong>
                  <span className="mono-dim">{PROFILE.title.toUpperCase()}</span>
                </div>
              </SpotlightCard>

              <div className="impact-col-right">
                <div ref={impactListRef} className="impact-list">
                  {ENGAGEMENTS.map((e) => (
                    <article key={e.num} className="impact-item">
                      <div className="impact-num mono-acc">{e.num}</div>
                      <blockquote className="impact-quote">
                        <span className="acc">“</span>{e.quote}
                      </blockquote>
                      <div className="impact-who">
                        <strong>{e.who}</strong>
                        <span className="mono-dim"> · {e.role}</span>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>

            <div ref={impactStepsRef} className="impact-steps">
              {STEPS.map((st) => (
                <div key={st.num} className="impact-step">
                  <div className="mono-acc">{st.num}</div>
                  <div className="impact-step__title">{st.title}</div>
                  <p className="impact-step__text">{st.text}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 05 STACK — Warm paper (#edece7) diagonal wipe + React Bits ImageTrail */}
          <section ref={stackLayerRef} className="layer layer--stack" style={{ visibility: 'hidden' }}>
            <div className="stack-trail" aria-hidden="true">
              <ImageTrail
                items={trailImages}
                size={215}
                aspectRatio={1.6}
                radius={2}
                threshold={64}
                lifetime={0.55}
                appearScale={0.94}
                exitScale={0.86}
                rotation={3}
                stack={5}
              />
            </div>
            <div className="stack-inner">
              <div className="stack-eyebrow mono-ink">(04) CAPABILITIES</div>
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
              <div className="stack-lead-row">
                <div className="stack-price">5+ Years Exp.</div>
                <p className="stack-copy">
                  Direct client-facing delivery from problem discovery and Python connectors through RAG evaluation and human-in-the-loop iteration. Move your cursor to preview builds.
                </p>
                <Magnet padding={28} magnetStrength={4}>
                  <button type="button" className="btn-ink-outline" onClick={() => setDrawerOpen(true)}>
                    START A CONVERSATION →
                  </button>
                </Magnet>
              </div>
              <div className="stack-table">
                {SKILLS.map((g) => (
                  <div key={g.num} className="stack-row">
                    <span className="stack-row__num">{g.num}</span>
                    <span className="stack-row__label">{g.label}</span>
                    <span className="stack-row__items">{g.items.join(' · ')}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 06 ABOUT — Dark editorial ledge surface + Hi, I'm Aman. */}
          <section ref={aboutLayerRef} className="layer layer--about" style={{ opacity: 0, visibility: 'hidden' }}>
            <div ref={aboutPhotoRef} className="about-backdrop" aria-hidden="true">
              <div className="about-ledge" />
              <div className="about-glow" />
            </div>
            <div className="about-inner">
              <div className="about-top mono-dim">
                <span>(05) ABOUT</span>
                <span>FIG. 05 · MEERUT → NOIDA, IN</span>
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
                <p className="about-bio">
                  Forward Deployed Engineer with 5 years of software engineering experience, including 2+ years working directly with client stakeholders across 6–7 teams at Deutsche Bank delivering GenAI and agentic AI workflows inside HCLTech AIForce.
                </p>
                <p className="about-bio">
                  Before GenAI, I built C# Windows software for Keysight’s LTE &amp; 5G NR simulator, researched patents at TT Consultants, and programmed solar microcontrollers at Signify Innovations. Outside work: {FUN.map((f) => f.title.toLowerCase()).join(' and ')}.
                </p>
                <div className="about-specs">
                  <div className="about-spec-row">
                    <span className="mono-dim">BASED</span>
                    <span>{PROFILE.locationShort}</span>
                  </div>
                  <div className="about-spec-row">
                    <span className="mono-dim">EDUCATION</span>
                    <span>{EDUCATION.degree}</span>
                    <span className="mono-dim">{EDUCATION.school} · {EDUCATION.year}</span>
                  </div>
                  <div className="about-spec-row">
                    <span className="mono-dim">LINKS &amp; CERTS</span>
                    <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="about-link">LinkedIn · mrzero0 ↗</a>
                    <a href={PROFILE.github} target="_blank" rel="noreferrer" className="about-link">GitHub · mr-zero0 ↗</a>
                    <a href={PROFILE.hackerearth} target="_blank" rel="noreferrer" className="about-link">HackerEarth · mr.zero ↗</a>
                    <a href={PROFILE.resume} target="_blank" rel="noreferrer" className="about-link">Résumé PDF ↗</a>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 07 FAQ — skateboard rides straight across Q&A */}
          <section ref={faqLayerRef} className="layer layer--faq" style={{ opacity: 0, visibility: 'hidden' }}>
            <div ref={faqInnerRef} className="faq-inner">
              <div className="mono-dim">(06) QUESTIONS</div>
              <h2 className="faq-head">Before we connect.</h2>
              <div className="faq-list">
                {FAQ.map((item) => (
                  <article key={item.num} className="faq-item">
                    <span className="mono-dim">{item.num}</span>
                    <h3 className="faq-q">{item.q}</h3>
                    <p className="faq-a">{item.a}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* 08 META ARTBOARD INSPECTOR — 8 frames + SKATEBOARD · 3D LAYER box */}
          <section ref={artboardLayerRef} className="layer layer--artboard" style={{ opacity: 0, visibility: 'hidden' }}>
            <div className="ab-strip" role="navigation" aria-label="Page artboards">
              {ARTBOARD_FRAMES.map((fr) => (
                <button
                  key={fr.num}
                  type="button"
                  className={`ab-thumb ab-thumb--${fr.accent}`}
                  onClick={() => jumpTo(fr.target)}
                >
                  <div className="ab-thumb__frame">
                    <span className="ab-thumb__tag">{fr.tag || '+'}</span>
                  </div>
                  <div className="ab-thumb__meta">
                    <span>{fr.num} {fr.label}</span>
                    <span>{fr.num === '+' ? '' : '1440 × 900'}</span>
                  </div>
                </button>
              ))}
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
                <span className="ab-sel-tag">SKATEBOARD · 3D LAYER</span>
                <span className="ab-handle ab-handle--tl" />
                <span className="ab-handle ab-handle--tr" />
                <span className="ab-handle ab-handle--bl" />
                <span className="ab-handle ab-handle--br" />
              </div>
            </div>
          </section>

          {/* 09 CONTACT — Procedural Golden-Hour Cobblestone World */}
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
                  START A CONVERSATION →
                </button>
              </Magnet>
            </div>
          </section>

          {/* 10 FOOTER — Minimal bar + giant email + leaning upright board */}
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
                <span ref={footerMailTxtRef}>{emailCopied ? 'copied to clipboard ✓' : PROFILE.email}</span>
                <span ref={footerMailArrowRef} className="sk-arrow footer-email__arr">↗</span>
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
                  <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="footer-link">
                    LINKEDIN · MRZERO0 ↗
                  </a>
                  <a href={PROFILE.github} target="_blank" rel="noreferrer" className="footer-link">
                    GITHUB · MR-ZERO0 ↗
                  </a>
                  <a href={PROFILE.hackerearth} target="_blank" rel="noreferrer" className="footer-link">
                    HACKEREARTH ↗
                  </a>
                  <a href={PROFILE.resume} target="_blank" rel="noreferrer" className="footer-link">
                    RÉSUMÉ PDF ↗
                  </a>
                </div>
              </div>
            </div>

            <div className="footer-bottom">
              <span className="mono-dim">© 2026 {PROFILE.name.toUpperCase()}</span>
              <span className="mono-dim">{PROFILE.locationShort}</span>
              <span className="footer-avail">
                <i className="footer-sq" /> AVAILABLE FOR NEW ROLES
              </span>
            </div>
          </section>

          {/* MASTER 3D SKATEBOARD CANVAS (rides across every single layer above!) */}
          <SkateboardStage
            timelineRef={timelineRef}
            ready={rideReady}
            onTrick={handleTrick}
            onGrabState={setBoardGrabbed}
          />

          {/* Floating trick readout */}
          {trickToast && (
            <div key={trickToast.id} className="trick-toast" aria-live="polite">
              <DecryptedText
                text={trickToast.name.toUpperCase()}
                animateOn="view"
                speed={28}
                maxIterations={5}
              />
            </div>
          )}

          {/* Fixed Bottom Metadata Bar (matches 00_hero.png 4-column mono HUD) */}
          <div ref={footHudRef} className={`fbot ${lightMode ? 'fbot--ink' : ''}`} aria-hidden="true">
            <span>{PROFILE.locationShort}</span>
            <span>SCROLL SLOW TO CRUISE, FAST TO RIDE</span>
            <span>GRAB THE BOARD: CLICK, FLICK, DRAG</span>
            <span className="fbot__avail">AVAILABLE FOR NEW ROLES</span>
          </div>
        </main>

        <ContactDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
        <ProjectModal item={selectedWork} onClose={() => setSelectedWork(null)} />
      </div>
    </ClickSpark>
  );
}
