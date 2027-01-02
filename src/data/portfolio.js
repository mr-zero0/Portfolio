/* =====================================================================
   PORTFOLIO DATA — Mohd Aman (100% verbatim from Mohd_Aman_AI_FDE_Resume.pdf)
   Structured to match every résumé section cleanly with company/tech logos.
   ===================================================================== */

export const AVATAR = './assets/avatar.png';
export const AVATAR_CUTOUT = './assets/avatar-cutout.webp';
export const AVATAR_FALLBACK = 'https://avatars.githubusercontent.com/u/31819454?s=400&v=4';
export const RESUME_URL = './assets/Mohd_Aman_AI_FDE_Resume.pdf';

export const PROFILE = {
  name: 'Mohd Aman',
  shortName: 'Aman',
  wordmark: 'Mohd Aman',
  title: 'Forward Deployed Engineer',
  company: 'HCLTech',
  email: 'amanczn@gmail.com',
  phone: '+91-8755428254',
  linkedin: 'https://linkedin.com/in/mrzero0',
  github: 'https://github.com/mr-zero0',
  hackerearth: 'https://www.hackerearth.com/@mr.zero',
  resume: RESUME_URL,
  summary:
    'Forward Deployed Engineer with 5 years of software engineering experience, including 2+ years of direct client-facing work delivering GenAI and agentic AI solutions for enterprise banking workflows. Work directly with client stakeholders across multiple teams to understand business problems, clarify requirements, determine suitable AI approaches, demonstrate solutions, handle feedback, troubleshoot issues with engineering teams, and iteratively refine solutions through human-in-the-loop review. Hands-on experience designing and implementing Python tools and connectors for Jira, Confluence, GitHub, and Bitbucket within HCLTech AIForce, supported by a strong software engineering background in C#, .NET, and telecom systems.',
};

