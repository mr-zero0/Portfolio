import React from 'react';

/* Bespoke crisp SVG editorial posters for each WORK item.
   Zero external/copied photography — 100% original graphic systems. */
export default function PosterArt({ item, compact = false }) {
  const [c0, c1, c2] = item.palette;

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
    <div className={`poster-art ${compact ? 'poster-art--compact' : ''}`}>
      {renderGraphic()}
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
