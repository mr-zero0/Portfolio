/* =====================================================================
   PORTFOLIO DATA — Mohd Aman (verbatim from data/personalData.js)
   Structured for the editorial scroll choreography.
   ===================================================================== */

export const AVATAR = './assets/avatar.png';
export const AVATAR_FALLBACK = 'https://avatars.githubusercontent.com/u/31819454?s=400&v=4';
export const RESUME_URL = './assets/Mohd_Aman_AI_FDE_Resume.pdf';

export const PROFILE = {
  name: 'Mohd Aman',
  shortName: 'Aman',
  wordmark: 'amanxai.pages.dev',
  title: 'Forward Deployed Engineer',
  company: 'HCLTech',
  location: 'Meerut, Uttar Pradesh, India',
  locationShort: 'MEERUT / NOIDA, IN',
  email: 'amanczn@gmail.com',
  phone: '+91-8755428254',
  linkedin: 'https://linkedin.com/in/mrzero0',
  github: 'https://github.com/mr-zero0',
  hackerearth: 'https://www.hackerearth.com/@mr.zero',
  resume: RESUME_URL,
  summary:
    'Forward Deployed Engineer with 5 years of software engineering experience, including 2+ years of direct client-facing work delivering GenAI and agentic AI solutions for enterprise banking workflows. Work directly with client stakeholders across multiple teams to understand business problems, clarify requirements, determine suitable AI approaches, demonstrate solutions, handle feedback, troubleshoot issues with engineering teams, and iteratively refine solutions through human-in-the-loop review. Hands-on experience designing and implementing Python tools and connectors for Jira, Confluence, GitHub, and Bitbucket within HCLTech AIForce, supported by a strong software engineering background in C#, .NET, and telecom systems.',
};