/* Full Professional Experience matching Mohd_Aman_AI_FDE_Resume.pdf verbatim */
export const EXPERIENCE = [
  {
    id: 'hcltech',
    company: 'HCLTech',
    logoId: 'hcl',
    title: 'Platform Engineer I | Forward Deployed Engineer',
    dates: 'Jan 2022 – Present',
    accent: '#4db2ff',
    engagements: [
      {
        id: 'db-compliance',
        client: 'Deutsche Bank',
        logoId: 'db',
        sub: 'Banking – Compliance',
        dates: 'Jul 2024 – Present',
        impact: [
          '~70% generated-output accuracy',
          '~40% operational-efficiency improvement',
          '~20% reduction in SDLC cycle time',
        ],
        tech: ['Python', 'Agentic AI', 'RAG', 'Multi-Agent', 'Jira', 'Confluence', 'GitHub', 'Bitbucket'],
        bullets: [
          'Work directly with client stakeholders on a daily basis across approximately 6–7 cross-functional teams to understand business problems, clarify requirements, identify opportunities for AI adoption, and align solutions with client workflows.',
          'Design and implement approximately 7–8 Python tools/connectors integrating AIForce with Jira, Confluence, GitHub, and Bitbucket to enable interaction with external enterprise systems.',
          'Utilize RAG, agentic and multi-agent workflows, prompt engineering, tool calling, context orchestration, evaluation, and human-in-the-loop review.',
          'Deliver and iterate AI-driven SDLC workflows spanning requirements, prototypes, epics, user stories, test cases, code generation, and change-impact analysis.',
          'Contributed to measurable client outcomes of ~70% generated-output accuracy, ~40% operational-efficiency improvement, and ~20% reduction in SDLC cycle time.',
        ],
      },
      {
        id: 'db-migration',
        client: 'Deutsche Bank',
        logoId: 'db',
        sub: 'AI-assisted Legacy Migration',
        dates: 'Jul 2024 – Jun 2025',
        impact: ['~40% reduction in manual effort'],
        tech: ['C#', 'Java', 'React', 'GenAI'],
        bullets: [
          'Worked on migration of a C# MVC application to Java and React using AI-assisted workflows across reverse engineering and code generation.',
          'Reverse engineered the existing codebase to generate requirements, prototypes, epics, stories, test cases, and migration code with human-in-the-loop validation.',
          'Achieved approximately 40% reduction in manual effort for the evaluated end-to-end requirement workflow.',
        ],
      },
      {
        id: 'keysight',
        client: 'Keysight Technologies',
        logoId: 'keysight',
        sub: 'Telecom – LTE & 5G',
        dates: 'Sep 2022 – Jul 2024',
        impact: ['LTE & 5G NR Protocol Simulator'],
        tech: ['C#', '.NET', 'Python', 'Go'],
        bullets: [
          'Developed a C# Windows application for the Protocol Research and Development Tool (PRT), used to simulate LTE and 5G NR scripts.',
          'Worked across GUI, driver, and interface layers, enhancing reliability through object-oriented design and optimization.',
          'Built internal proof-of-concept projects using Python and Go alongside LTE and 5G NR protocol stack communication.',
        ],
      },
    ],
  },
  {
    id: 'tt-consultants',
    company: 'TT Consultants',
    logoId: 'tt',
    title: 'Patent Research Analyst',
    dates: 'Aug 2020 – Dec 2020',
    accent: '#a78bfa',
    engagements: [
      {
        id: 'tt-ip',
        client: 'TT Consultants',
        logoId: 'tt',
        sub: 'IP & Patentability Research',
        dates: 'Aug 2020 – Dec 2020',
        impact: ['Derwent IP Database'],
        tech: ['Prompt Engineering'],
        bullets: [
          'Contributed to patentability research projects involving technical subject-matter analysis and prior-art search activities.',
          'Developed structured search techniques across intellectual-property databases including Derwent.',
        ],
      },
    ],
  },
  {
    id: 'signify',
    company: 'Signify Innovations',
    logoId: 'signify',
    title: 'Intern',
    dates: 'May 2019 – Jul 2019',
    accent: '#38d9f5',
    engagements: [
      {
        id: 'signify-solar',
        client: 'Signify Innovations',
        logoId: 'signify',
        sub: 'Philips AIO Hybrid Sun Stay · Solar R&D',
        dates: 'May 2019 – Jul 2019',
        impact: ['Embedded Power Control'],
        tech: ['C#'],
        bullets: [
          'Programmed microcontrollers for efficient power regulation as part of the Philips AIO Hybrid Sun Stay solar R&D project.',
          'Tested power supplies, ammeters, voltmeters, and battery simulators for embedded control and power management.',
        ],
      },
    ],
  },
];

/* Curated Flagship Projects (9 total: 2 Enterprise AI case studies + 6 verified live GitHub apps + EdgeCDN).
   Every liveUrl below was verified HTTP 200 directly against the live deployment. */
export const WORK_FILTERS = [
  { id: 'all',        label: 'All' },
  { id: 'live',       label: 'Live Apps' },
  { id: 'enterprise', label: 'Enterprise' },
  { id: 'systems',    label: 'Systems' },
];

