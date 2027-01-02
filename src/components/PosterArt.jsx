import React, { useEffect, useState } from 'react';

/* Real WebP live-app screenshots when available, with bespoke SVG editorial posters
   as both fallback (on error) and primary art for enterprise/systems case studies. */
export default function PosterArt({ item, compact = false }) {
  const [c0, c1, c2] = item.palette;
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [item.id]);

  const showImg = Boolean(item.previewImg && !imgFailed);

  const renderGraphic = () => {
    switch (item.diagram) {
      case 'agents':
        return (
          <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className="poster-svg" aria-hidden="true">
            <defs>
              <linearGradient id={`g-${item.id}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={c0} />
                <stop offset="55%" stopColor="#0f1522" />
                <stop offset="100%" stopColor={c1} stopOpacity="0.82" />
              </linearGradient>
              <pattern id={`grid-${item.id}`} width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(237,236,231,0.06)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="800" height="500" fill={`url(#g-${item.id})`} />
            <rect width="800" height="500" fill={`url(#grid-${item.id})`} />
            {/* Orchestration node graph */}
            <g stroke="#ffba19" strokeOpacity="0.55" strokeWidth="1.5" fill="none">
              <path d="M 150 260 C 230 260, 240 150, 340 150" />
              <path d="M 150 260 L 340 260" />
              <path d="M 150 260 C 230 260, 240 370, 340 370" />
              <path d="M 460 150 C 550 150, 560 260, 650 260" />
              <path d="M 460 260 L 650 260" />
              <path d="M 460 370 C 550 370, 560 260, 650 260" />
            </g>
            {[
              { x: 90, y: 230, w: 120, h: 60, t: 'AIFORCE', s: 'ROUTER', hi: true },
              { x: 340, y: 122, w: 120, h: 56, t: 'JIRA', s: 'CONNECTOR' },
              { x: 340, y: 232, w: 120, h: 56, t: 'CONFLUENCE', s: 'RAG INDEX' },
              { x: 340, y: 342, w: 120, h: 56, t: 'GIT / BB', s: 'PR + IMPACT' },
              { x: 610, y: 230, w: 120, h: 60, t: 'HITL', s: '~70% ACC.', hi: true },
            ].map((n) => (
              <g key={n.t}>
                <rect
                  x={n.x}
                  y={n.y}
                  width={n.w}
                  height={n.h}
                  rx="2"
                  fill={n.hi ? '#ffba19' : 'rgba(12,12,11,0.78)'}
                  stroke={n.hi ? '#ffba19' : 'rgba(237,236,231,0.28)'}
                />
                <text
                  x={n.x + n.w / 2}
                  y={n.y + 27}
                  textAnchor="middle"
                  fill={n.hi ? '#0c0c0b' : '#edece7'}
                  fontFamily="DM Mono, monospace"
                  fontSize="12"
                  fontWeight="500"
                  letterSpacing="0.06em"
                >
                  {n.t}
                </text>
                <text
                  x={n.x + n.w / 2}
                  y={n.y + 45}
                  textAnchor="middle"
                  fill={n.hi ? 'rgba(12,12,11,0.72)' : '#92918b'}
                  fontFamily="DM Mono, monospace"
                  fontSize="9.5"
                  letterSpacing="0.08em"
                >
                  {n.s}
                </text>
              </g>
            ))}
            <circle cx="245" cy="260" r="4" fill="#ffba19" />
            <circle cx="555" cy="260" r="4" fill="#ffba19" />
          </svg>
        );
      case 'chess':
        return (
          <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className="poster-svg" aria-hidden="true">
            <defs>
              <linearGradient id={`g-${item.id}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={c0} />
                <stop offset="100%" stopColor={c1} />
              </linearGradient>
            </defs>
            <rect width="800" height="500" fill={`url(#g-${item.id})`} />
            {/* Minimalist chess board perspective + physics vectors */}
            <g transform="translate(210, 60) rotate(6 190 190)">
              {Array.from({ length: 64 }).map((_, i) => {
                const r = Math.floor(i / 8);
                const c = i % 8;
                return (
                  <rect
                    key={i}
                    x={c * 46}
                    y={r * 46}
                    width="46"
                    height="46"
                    fill={(r + c) % 2 === 0 ? 'rgba(237,236,231,0.12)' : 'rgba(12,12,11,0.38)'}
                  />
                );
              })}
              <rect width="368" height="368" fill="none" stroke="rgba(237,236,231,0.28)" strokeWidth="1.5" />
              {/* Collision vector lines */}
              <path d="M 70 295 L 200 175 L 325 245" stroke="#ffba19" strokeWidth="2.5" strokeDasharray="6 6" fill="none" />
              <circle cx="70" cy="295" r="18" fill="#edece7" />
              <circle cx="200" cy="175" r="22" fill="none" stroke="#ffba19" strokeWidth="2" />
              <circle cx="200" cy="175" r="12" fill="#ffba19" />
              <circle cx="325" cy="245" r="15" fill="rgba(96,165,250,0.85)" />
            </g>
            <text x="64" y="425" fill="#edece7" fontFamily="Clash Grotesk, sans-serif" fontSize="148" fontWeight="500" opacity="0.18">
              ♞
            </text>
          </svg>
        );
      case 'pipeline':
        return (
          <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className="poster-svg" aria-hidden="true">
            <defs>
              <linearGradient id={`g-${item.id}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#171412" />
                <stop offset="65%" stopColor="#2c1d13" />
                <stop offset="100%" stopColor={c1} stopOpacity="0.65" />
              </linearGradient>
            </defs>
            <rect width="800" height="500" fill={`url(#g-${item.id})`} />
            {/* Split migration diagram: C# MVC -> Reverse Eng -> Java + React */}
            <rect x="64" y="130" width="210" height="240" fill="rgba(12,12,11,0.65)" stroke="rgba(237,236,231,0.18)" />
            <text x="88" y="168" fill="#92918b" fontFamily="DM Mono, monospace" fontSize="11">LEGACY SOURCE</text>
            <text x="88" y="218" fill="#edece7" fontFamily="Clash Grotesk, sans-serif" fontSize="34" fontWeight="500">C# MVC</text>
            {[0, 1, 2, 3, 4].map((i) => (
              <rect key={i} x="88" y={248 + i * 20} width={140 - i * 16} height="6" fill="rgba(237,236,231,0.18)" />
            ))}
            <path d="M 284 250 L 354 250" stroke="#ffba19" strokeWidth="2.5" />
            <polygon points="354,242 372,250 354,258" fill="#ffba19" />
            <rect x="380" y="170" width="120" height="160" fill="#ffba19" />
            <text x="440" y="242" textAnchor="middle" fill="#0c0c0b" fontFamily="DM Mono, monospace" fontSize="12" fontWeight="500">AI</text>
            <text x="440" y="262" textAnchor="middle" fill="#0c0c0b" fontFamily="DM Mono, monospace" fontSize="10">REVERSE</text>
            <text x="440" y="278" textAnchor="middle" fill="#0c0c0b" fontFamily="DM Mono, monospace" fontSize="10">ENGINEER</text>
            <path d="M 510 250 L 560 250" stroke="#ffba19" strokeWidth="2.5" />
            <rect x="568" y="110" width="170" height="122" fill="rgba(12,12,11,0.72)" stroke="#ffba19" strokeOpacity="0.6" />
            <text x="590" y="148" fill="#ffba19" fontFamily="DM Mono, monospace" fontSize="11">BACKEND</text>
            <text x="590" y="192" fill="#edece7" fontFamily="Clash Grotesk, sans-serif" fontSize="34" fontWeight="500">Java</text>
            <rect x="568" y="268" width="170" height="122" fill="rgba(12,12,11,0.72)" stroke="rgba(237,236,231,0.28)" />
            <text x="590" y="306" fill="#92918b" fontFamily="DM Mono, monospace" fontSize="11">FRONTEND</text>
            <text x="590" y="350" fill="#edece7" fontFamily="Clash Grotesk, sans-serif" fontSize="34" fontWeight="500">React</text>
          </svg>
        );
      case 'cosmos':
        return (
          <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className="poster-svg" aria-hidden="true">
            <defs>
              <linearGradient id={`g-${item.id}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#04060f" />
                <stop offset="55%" stopColor="#0b1933" />
                <stop offset="100%" stopColor={c1} />
              </linearGradient>
              <radialGradient id={`sun-${item.id}`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffefba" />
                <stop offset="40%" stopColor="#38bdf8" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="800" height="500" fill={`url(#g-${item.id})`} />
            {/* Starfield */}
            {[[88,92,1.6],[154,188,1.1],[220,76,1.3],[310,142,0.9],[470,68,1.7],[590,118,1.2],[712,92,1.5],[680,260,1.1],[120,330,1.2],[275,380,1],[622,388,1.4]].map(([x,y,r],i) => (
              <circle key={i} cx={x} cy={y} r={r} fill="#edece7" opacity={0.45 + (i % 3) * 0.2} />
            ))}
            {/* Orbital ellipses */}
            <ellipse cx="420" cy="260" rx="280" ry="120" transform="rotate(-12 420 260)" fill="none" stroke="rgba(56,189,248,0.28)" strokeWidth="1.2" strokeDasharray="4 6" />
            <ellipse cx="420" cy="260" rx="170" ry="70" transform="rotate(-12 420 260)" fill="none" stroke="rgba(255,186,25,0.34)" strokeWidth="1.2" />
            {/* Distant Pale Blue Dot + telescope reticle */}
            <circle cx="576" cy="212" r="56" fill={`url(#sun-${item.id})`} />
            <circle cx="576" cy="212" r="10" fill="#60a5fa" />
            <circle cx="576" cy="212" r="28" fill="none" stroke="#ffba19" strokeWidth="1.4" strokeDasharray="6 6" />
            <line x1="576" y1="170" x2="576" y2="184" stroke="#ffba19" strokeWidth="1.4" />
            <line x1="576" y1="240" x2="576" y2="254" stroke="#ffba19" strokeWidth="1.4" />
            {/* Foreground rust planet horizon (Mars vantage) */}
            <circle cx="195" cy="480" r="225" fill="#7c2d12" opacity="0.88" />
            <circle cx="195" cy="480" r="225" fill="none" stroke="#fb923c" strokeOpacity="0.45" strokeWidth="2" />
            {/* Light-time ray */}
            <line x1="255" y1="292" x2="548" y2="218" stroke="#ffba19" strokeWidth="1.4" strokeDasharray="5 5" opacity="0.7" />
            <text x="392" y="242" fill="#ffba19" fontFamily="DM Mono, monospace" fontSize="10" letterSpacing="0.08em">LIGHT-TIME · NASA DATA</text>
          </svg>
        );
      case 'lens':
        return (
          <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className="poster-svg" aria-hidden="true">
            <defs>
              <linearGradient id={`g-${item.id}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#120b1c" />
                <stop offset="55%" stopColor="#2c1654" />
                <stop offset="100%" stopColor="#1b140d" />
              </linearGradient>
              <linearGradient id={`ray-${item.id}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#ffba19" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#ffba19" stopOpacity="0" />
              </linearGradient>
            </defs>
            <rect width="800" height="500" fill={`url(#g-${item.id})`} />
            {/* Shadow-theatre optical lens & refracted tradition rays */}
            <polygon points="390,250 790,110 790,168" fill={`url(#ray-${item.id})`} opacity="0.55" />
            <polygon points="390,250 790,218 790,282" fill={`url(#ray-${item.id})`} opacity="0.72" />
            <polygon points="390,250 790,332 790,390" fill={`url(#ray-${item.id})`} opacity="0.45" />
            <line x1="0" y1="250" x2="340" y2="250" stroke="#edece7" strokeOpacity="0.72" strokeWidth="3" />
            {/* Optical prism lens */}
            <polygon points="340,140 448,250 340,360" fill="rgba(237,236,231,0.08)" stroke="#ffba19" strokeWidth="2.2" />
            <circle cx="378" cy="250" r="18" fill="none" stroke="#ffba19" strokeWidth="1.6" />
            <g fontFamily="DM Mono, monospace" fontSize="10" fill="#edece7" opacity="0.82" letterSpacing="0.08em">
              <text x="530" y="138">GREEK · INDIAN</text>
              <text x="530" y="254" fill="#ffba19">WEBGL2 SHADOW STAGE</text>
              <text x="530" y="346">CHINESE · MODERN</text>
            </g>
            <text x="72" y="232" fill="#92918b" fontFamily="DM Mono, monospace" fontSize="10">TARKA + LENS</text>
          </svg>
        );
      case 'cricket':
        return (
          <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className="poster-svg" aria-hidden="true">
            <defs>
              <linearGradient id={`g-${item.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#040d0a" />
                <stop offset="52%" stopColor="#0c291b" />
                <stop offset="100%" stopColor="#14532d" />
              </linearGradient>
              <radialGradient id={`flood-${item.id}`} cx="50%" cy="22%" r="55%">
                <stop offset="0%" stopColor="#ffba19" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#ffba19" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="800" height="500" fill={`url(#g-${item.id})`} />
            <rect width="800" height="500" fill={`url(#flood-${item.id})`} />
            {/* Stadium rank target rings */}
            <circle cx="400" cy="255" r="175" fill="none" stroke="rgba(74,222,128,0.22)" strokeWidth="1.4" />
            <circle cx="400" cy="255" r="118" fill="none" stroke="rgba(74,222,128,0.34)" strokeWidth="1.4" strokeDasharray="6 6" />
            <circle cx="400" cy="255" r="56" fill="rgba(255,186,25,0.12)" stroke="#ffba19" strokeWidth="2" />
            {/* Pitch strip */}
            <rect x="378" y="138" width="44" height="234" rx="4" fill="rgba(214,195,152,0.14)" stroke="rgba(237,236,231,0.24)" />
            <text x="400" y="264" textAnchor="middle" fill="#ffba19" fontFamily="Clash Grotesk, sans-serif" fontSize="30" fontWeight="600">#1</text>
            {/* Cricket ball arc */}
            <path d="M 140 330 Q 290 120 400 255" fill="none" stroke="#ffba19" strokeWidth="2.2" strokeDasharray="6 6" />
            <circle cx="140" cy="330" r="11" fill="#dc2626" stroke="#edece7" strokeWidth="1.4" />
            <g fontFamily="DM Mono, monospace" fontSize="10" fill="#86efac" opacity="0.85">
              <text x="90" y="112">EASY · 171 PLAYERS</text>
              <text x="530" y="112">HARD · 425 PLAYERS</text>
              <text x="530" y="388" fill="#ffba19">DAILY MIDNIGHT IST</text>
            </g>
          </svg>
        );
      case 'auction':
        return (
          <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className="poster-svg" aria-hidden="true">
            <defs>
              <linearGradient id={`g-${item.id}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#050814" />
                <stop offset="55%" stopColor="#0e1e38" />
                <stop offset="100%" stopColor="#1b1409" />
              </linearGradient>
              <radialGradient id={`spot-${item.id}`} cx="50%" cy="32%" r="52%">
                <stop offset="0%" stopColor="#ffba19" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#ffba19" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="800" height="500" fill={`url(#g-${item.id})`} />
            <rect width="800" height="500" fill={`url(#spot-${item.id})`} />
            {/* 3D LED Stage Wall */}
            <rect x="150" y="96" width="500" height="196" rx="10" fill="rgba(10,14,26,0.88)" stroke="rgba(255,186,25,0.58)" strokeWidth="2" />
            <line x1="330" y1="126" x2="330" y2="262" stroke="rgba(237,236,231,0.14)" strokeWidth="1" />
            <circle cx="240" cy="186" r="40" fill="rgba(255,186,25,0.14)" stroke="#ffba19" strokeWidth="1.6" />
            <text x="240" y="194" textAnchor="middle" fill="#ffba19" fontFamily="DM Mono, monospace" fontSize="11" letterSpacing="0.08em">LOT 05</text>
            <g fontFamily="DM Mono, monospace" fontSize="10" fill="rgba(237,236,231,0.75)" letterSpacing="0.08em">
              <text x="362" y="148" fill="#ffba19">MARQUEE · 3D LED HALL</text>
              <text x="362" y="176">BAT RATING</text>
              <rect x="466" y="167" width="146" height="8" rx="4" fill="rgba(237,236,231,0.14)" />
              <rect x="466" y="167" width="118" height="8" rx="4" fill="#ffba19" />
              <text x="362" y="204">BOWL RATING</text>
              <rect x="466" y="195" width="146" height="8" rx="4" fill="rgba(237,236,231,0.14)" />
              <rect x="466" y="195" width="96" height="8" rx="4" fill="#38bdf8" />
              <text x="362" y="242" fill="#edece7" fontSize="14" fontWeight="600">10 FRANCHISES · 9 AI RIVALS</text>
            </g>
            {/* Semi-circle bidding desk & raised paddles */}
            <ellipse cx="400" cy="396" rx="300" ry="72" fill="none" stroke="rgba(255,186,25,0.22)" strokeWidth="1.5" strokeDasharray="6 6" />
            {[
              [172, 342, '#1e3a8a', false],
              [256, 366, '#0f766e', false],
              [344, 380, '#ffba19', true],
              [456, 380, '#7c3aed', false],
              [544, 366, '#be123c', false],
              [628, 342, '#0369a1', false],
            ].map(([x, y, col, active], idx) => (
              <g key={idx} transform={`translate(${x}, ${active ? y - 26 : y})`}>
                <line x1="0" y1="0" x2="0" y2={active ? 44 : 26} stroke="rgba(237,236,231,0.45)" strokeWidth="3" strokeLinecap="round" />
                <rect x="-18" y="-34" width="36" height="36" rx="7" fill={col} stroke={active ? '#fff8dc' : 'rgba(237,236,231,0.4)'} strokeWidth={active ? 2 : 1.2} />
                {active && (
                  <text x="0" y="-12" textAnchor="middle" fill="#0c0c0b" fontFamily="DM Mono, monospace" fontSize="9.5" fontWeight="700">BID</text>
                )}
              </g>
            ))}
          </svg>
        );
      case 'pulse':
        return (
          <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className="poster-svg" aria-hidden="true">
            <defs>
              <linearGradient id={`g-${item.id}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={c0} />
                <stop offset="60%" stopColor="#3f0f1d" />
                <stop offset="100%" stopColor={c2} stopOpacity="0.72" />
              </linearGradient>
            </defs>
            <rect width="800" height="500" fill={`url(#g-${item.id})`} />
            {/* ECG waveform */}
            <g stroke="rgba(237,236,231,0.08)" strokeWidth="1">
              {[100, 175, 250, 325, 400].map((y) => <line key={y} x1="0" y1={y} x2="800" y2={y} />)}
              {[160, 320, 480, 640].map((x) => <line key={x} x1={x} y1="0" x2={x} y2="500" />)}
            </g>
            <polyline
              points="0,280 120,280 155,250 180,295 210,120 245,380 280,220 315,280 430,280 465,248 490,296 520,105 555,390 590,210 625,280 800,280"
              fill="none"
              stroke="#ffba19"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <circle cx="520" cy="105" r="10" fill="#ffba19" />
            <circle cx="520" cy="105" r="26" fill="none" stroke="#ffba19" strokeOpacity="0.45" strokeWidth="2" />
            <g fontFamily="DM Mono, monospace" fontSize="11" fill="#edece7">
              <text x="64" y="92" opacity="0.75">HR · 72 BPM</text>
              <text x="200" y="92" opacity="0.75">BP · 120/80</text>
              <text x="348" y="92" fill="#ffba19">SpO2 · ANOMALY WATCH</text>
            </g>
          </svg>
        );
      case 'queen':
        return (
          <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className="poster-svg" aria-hidden="true">
            <defs>
              <linearGradient id={`g-${item.id}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={c0} />
                <stop offset="60%" stopColor={c1} />
                <stop offset="100%" stopColor="#190e26" />
              </linearGradient>
            </defs>
            <rect width="800" height="500" fill={`url(#g-${item.id})`} />
            {/* Row of 8 pawn silhouettes where one reveals a golden crown */}
            <g transform="translate(86, 175)">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                const isQ = i === 5;
                return (
                  <g key={i} transform={`translate(${i * 80}, 0)`}>
                    <rect
                      x="-6"
                      y="0"
                      width="62"
                      height="160"
                      fill={isQ ? 'rgba(255,186,25,0.16)' : 'rgba(237,236,231,0.05)'}
                      stroke={isQ ? '#ffba19' : 'rgba(237,236,231,0.16)'}
                    />
                    <text
                      x="25"
                      y="98"
                      textAnchor="middle"
                      fontSize={isQ ? '44' : '38'}
                      fill={isQ ? '#ffba19' : 'rgba(237,236,231,0.55)'}
                    >
                      {isQ ? '♛' : '♟'}
                    </text>
                    <text
                      x="25"
                      y="142"
                      textAnchor="middle"
                      fontFamily="DM Mono, monospace"
                      fontSize="10"
                      fill={isQ ? '#ffba19' : 'rgba(237,236,231,0.35)'}
                    >
                      {isQ ? 'HIDDEN' : `P0${i + 1}`}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        );
      default:
        return (
          <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className="poster-svg" aria-hidden="true">
            <defs>
              <linearGradient id={`g-${item.id}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={c0} />
                <stop offset="100%" stopColor={c1} />
              </linearGradient>
            </defs>
            <rect width="800" height="500" fill={`url(#g-${item.id})`} />
            {/* Origin - Mid - Edge concentric topology */}
            <g stroke="rgba(45,212,191,0.28)" strokeWidth="1" fill="none">
              <circle cx="400" cy="250" r="210" strokeDasharray="4 8" />
              <circle cx="400" cy="250" r="130" />
              <line x1="400" y1="250" x2="270" y2="250" />
              <line x1="400" y1="250" x2="530" y2="250" />
              <line x1="270" y1="250" x2="195" y2="165" />
              <line x1="270" y1="250" x2="195" y2="335" />
              <line x1="530" y1="250" x2="605" y2="165" />
              <line x1="530" y1="250" x2="605" y2="335" />
            </g>
            <circle cx="400" cy="250" r="34" fill="#ffba19" />
            <text x="400" y="254" textAnchor="middle" fill="#0c0c0b" fontFamily="DM Mono, monospace" fontSize="10" fontWeight="500">ORIGIN</text>
            {[[270, 250, 'MID-A'], [530, 250, 'MID-B']].map(([x, y, lbl]) => (
              <g key={lbl}>
                <circle cx={x} cy={y} r="24" fill="#0c0c0b" stroke="#2dd4bf" strokeWidth="2" />
                <text x={x} y={y + 3} textAnchor="middle" fill="#edece7" fontFamily="DM Mono, monospace" fontSize="9">{lbl}</text>
              </g>
            ))}
            {[[195, 165], [195, 335], [605, 165], [605, 335]].map(([x, y], idx) => (
              <g key={idx}>
                <circle cx={x} cy={y} r="14" fill="#0c0c0b" stroke="rgba(237,236,231,0.5)" strokeWidth="1.5" />
                <text x={x} y={y + 3} textAnchor="middle" fill="#2dd4bf" fontFamily="DM Mono, monospace" fontSize="7.5">E{idx + 1}</text>
              </g>
            ))}
          </svg>
        );
    }
  };

  return (
    <div className={`poster-art ${compact ? 'poster-art--compact' : ''} ${showImg ? 'poster-art--photo' : ''}`}>
      {showImg ? (
        <>
          <img
            src={item.previewImg}
            alt={`${item.title} live preview`}
            className="poster-img"
            loading={compact ? 'eager' : 'lazy'}
            decoding="async"
            draggable={false}
            onError={() => setImgFailed(true)}
          />
          <div className="poster-art__img-scrim" aria-hidden="true" />
        </>
      ) : (
        renderGraphic()
      )}
      {!compact && (
        <div className="poster-art__hud">
          <div className="poster-art__top">
            <span className="poster-art__num">({item.num})</span>
            <span className="poster-art__cat">{item.category} · {item.year}</span>
          </div>
          <div className="poster-art__bottom">
            <div className="poster-art__stat-block">
              <span className="poster-art__stat">{item.stat}</span>
              <span className="poster-art__stat-label">{item.statLabel}</span>
            </div>
            <span className="poster-art__cta">CASE STUDY ↗</span>
          </div>
        </div>
      )}
    </div>
  );
}