/* Case studies + personal builds for the 3D scroll poster gallery (6 slots) */
export const WORK = [
  {
    id: 'db-aiforce',
    num: '01',
    title: 'Deutsche Bank',
    category: 'GENAI · COMPLIANCE',
    year: '2024–NOW',
    tags: 'AGENTIC AI · RAG · AIFORCE CONNECTORS',
    accent: '#ffba19',
    palette: ['#131823', '#1e40af', '#ffba19'],
    glyph: '01',
    stat: '~70%',
    statLabel: 'OUTPUT ACCURACY',
    url: 'HCLTech AIForce · Compliance',
    github: null,
    summary:
      'Daily client-facing engineering across 6–7 cross-functional banking teams delivering RAG, agentic and multi-agent SDLC workflows integrated with Jira, Confluence, GitHub, and Bitbucket.',
    impact: [
      '~70% generated-output accuracy',
      '~40% operational-efficiency improvement',
      '~20% reduction in SDLC cycle time',
    ],
    tech: ['Python', 'Agentic AI', 'RAG', 'Multi-Agent', 'Jira', 'Confluence', 'GitHub', 'Bitbucket'],
    bullets: [
      'Work directly with client stakeholders on a daily basis across approximately 6–7 cross-functional teams to understand business problems, clarify requirements, identify opportunities for AI adoption, and align solutions with client workflows.',
      'Design and implement approximately 7–8 Python tools/connectors integrating AIForce with Jira, Confluence, GitHub, and Bitbucket to enable interaction with external enterprise systems.',
      'Deliver and iterate AI-driven SDLC workflows spanning requirements, prototypes, epics, user stories, test cases, code generation, and change-impact analysis.',
      'Utilize RAG, agentic and multi-agent workflows, prompt engineering, tool calling, context orchestration, evaluation, and human-in-the-loop review.',
      'Contributed to measurable client-solution outcomes of approximately 70% generated-output accuracy, 40% operational-efficiency improvement, and 20% reduction in SDLC cycle time.',
    ],
    diagram: 'agents',
  },
  {
    id: 'archess',
    num: '02',
    title: 'ArChess',
    category: 'GAME · PHYSICS',
    year: '2026',
    tags: 'PYTHON · FLASK · SQLITE · COLLISION',
    accent: '#3b82f6',
    palette: ['#0f172a', '#1d4ed8', '#60a5fa'],
    glyph: '♞',
    stat: '60fps',
    statLabel: 'PHYSICS ENGINE',
    url: 'github.com/mr-zero0/ArChess',
    github: 'https://github.com/mr-zero0/ArChess',
    summary:
      'A physics-driven chess variant where pieces are aimed, launched, collide and take damage — with auth, match persistence and leaderboards.',
    impact: ['Active development', 'Request/correlation ID telemetry', 'Automated test coverage'],
    tech: ['Python', 'Flask', 'SQLite', 'Physics'],
    bullets: [
      'Personally designed and developed a functional physics-driven chess variant covering application architecture, backend APIs, data layer, gameplay mechanics, authentication, match persistence, and leaderboard functionality.',
      'Implemented a browser-based physics and collision system in which chess pieces can be aimed, launched, collide, rebound from board boundaries, and inflict damage based on physical interaction.',
      'Built structured application logging with request and correlation IDs, telemetry capture, and automated log-retention and cleanup mechanisms.',
      'Maintained engineering documentation covering system architecture, API contracts, database design, physics and collision mechanics, and logging conventions.',
    ],
    diagram: 'chess',
  },
  {
    id: 'db-migration',
    num: '03',
    title: 'Legacy Shift',
    category: 'MIGRATION · AI',
    year: '2024–25',
    tags: 'C# MVC → JAVA & REACT · REVERSE ENG.',
    accent: '#f59e0b',
    palette: ['#1c1411', '#9a3412', '#ffba19'],
    glyph: '03',
    stat: '~40%',
    statLabel: 'LESS MANUAL EFFORT',
    url: 'Deutsche Bank · Migration',
    github: null,
    summary:
      'AI-assisted migration of a production C# MVC application into Java and React — combining codebase reverse engineering with human-validated generation.',
    impact: ['~40% reduction in manual effort', 'End-to-end requirement → code pipeline'],
    tech: ['C# MVC', 'Java', 'React', 'GenAI', 'Reverse Eng.'],
    bullets: [
      'Worked on migration of a C# MVC application to Java and React using AI-assisted workflows, contributing to both reverse engineering and code-generation activities.',
      'Reverse engineered the existing codebase and used the resulting understanding to support generation of requirements and subsequent migration artifacts.',
      'Applied the workflow spanning requirements, prototype, epics, stories, test cases, and code, with client teams reviewing and validating outputs at multiple stages.',
      'Achieved approximately 40% reduction in manual effort for the evaluated end-to-end requirement workflow.',
    ],
    diagram: 'pipeline',
  },
  {
    id: 'health-alert',
    num: '04',
    title: 'PulseGuard',
    category: 'MONITORING · ALERT',
    year: '2025',
    tags: 'PYTHON · ANOMALY DETECTION · VITALS',
    accent: '#f97316',
    palette: ['#1f0c14', '#9f1239', '#f97316'],
    glyph: '♥',
    stat: '3-TIER',
    statLabel: 'ESCALATION LOOP',
    url: 'github.com/mr-zero0/Health-Tracking-System',
    github: 'https://github.com/mr-zero0/Health-Tracking-System',
    summary:
      'Health Monitoring Alert System: continuously monitors heart rate, blood pressure and SpO2 from CSV input, detects anomalies and escalates alerts to family and emergency services.',
    impact: ['Heart rate, BP & SpO2 anomaly rules', 'Automated multi-tier escalation'],
    tech: ['Python', 'Anomaly Detection', 'Unit Testing'],
    bullets: [
      'Developed a personal Python system that continuously monitors health parameters such as heart rate, blood pressure, and SpO2 from CSV-based data input.',
      'Implemented threshold-based anomaly detection and automated alert notifications to family members, hospitals, and police stations when critical conditions are detected.',
      'Implemented escalation behavior in which repeated alerts are issued when no response is received, followed by escalation to family and emergency services.',
      'Added unit tests to validate monitoring and alerting behavior across different scenarios.',
    ],
    diagram: 'pulse',
  },
  {
    id: 'hidden-queen',
    num: '05',
    title: 'Hidden Queen',
    category: 'GAME · WEB APP',
    year: '2024',
    tags: 'C# · ASP.NET · HIDDEN INFORMATION',
    accent: '#a855f7',
    palette: ['#180b29', '#581c87', '#e879f9'],
    glyph: '♛',
    stat: 'C#/.NET',
    statLabel: 'ASP.NET BACKEND',
    url: 'github.com/mr-zero0/HiddenQueenChess',
    github: 'https://github.com/mr-zero0/HiddenQueenChess',
    summary:
      'A web-based chess variant where one pawn is secretly a queen — adding a hidden-information layer to classic chess.',
    impact: ['Hidden-information game logic', 'Responsive web UI'],
    tech: ['C#', 'ASP.NET', 'HTML/CSS', 'Bootstrap'],
    bullets: [
      'Designed and developed a personal web-based chess variant in which one pawn is secretly assigned as a hidden queen, introducing an additional strategic mechanic to conventional chess.',
      'Built the responsive frontend using HTML, CSS, and Bootstrap and implemented backend game logic and hidden-queen mechanics using ASP.NET and C#.',
    ],
    diagram: 'queen',
  },
  {
    id: 'cdn',
    num: '06',
    title: 'EdgeCDN',
    category: 'DISTRIBUTED SYS',
    year: '2025',
    tags: 'GO · ORIGIN–MID–EDGE · OBSERVABILITY',
    accent: '#14b8a6',
    palette: ['#05211c', '#0f766e', '#2dd4bf'],
    glyph: '◈',
    stat: '3-HOP',
    statLabel: 'ORIGIN–MID–EDGE',
    url: 'github.com/mr-zero0/Content-Delivery-Network',
    github: 'https://github.com/mr-zero0/Content-Delivery-Network',
    summary:
      'A lightweight CDN with an Origin – Mid – Edge topology, exploring caching, invalidation, expiry, eviction and observability.',
    impact: ['Hierarchical cache invalidation', 'TTFB & throughput telemetry'],
    tech: ['Go', 'Distributed Systems', 'Caching', 'Metrics'],
    bullets: [
      'Built a lightweight CDN as a learning project with an Origin – Mid – Edge topology to understand hierarchical content delivery and caching behavior.',
      'Implemented client-server communication and explored cache retrieval, cache invalidation, content expiration, and cache eviction scenarios.',
      'Worked with observability and cache metrics covering request counts, bytes transferred, response times, time-to-first-byte, storage usage, and cached-content statistics.',
    ],
    diagram: 'network',
  },
];