export const WORK = [
  {
    id: 'db-aiforce',
    num: '01',
    title: 'Deutsche Bank',
    group: 'enterprise',
    category: 'ENTERPRISE · GENAI',
    year: '2024–NOW',
    tags: 'AGENTIC AI · RAG · AIFORCE CONNECTORS',
    companyLogo: 'db',
    accent: '#ffba19',
    palette: ['#131823', '#1e40af', '#ffba19'],
    glyph: '01',
    stat: '~70%',
    statLabel: 'OUTPUT ACCURACY',
    url: 'HCLTech AIForce · Compliance',
    github: null,
    liveUrl: null,
    problem:
      'Enterprise banking compliance teams spent significant SDLC time manually stitching requirements, stories, test cases, and impact reviews across Jira, Confluence, GitHub, and Bitbucket.',
    howItWorks: [
      'Discover bottlenecks daily with 6–7 cross-functional Deutsche Bank teams and define fit-for-purpose agentic approaches.',
      'Orchestrate RAG + multi-agent tool calling via 7–8 custom Python connectors into Jira, Confluence, GitHub, and Bitbucket.',
      'Ship iteratively through human-in-the-loop review, prompt evaluation, and cycle-time tracking inside HCLTech AIForce.',
    ],
    architecture: 'AIForce Router → Python Tool Connectors → RAG / Multi-Agent Pipeline → HITL Validation',
    summary:
      'Daily client-facing engineering across 6–7 cross-functional banking teams delivering RAG, agentic and multi-agent SDLC workflows integrated with Jira, Confluence, GitHub, and Bitbucket.',
    impact: [
      '~70% generated-output accuracy',
      '~40% operational-efficiency improvement',
      '~20% reduction in SDLC cycle time',
    ],
    tech: ['Python', 'Agentic AI', 'RAG', 'Multi-Agent', 'Jira', 'Confluence', 'GitHub', 'Bitbucket'],
    bullets: [
      'Work directly with client stakeholders on a daily basis across approximately 6–7 cross-functional teams to align AI approaches with banking workflows.',
      'Design and implement 7–8 Python tools/connectors integrating AIForce with Jira, Confluence, GitHub, and Bitbucket.',
      'Deliver AI-driven SDLC workflows spanning requirements, prototypes, epics, user stories, test cases, code generation, and change-impact analysis.',
      'Utilize RAG, tool calling, context orchestration, evaluation, and human-in-the-loop review to sustain ~70% accuracy.',
    ],
    diagram: 'agents',
  },
  {
    id: 'db-migration',
    num: '02',
    title: 'Legacy Shift',
    group: 'enterprise',
    category: 'ENTERPRISE · MIGRATION',
    year: '2024–25',
    tags: 'C# MVC → JAVA & REACT · REVERSE ENG.',
    companyLogo: 'db',
    accent: '#f59e0b',
    palette: ['#1c1411', '#9a3412', '#ffba19'],
    glyph: '02',
    stat: '~40%',
    statLabel: 'LESS MANUAL EFFORT',
    url: 'Deutsche Bank · Migration',
    github: null,
    liveUrl: null,
    problem:
      'Migrating a production C# MVC enterprise banking app to modern Java and React manually requires months of reverse engineering and error-prone spec reconstruction.',
    howItWorks: [
      'Parse and reverse-engineer existing C# MVC controllers, views, and business logic into structured domain specs.',
      'Generate epics, user stories, API prototypes, test cases, and Java/React migration scaffolds using AI-assisted pipelines.',
      'Validate every stage with client engineering teams before promoting migration artifacts into delivery.',
    ],
    architecture: 'Legacy C# MVC → AI Reverse Engineering → Specs & Test Cases → Java Backend + React UI',
    summary:
      'AI-assisted migration of a production C# MVC application into Java and React — combining codebase reverse engineering with human-validated generation.',
    impact: ['~40% reduction in manual effort', 'End-to-end requirement → code pipeline'],
    tech: ['C#', 'Java', 'React', 'GenAI'],
    bullets: [
      'Contributed to both reverse engineering and code-generation workflows migrating C# MVC to Java and React.',
      'Produced requirements, prototypes, epics, user stories, test cases, and migration code with human-in-the-loop checkpoints.',
      'Achieved approximately 40% reduction in manual effort on the evaluated end-to-end requirement workflow.',
    ],
    diagram: 'pipeline',
  },
  {
    id: 'spaceloom',
    num: '03',
    title: 'SpaceLoom',
    group: 'live',
    category: 'LIVE APP · 3D + AI',
    year: '2027',
    tags: 'TYPESCRIPT · THREE.JS · R3F · NASA DATA',
    companyLogo: null,
    accent: '#38bdf8',
    palette: ['#050814', '#13315c', '#38bdf8'],
    glyph: '✦',
    stat: '3D',
    statLabel: 'REAL-SKY NASA GUIDE',
    url: 'spaceloom.pages.dev',
    github: 'https://github.com/mr-zero0/SpaceLoom',
    liveUrl: 'https://spaceloom.pages.dev',
    previewImg: './assets/projects/spaceloom.webp',
    problem:
      'Most space apps show abstract textbook diagrams — learners rarely experience what Earth, planets, and stars actually look like from Mars, Voyager 1, or an exoplanet.',
    howItWorks: [
      'Compute real positions, sizes, phases, and brightness (1900–2100) using astronomy-engine ephemerides and an HYG star catalog Web Worker.',
      'Render true-scale first-person vistas in React Three Fiber — from Mars, the Moon, Betelgeuse, TRAPPIST-1e, or Voyager 1 (Pale Blue Dot).',
      'Stream explanations through an age-adaptive AI guide (4 reading levels, ages 5–adult) grounded strictly in NASA facts with shareable hash-URL postcards.',
    ],
    architecture: 'React + Zustand + React Three Fiber → Ephemeris & HYG Star Worker → Streaming AI Guide (/api/ask SSE) on Cloudflare Pages',
    summary:
      'Browser-based real-sky 3D space explorer. Stand on Mars, ride with Voyager 1, or visit TRAPPIST-1e with an age-adaptive AI guide grounded in NASA data.',
    impact: ['True-scale 1900–2100 skies', 'Age-adaptive streaming AI guide', 'Mobile + desktop shareable postcards'],
    tech: ['TypeScript', 'Three.js', 'React', 'Cloudflare Pages', 'NASA Data'],
    bullets: [
      'Built first-person planetary, stellar, spacecraft (Voyager 1/2, JWST, New Horizons, Parker), and exoplanet vantage views with optical zoom.',
      'Added tap-to-identify telemetry displaying live distance, magnitude, and light-travel historical context.',
      'Explicitly separates real NASA ephemeris data from illustrative exoplanet terrain and deploys cleanly on Cloudflare Pages.',
    ],
    diagram: 'cosmos',
  },
  {
    id: 'tarkalens',
    num: '04',
    title: 'TarkaLens',
    group: 'live',
    category: 'LIVE APP · WEBGL2',
    year: '2027',
    tags: 'TYPESCRIPT · WEBGL2 · FASTAPI · AUDIO',
    companyLogo: null,
    accent: '#fbbf24',
    palette: ['#140d1d', '#4c1d95', '#ffba19'],
    glyph: '◐',
    stat: '26',
    statLabel: 'LESSONS · 208 AUDIO',
    url: 'tarkalens.vercel.app',
    github: 'https://github.com/mr-zero0/TarkaStage',
    liveUrl: 'https://tarkalens.vercel.app',
    previewImg: './assets/projects/tarkalens.webp',
    problem:
      'Philosophy and logic are often buried in dense jargon, locking curious readers out of Greek, Indian, Chinese, African, and modern ideas.',
    howItWorks: [
      'Present 26 lessons across 6 traditions via 60fps WebGL2 shadow-theatre puppet stages, 40 unique backdrop shaders, and interactive variable sliders.',
      'Enforce three strict sensory modes: Interactive (visual + sliders + opt-in audio), Audio-only (208 mastered EN/HI .ogg tracks synced word-by-word), and No-audio (zero audio DOM).',
      'Serve SEO-enriched /lessons/<slug> routes with full offline Hindi translations, JSON-LD metadata, and unit + Playwright E2E coverage.',
    ],
    architecture: 'TypeScript SPA + WebGL2 Shadow Theatre + Three.js AlbumRail → FastAPI SSR/API + 208 Mastered Audio Tracks',
    summary:
      'Interactive plain-language philosophy & logic app explaining 14 philosophers and 6 traditions with WebGL2 shadow theatre, bilingual EN/HI audio, and strict sensory modes.',
    impact: ['26 lessons across 6 traditions', '208 mastered EN/HI audio tracks', '3 strict sensory modes + E2E tested'],
    tech: ['TypeScript', 'WebGL2', 'Three.js', 'FastAPI', 'Python'],
    bullets: [
      'Crafted 40 unique WebGL2 backdrop shaders, an interactive AlbumRail toggle (Philosophies vs Philosophers), and moral dilemma sliders.',
      'Built offline Hindi localization and narration alongside live multi-language support and playback controls (0.85×–1.25×).',
      'Automated backend schema/mode-isolation checks with pytest, frontend checks with Vitest, and real-browser FPS telemetry with Playwright.',
    ],
    diagram: 'lens',
  },
  {
    id: 'archess',
    num: '05',
    title: 'ArChess',
    group: 'live',
    category: 'LIVE APP · GAME + 3D',
    year: '2027',
    tags: 'THREE.JS · PYTHON · WEBSOCKETS · DOCKER',
    companyLogo: null,
    accent: '#3b82f6',
    palette: ['#0f172a', '#1d4ed8', '#60a5fa'],
    glyph: '♞',
    stat: '373',
    statLabel: 'TESTS PASSING · V4.5',
    url: 'archess-zeta.vercel.app',
    github: 'https://github.com/mr-zero0/ArChess',
    liveUrl: 'https://archess-zeta.vercel.app',
    previewImg: './assets/projects/archess.webp',
    problem:
      'Traditional turn-based chess removes physical skill — what happens if pieces keep momentum, rebound off cushions, and collide in an authoritative multiplayer arena?',
    howItWorks: [
      'Aim via sub-degree slingshot drag arcs (24px deadzone) while the kinetic engine enforces physics settlement and a strict 1-move turn lock.',
      'Switch seamlessly across 3 perspectives: 3D WebGL Staunton Studio (Three.js + PBR presets), 2D Kinetic Arena, and Classic FIDE Chess.',
      'Sync multiplayer matches, ELO ratings, knockout tournaments, indestructible walls, and landmines over persistent WebSockets with Dockerized Python CI.',
    ],
    architecture: 'Three.js / 2D Arena Client → Authoritative Python Backend + WebSockets → ELO / Tournaments → Docker + CI/CD',
    summary:
      'Full-stack kinetic physics chess (v4.5.2) with 3 view modes, persistent WebSockets, tactical walls & landmines, 5-tier AI coaching, and 373 passing tests.',
    impact: ['373 automated tests passing', '3D WebGL + 2D Arena + Classic', 'WebSockets, Docker & A+ Security'],
    tech: ['JavaScript', 'Three.js', 'Python', 'WebSockets', 'Docker'],
    bullets: [
      'Engineered slingshot momentum physics, cushion rebounds, veteran pawn ascension, fortified king citadels, walls, and AoE landmines.',
      'Shipped Grandmaster Atelier live PBR theme customization (Classic, Neo, Cyber, Crystal, Mono) without interrupting active games.',
      'Added CI/CD GitHub Actions workflow, Docker packaging, SQLite/auth persistence, and correlation-ID telemetry logging.',
    ],
    diagram: 'chess',
  },
  {
    id: 'hidden-queen',
    num: '06',
    title: 'Hidden Queen',
    group: 'live',
    category: 'LIVE APP · 3D + ENGINE',
    year: '2027',
    tags: 'FASTAPI · THREE.JS · STOCKFISH 19 · PYGAME',
    companyLogo: null,
    accent: '#a855f7',
    palette: ['#180b29', '#581c87', '#e879f9'],
    glyph: '♛',
    stat: 'SF19',
    statLabel: 'STOCKFISH 19 + 3D HALL',
    url: 'hidden-queen-chess.vercel.app',
    github: 'https://github.com/mr-zero0/HiddenQueenChess',
    liveUrl: 'https://hidden-queen-chess.vercel.app',
    previewImg: './assets/projects/hidden-queen.webp',
    problem:
      'Chess engines solve open-information positions — introducing a secret pawn that is actually a Queen creates bluffing, ambush tactics, and zero-leak check rules.',
    howItWorks: [
      'Each player secretly crowns 1 of 8 pawns at start (golden halo visible only to its owner); standard pawn moves preserve the disguise.',
      'An anti-leak check rule hides the secret queen’s rays from legality checks until it strikes — enabling instant Royal Ambush victories.',
      'Pair a vaulted Castle Throne Hall WebGL scene (marble Staunton pieces, HDRI, torchlight duels) with FastAPI and Stockfish 19 (Minimax fallback).',
    ],
    architecture: 'FastAPI Rules Engine + Stockfish 19 / Minimax → Three.js Castle Throne Hall (CC0 PBR + HDRI) + Optional 2D Tactical Map',
    summary:
      'Hidden-information chess where one pawn is secretly a Queen — featuring a sculpted 3D Castle Throne Hall, FastAPI backend, Pygame mode, and Stockfish 19.',
    impact: ['Zero-leak Royal Ambush rules', '3D PBR Castle Throne Hall', 'Stockfish 19 + Minimax fallback'],
    tech: ['Python', 'FastAPI', 'Three.js', 'Stockfish', 'Pygame'],
    bullets: [
      'Implemented full FIDE rules (castling, en passant, promotions, threefold repetition, 50-move clock) adapted for hidden-queen state.',
      'Built responsive glass-dock web UI with Marble, Lapis, Rosso, and Verde stone slabs plus photo-scanned PBR textures.',
      'Supports both browser WebGL play (deployed on Vercel) and local desktop Pygame play backed by Stockfish 19.',
    ],
    diagram: 'queen',
  },
  {
    id: 'cricketle',
    num: '07',
    title: 'Cricketle',
    group: 'live',
    category: 'LIVE APP · DAILY GAME',
    year: '2027',
    tags: 'NODE.JS · JAVASCRIPT · SUPABASE · SQLITE',
    companyLogo: null,
    accent: '#22c55e',
    palette: ['#061a12', '#14532d', '#4ade80'],
    glyph: '◎',
    stat: '425',
    statLabel: 'PLAYERS · DAILY RANK',
    url: 'playcricketle.vercel.app',
    github: 'https://github.com/mr-zero0/Cricketle',
    liveUrl: 'https://playcricketle.vercel.app/',
    previewImg: './assets/projects/cricketle.webp',
    problem:
      'Wordle-style guessing is fun, but cricket fans deserve a skill-based similarity ranking puzzle with verified daily leaderboards instead of random luck.',
    howItWorks: [
      'Share one isomorphic engine (public/game-core.js) across browser (guest mode) and Node.js server (verified account mode) with midnight-IST puzzle rollover.',
      'Every guess returns an exact similarity rank (1 = secret cricketer) across 3 daily Easy (171 players + clue tags) and Hard (425 players) puzzles.',
      'Persist verified scores, hints, timers, rank ladders (Net Bowler → Legend), and RLS-locked accounts in SQLite or Supabase PostgreSQL.',
    ],
    architecture: 'Shared Isomorphic JS Engine → Day/Night Canvas Stadium UI → Node.js 22 Server → SQLite / Supabase RLS',
    summary:
      'Daily cricket rank-guessing game (v3.0) with Easy/Hard pools (171 & 425 players), day/night stadium canvas, accounts, verified leaderboards, and rank ladder.',
    impact: ['3 daily Easy + Hard puzzles', 'Server-verified leaderboards', 'Day/Night IST stadium scene'],
    tech: ['JavaScript', 'Node.js', 'SQLite', 'Supabase'],
    bullets: [
      'Uses server-side puzzle seed salts for authenticated users so daily answers can never be inspected in client source.',
      'Scores reward precision and speed (100 base, −3/guess, −10/hint, −1/20s, 1.5× Hard multiplier).',
      'Runs zero-install locally via built-in node:sqlite and deploys live to Vercel with Supabase persistence.',
    ],
    diagram: 'cricket',
  },
  {
    id: 'ipl-auction-desk',
    num: '08',
    title: 'Auction Desk',
    group: 'live',
    category: 'LIVE APP · 3D + SIM',
    year: '2027',
    tags: 'NEXT.JS 15 · THREE.JS · TYPESCRIPT · VITEST',
    companyLogo: null,
    accent: '#f59e0b',
    palette: ['#070b1a', '#1e3a5f', '#ffba19'],
    glyph: '⚑',
    stat: '74',
    statLabel: 'MATCH SEASON · 3D HALL',
    url: 'ipl-auction-desk.vercel.app',
    github: 'https://github.com/mr-zero0/ipl-auction-desk',
    liveUrl: 'https://ipl-auction-desk.vercel.app',
    previewImg: './assets/projects/auction-desk.webp',
    problem:
      'Cricket auction fans rarely get to sit inside a real 3D bidding hall, manage franchise purses fairly against logical AI rivals, and then test that exact squad across a full 74-match T20 season.',
    howItWorks: [
      'Sit in a first-person Three.js auction hall with drag/swipe camera look, HDRI lighting, PBR materials, 17 mocap avatars, crest-printed paddles, and a live 3D LED stage wall.',
      'Draft from crypto-seeded random 5-player lots (Marquee, Capped, Uncapped, Accelerated) with a cooldown-aware spin wheel and bias-free AI ceilings enforcing 30L-per-slot reserves.',
      'Simulate a full 74-match season calibrated against 2022–2026 records in a background Web Worker, complete with a 3D stadium ball tracker, wagon wheel, playoffs, and awards.',
    ],
    architecture: 'Next.js 15 + React 19 + Zustand + Three.js (3D Hall & Stadium) → Auction State Machine + Fair AI Bidding → Web Worker 74-Match Engine',
    summary:
      'Unofficial, fun-to-play 3D cricket mega auction & calibrated 74-match T20 season simulation (not affiliated with IPL/BCCI), featuring 9 bias-free AI rivals and a live 3D LED bidding hall.',
    impact: ['First-person 3D bidding hall', 'Bias-free AI across 9 rivals', '74-match Cricsheet-calibrated sim'],
    tech: ['TypeScript', 'Next.js', 'React', 'Three.js', 'Tailwind CSS'],
    bullets: [
      'Built a full-bleed first-person 3D hall with glass war-room wings, manual camera look (H toggles pure FPP view; mobile slide-over drawers), and live portrait/rating LED displays.',
      'Designed neutral rupee AI valuation scaled strictly by skill, symmetrical noise, unfilled-role parity, overseas slot scarcity, and 30L-per-slot reserve protection.',
      'Powered off-main-thread ball-by-ball simulation (2008–2026 Cricsheet data), Hawk-Eye style 3D ball tracker, wagon wheels, Super Overs, scorecards, and localStorage auto-save.',
    ],
    diagram: 'auction',
  },
  {
    id: 'cdn',
    num: '09',
    title: 'EdgeCDN',
    group: 'systems',
    category: 'SYSTEMS · GO CDN',
    year: '2025',
    tags: 'GO · ORIGIN–MID–EDGE · OBSERVABILITY',
    companyLogo: null,
    accent: '#14b8a6',
    palette: ['#05211c', '#0f766e', '#2dd4bf'],
    glyph: '◈',
    stat: '3-HOP',
    statLabel: 'ORIGIN–MID–EDGE',
    url: 'github.com/mr-zero0/Content-Delivery-Network',
    github: 'https://github.com/mr-zero0/Content-Delivery-Network',
    liveUrl: null,
    problem:
      'Understanding real CDN routing, cache hierarchy misses, invalidation, expiry, and Prometheus-style metrics is hard from docs alone without a working multi-hop cluster.',
    howItWorks: [
      'Spin up Origin ↔ Mid ↔ Edge1 / Edge2 nodes registered dynamically via a web Config Server (localhost:8080/ui).',
      'Route requests by Host header and rewrite rules across Edge → Mid → Origin, respecting max-age expiry, eviction, and unknown-host guards.',
      'Inspect live frontend, backend, and storage metrics covering request counts, bytes transferred, TTFB, latency, and cached objects.',
    ],
    architecture: 'Client → Edge1 / Edge2 → Mid Cache → Origin Server + Config UI & Metrics Endpoints',
    summary:
      'Lightweight Go CDN implementing an Origin–Mid–Edge topology with dynamic delivery-service config UI, header rewrite rules, cache invalidation, and TTFB metrics.',
    impact: ['Hierarchical Origin–Mid–Edge', 'Dynamic Config Server UI', 'TTFB & storage observability'],
    tech: ['Go', 'JavaScript', 'HTML', 'Distributed Systems'],
    bullets: [
      'Supports dynamic host-based Delivery Services (ds1, ds2) with custom header rewrite rules and Edge/Mid/Origin cache-miss walkback.',
      'Demonstrates unknown-host rejection at the edge before traffic touches Origin, plus cache expiration and re-fetch scenarios.',
      'Exposes observability endpoints for request counts, response times, time-to-first-byte, bytes served, and cache storage usage.',
    ],
    diagram: 'network',
  },
];

