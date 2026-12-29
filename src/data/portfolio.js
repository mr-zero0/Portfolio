/* =====================================================================
   PORTFOLIO DATA — Mohd Aman (100% verbatim from Mohd_Aman_AI_FDE_Resume.pdf)
   Structured to match every résumé section cleanly with company/tech logos.
   ===================================================================== */

export const AVATAR = './assets/avatar.png';
export const AVATAR_FALLBACK = 'https://avatars.githubusercontent.com/u/31819454?s=400&v=4';
export const RESUME_URL = './assets/Mohd_Aman_AI_FDE_Resume.pdf';

export const PROFILE = {
  name: 'Mohd Aman',
  shortName: 'Aman',
  wordmark: 'Mohd Aman',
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

/* Full Professional Experience matching Mohd_Aman_AI_FDE_Resume.pdf verbatim */
export const EXPERIENCE = [
  {
    id: 'hcltech',
    company: 'HCLTech',
    logoId: 'hcl',
    location: 'Noida, India',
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
    location: 'India',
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
    location: 'India (Philips Lighting)',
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

/* Case studies + Selected Projects for the 3D carousel (6 slots)
   liveUrl is set ONLY where a real live deployment exists (never fabricated). */
export const WORK = [
  {
    id: 'db-aiforce',
    num: '01',
    title: 'Deutsche Bank',
    category: 'GENAI · COMPLIANCE',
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
    category: 'SELECTED PROJECT · GAME',
    year: '2026',
    tags: 'PYTHON · FLASK · SQLITE · PHYSICS',
    companyLogo: null,
    accent: '#3b82f6',
    palette: ['#0f172a', '#1d4ed8', '#60a5fa'],
    glyph: '♞',
    stat: '60fps',
    statLabel: 'PHYSICS ENGINE',
    url: 'github.com/mr-zero0/ArChess',
    github: 'https://github.com/mr-zero0/ArChess',
    liveUrl: null,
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
    companyLogo: 'db',
    accent: '#f59e0b',
    palette: ['#1c1411', '#9a3412', '#ffba19'],
    glyph: '03',
    stat: '~40%',
    statLabel: 'LESS MANUAL EFFORT',
    url: 'Deutsche Bank · Migration',
    github: null,
    liveUrl: null,
    summary:
      'AI-assisted migration of a production C# MVC application into Java and React — combining codebase reverse engineering with human-validated generation.',
    impact: ['~40% reduction in manual effort', 'End-to-end requirement → code pipeline'],
    tech: ['C#', 'Java', 'React', 'GenAI'],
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
    category: 'SELECTED PROJECT · ALERTING',
    year: '2025',
    tags: 'PYTHON · ANOMALY DETECTION · VITALS',
    companyLogo: null,
    accent: '#f97316',
    palette: ['#1f0c14', '#9f1239', '#f97316'],
    glyph: '♥',
    stat: '3-TIER',
    statLabel: 'ESCALATION LOOP',
    url: 'github.com/mr-zero0/Health-Tracking-System',
    github: 'https://github.com/mr-zero0/Health-Tracking-System',
    liveUrl: null,
    summary:
      'Health Monitoring Alert System: continuously monitors heart rate, blood pressure and SpO2 from CSV input, detects anomalies and escalates alerts to family and emergency services.',
    impact: ['Heart rate, BP & SpO2 anomaly rules', 'Automated multi-tier escalation'],
    tech: ['Python', 'Anomaly Detection'],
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
    category: 'SELECTED PROJECT · WEB APP',
    year: '2024',
    tags: 'C# · ASP.NET · BOOTSTRAP',
    companyLogo: null,
    accent: '#a855f7',
    palette: ['#180b29', '#581c87', '#e879f9'],
    glyph: '♛',
    stat: 'C#/.NET',
    statLabel: 'ASP.NET BACKEND',
    url: 'github.com/mr-zero0/HiddenQueenChess',
    github: 'https://github.com/mr-zero0/HiddenQueenChess',
    liveUrl: null,
    summary:
      'A web-based chess variant where one pawn is secretly a queen — adding a hidden-information layer to classic chess.',
    impact: ['Hidden-information game logic', 'Responsive web UI'],
    tech: ['C#', 'ASP.NET', 'Bootstrap'],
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
    category: 'SELECTED PROJECT · SYSTEMS',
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
    summary:
      'A lightweight CDN with an Origin – Mid – Edge topology, exploring caching, invalidation, expiry, eviction and observability.',
    impact: ['Hierarchical cache invalidation', 'TTFB & throughput telemetry'],
    tech: ['Go', 'Distributed Systems'],
    bullets: [
      'Built a lightweight CDN as a learning project with an Origin – Mid – Edge topology to understand hierarchical content delivery and caching behavior.',
      'Implemented client-server communication and explored cache retrieval, cache invalidation, content expiration, and cache eviction scenarios.',
      'Worked with observability and cache metrics covering request counts, bytes transferred, response times, time-to-first-byte, storage usage, and cached-content statistics.',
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