/* Wall section: real engagements & impact stories (exact mirror of the 01/05..05/05 wall) */
export const ENGAGEMENTS = [
  {
    num: '01 / 05',
    quote: 'Delivered ~70% generated-output accuracy, ~40% operational-efficiency improvement, and ~20% shorter SDLC cycles across 6–7 banking teams.',
    who: 'DEUTSCHE BANK',
    role: 'BANKING – COMPLIANCE · JUL 2024 – PRESENT',
  },
  {
    num: '02 / 05',
    quote: 'Built 7–8 Python tools and connectors wiring HCLTech AIForce directly into Jira, Confluence, GitHub, and Bitbucket workflows.',
    who: 'HCLTECH AIFORCE',
    role: 'PLATFORM ENGINEER I · FORWARD DEPLOYED ENGINEER',
  },
  {
    num: '03 / 05',
    quote: 'Reverse-engineered a production C# MVC app into Java & React with AI-assisted workflows — cutting manual effort by ~40%.',
    who: 'DEUTSCHE BANK',
    role: 'LEGACY MIGRATION · JUL 2024 – JUN 2025',
  },
  {
    num: '04 / 05',
    quote: 'Engineered C# Windows software across GUI, driver, and interface layers for the PRT simulator handling LTE & 5G NR protocol stacks.',
    who: 'KEYSIGHT TECHNOLOGIES',
    role: 'TELECOM – LTE & 5G · SEP 2022 – JUL 2024',
  },
  {
    num: '05 / 05',
    quote: 'Prior-art patentability research on Derwent at TT Consultants (2020) and embedded microcontroller solar R&D at Signify Innovations (2019).',
    who: 'FOUNDATIONS',
    role: 'TT CONSULTANTS · SIGNIFY INNOVATIONS (PHILIPS)',
  },
];

/* 3-step delivery strip at the bottom of the wall section */
export const STEPS = [
  {
    num: '01',
    title: 'DISCOVERY & PROBLEM FRAMING',
    text: 'Work directly with stakeholders across teams to turn messy workflows into clear AI opportunities.',
  },
  {
    num: '02',
    title: 'AGENTIC AI & INTEGRATIONS',
    text: 'RAG, multi-agent orchestration, tool calling, and Python connectors for Jira, Confluence, GitHub & Bitbucket.',
  },
  {
    num: '03',
    title: 'EVALUATION & ITERATION',
    text: 'Live demos, LLM-as-a-Judge checks, human-in-the-loop review, and rapid refinement to production quality.',
  },
];

/* Capabilities / skills table for the paper (#edece7) diagonal wipe section */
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
  school: 'Indian Institute of Information Technology, Una, Himachal Pradesh',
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
    a: 'Systems and chess experiments: ArChess (a Flask/Python physics-collision chess variant), Health Monitoring Alert System (anomaly detection with multi-tier escalation), Hidden Queen Chess (ASP.NET/C#), and a Go Origin–Mid–Edge CDN.',
  },
  {
    num: '06',
    q: 'How do we start a conversation?',
    a: 'Hit “Start a project” / “Let’s talk” in the header, email amanczn@gmail.com, or call +91-8755428254. I read and reply to every message myself.',
  },
];

export const NAV_ITEMS = [
  { label: 'Work', target: 'work' },
  { label: 'Impact', target: 'impact' },
  { label: 'Stack', target: 'stack' },
  { label: 'About', target: 'about' },
  { label: 'FAQ', target: 'faq' },
  { label: 'Contact', target: 'contact' },
];