/* Core Skills matching Mohd_Aman_AI_FDE_Resume.pdf verbatim */
export const SKILLS = [
  {
    num: '01',
    label: 'AI & GenAI',
    items: ['LLMs', 'RAG', 'Prompt Engineering', 'Agentic AI', 'Multi-Agent Systems', 'Tool Calling', 'Context Orchestration', 'Evaluation', 'LLM-as-a-Judge', 'Human-in-the-Loop'],
  },
  {
    num: '02',
    label: 'Engineering',
    items: ['Python', 'C#', '.NET', 'Git', 'Docker'],
  },
  {
    num: '03',
    label: 'Enterprise Integrations',
    items: ['Jira', 'Confluence', 'GitHub', 'Bitbucket'],
  },
  {
    num: '04',
    label: 'Data',
    items: ['Vector Databases'],
  },
  {
    num: '05',
    label: 'Certifications',
    items: ['AWS Partner: Agentic AI Essentials', 'Mastering Generative AI and ChatGPT'],
  },
];

export const EDUCATION = {
  degree: 'Bachelor of Technology in Electronics and Communications',
  school: 'IIIT Una',
  year: 'Graduated 2020',
};

export const FUN = [
  { title: 'Chess', text: 'Passionate about playing chess — and building physics-driven & hidden-information chess variants.' },
  { title: 'Cricket', text: 'Enjoy watching cricket outside of engineering.' },
];

export const FAQ = [
  {
    num: '01',
    q: 'What do you do as a Forward Deployed Engineer?',
    a: 'I sit directly with client teams — currently 6–7 cross-functional teams at Deutsche Bank — to discover business bottlenecks, design GenAI and agentic AI workflows using HCLTech AIForce, build the Python integrations that connect to their tools, demo live, and iterate through human-in-the-loop review.',
  },
  {
    num: '02',
    q: 'Which systems and stacks do you integrate with?',
    a: 'On the AI side: LLMs, RAG, multi-agent orchestration, tool calling, context orchestration, evaluation, and LLM-as-a-Judge. On the engineering side: Python, C#, .NET, Git, Docker, Vector Databases — plus 7–8 connectors built for Jira, Confluence, GitHub, and Bitbucket.',
  },
  {
    num: '03',
    q: 'What measurable impact have you delivered?',
    a: 'Across Deutsche Bank Compliance and Legacy Migration workflows: ~70% generated-output accuracy, ~40% operational-efficiency improvement, ~40% reduction in manual migration effort (C# MVC → Java & React), and ~20% reduction in SDLC cycle time.',
  },
  {
    num: '04',
    q: 'Do you have experience outside of GenAI?',
    a: 'Yes — nearly two years building C# Windows GUI, driver, and interface software for Keysight’s LTE & 5G NR Protocol Research and Development Tool (plus Python/Go PoCs), patentability analysis at TT Consultants, and embedded microcontroller solar R&D at Signify Innovations.',
  },
  {
    num: '05',
    q: 'What do you build outside of work?',
    a: 'Six live-deployed web apps — SpaceLoom (3D NASA-grounded space explorer), TarkaLens (WebGL2 philosophy & logic studio), ArChess (kinetic WebSocket 3D chess), Hidden Queen Chess (FastAPI + Stockfish 19), Cricketle (daily cricket rank game), and Auction Desk (3D cricket mega auction & T20 sim) — plus EdgeCDN, a Go Origin–Mid–Edge systems experiment.',
  },
  {
    num: '06',
    q: 'How do we start a conversation?',
    a: 'Hit “Let’s talk” in the header, email amanczn@gmail.com, or call +91-8755428254. I read and reply to every message myself.',
  },
];

/* Primary navigation matching the Résumé order */
export const NAV_ITEMS = [
  { label: 'Experience', target: 'experience' },
  { label: 'Projects',   target: 'work' },
  { label: 'Skills',     target: 'stack' },
  { label: 'Education',  target: 'about' },
  { label: 'FAQ',        target: 'faq' },
  { label: 'Contact',    target: 'contact' },
];
