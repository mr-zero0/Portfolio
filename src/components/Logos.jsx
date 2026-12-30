import React, { useId } from 'react';
import {
  siBitbucket,
  siBootstrap,
  siCloudflarepages,
  siConfluence,
  siCss,
  siDeutschebank,
  siDocker,
  siDotnet,
  siFastapi,
  siFlask,
  siGit,
  siGithub,
  siGo,
  siHtml5,
  siHuggingface,
  siJavascript,
  siJira,
  siLangchain,
  siNodedotjs,
  siOpenjdk,
  siPytest,
  siPython,
  siReact,
  siSqlite,
  siSupabase,
  siThreedotjs,
  siTypescript,
  siVercel,
  siWebgl,
} from 'simple-icons';
import { Award, Brain, Cpu, Database, Gamepad2, GitBranch, Globe, Layers, Radio, Sparkles, Terminal, Workflow } from 'lucide-react';

function SiMark({ icon, size = 14, color, className = '' }) {
  if (!icon) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color || `#${icon.hex}`}
      className={`brand-logo ${className}`}
      aria-hidden="true"
    >
      <path d={icon.path} />
    </svg>
  );
}

/* Official authentic corporate & school logos (exact paths sourced from
   hcltech.com, aiforce.hcltech.com visual identity, ttconsultants.com/TTC-WEB.svg,
   and Wikimedia Commons Signify_logo.svg). */
export function CompanyLogo({ id, size = 24, tone = 'dark', className = '', compact = false }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const isLight = tone === 'light';
  switch (id) {
    case 'hcl': {
      /* Official 2022–present HCLTech rebrand wordmark (hcltech.com / File:HCLTech-new-logo.svg) */
      const h = Math.round(size * 0.72);
      const w = Math.round(h * (153 / 28));
      const fill = isLight ? '#0F5FDC' : '#4d96ff';
      return (
        <span
          className={`company-logo company-logo--hcl ${className}`}
          style={{ width: w, height: h }}
          aria-label="HCLTech"
        >
          <svg width={w} height={h} viewBox="0 0 153 28" fill="none" aria-hidden="true">
            <path d="M21.291 0.312622V27.6153H15.3983V16.1875H5.85539V27.6153H0V0.312622H5.85539V11.1548H15.3983V0.312622H21.291Z" fill={fill} />
            <path d="M24.4744 13.964C24.4744 4.75973 30.4266 0 37.2132 0C43.6025 0 48.2833 3.90109 48.9736 9.78995H43.2747C42.9121 6.94354 40.4066 5.03022 37.2132 5.03022C33.1109 5.03022 29.9523 8.11238 29.9523 13.9615C29.9523 19.8107 33.1109 22.8556 37.2132 22.8556C40.4811 22.8556 42.9842 20.9448 43.4212 18.1356H48.8669C48.395 23.9872 43.7117 27.9256 37.2157 27.9256C30.3198 27.9256 24.4744 23.1658 24.4744 13.9615V13.964Z" fill={fill} />
            <path d="M58.2734 22.5454V0.312622H52.418V22.389C52.418 25.7814 54.2531 27.6153 57.6476 27.6153H70.158V22.5454H58.2734Z" fill={fill} />
            <path d="M78.2705 5.41487H70.1902V0.384644H92.2038V5.41487H84.1234V27.6873H78.268V5.41487H78.2705Z" fill={fill} />
            <path d="M108.931 21.0193C108.151 25.2703 104.404 28.0025 99.564 28.0025C92.8891 28.0025 89.4548 22.7763 89.4548 17.823C89.4548 12.8697 92.4992 7.72034 99.1741 7.72034C105.849 7.72034 108.893 12.83 108.893 17.3167C108.893 18.0587 108.854 18.6419 108.816 19.0712H94.6869C95.0768 21.8407 96.8324 23.558 99.5664 23.558C101.752 23.558 103.197 22.6993 103.626 21.0218H108.936L108.931 21.0193ZM94.7614 15.6367H103.465C103.309 13.4529 101.786 11.6959 99.1716 11.6959C96.7132 11.6959 95.2283 12.9044 94.7614 15.6367Z" fill={fill} />
            <path d="M111.458 17.8577C111.458 12.1252 115.519 7.71533 121.607 7.71533C126.76 7.71533 130.857 10.8347 131.21 15.3984H125.744C125.431 13.6439 123.753 12.3559 121.764 12.3559C118.836 12.3559 117.12 14.6564 117.12 17.8552C117.12 21.054 118.876 23.3172 121.843 23.3172C123.835 23.3172 125.434 22.1087 125.824 20.3517H131.366C130.78 24.7193 126.723 27.9975 121.61 27.9975C115.521 27.9975 111.461 23.5902 111.461 17.8552L111.458 17.8577Z" fill={fill} />
            <path d="M134.267 0.352417H139.692V10.7603C140.825 8.84945 142.97 7.71783 145.704 7.71783C150.114 7.71783 153.002 10.9166 153.002 15.4406V27.6873H147.577V16.6491C147.577 14.2693 146.015 12.5545 143.752 12.5545C141.371 12.5545 139.692 14.3884 139.692 16.9221V27.6873H134.267V0.352417Z" fill={fill} />
          </svg>
        </span>
      );
    }
    case 'aiforce': {
      /* Official HCLTech AI Force chevron-ribbon arrow emblem + wordmark (transparent SVG) */
      const h = Math.round(size * 0.92);
      const w = compact ? Math.round(h * 1.15) : Math.round(h * 4.4);
      const outerStroke = isLight ? '#1f2937' : '#f1f5f9';
      const txtFill = isLight ? '#111827' : '#ffffff';
      return (
        <span
          className={`company-logo company-logo--aiforce ${className}`}
          style={{ width: w, height: h }}
          aria-label="HCLTech AI Force"
        >
          <svg
            width={w}
            height={h}
            viewBox={compact ? '0 0 46 40' : '0 0 176 40'}
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`aifPurple-${uid}`} x1="16" y1="10" x2="40" y2="30" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#a78bfa" />
                <stop offset="55%" stopColor="#7c3aed" />
                <stop offset="100%" stopColor="#5b21b6" />
              </linearGradient>
            </defs>
            {/* Outer silver-white curving chevron bands forming the right-pointing AI Force arrow */}
            <path d="M3 5.5C9.5 5.5 14.5 9 18 14.5" stroke={outerStroke} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M3 10.5C8 10.5 12 13 15 17.5" stroke={outerStroke} strokeWidth="2.4" strokeLinecap="round" opacity="0.86" />
            <path d="M3 15.2C6.8 15.2 9.8 16.8 12.2 19.6" stroke={outerStroke} strokeWidth="2" strokeLinecap="round" opacity="0.72" />
            <path d="M3 34.5C9.5 34.5 14.5 31 18 25.5" stroke={outerStroke} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M3 29.5C8 29.5 12 27 15 22.5" stroke={outerStroke} strokeWidth="2.4" strokeLinecap="round" opacity="0.86" />
            <path d="M3 24.8C6.8 24.8 9.8 23.2 12.2 20.4" stroke={outerStroke} strokeWidth="2" strokeLinecap="round" opacity="0.72" />
            {/* Inner vivid violet chevron arrowheads pointing right */}
            <path d="M22.5 13.5L16 20L22.5 26.5" stroke={`url(#aifPurple-${uid})`} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M29.5 15L24.5 20L29.5 25" stroke={`url(#aifPurple-${uid})`} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M36 16.6L32.6 20L36 23.4" stroke="#a78bfa" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            {!compact && (
              <text
                x="49"
                y="28"
                fill={txtFill}
                fontFamily="Clash Grotesk, Inter, system-ui, sans-serif"
                fontWeight="600"
                fontSize="24"
                letterSpacing="-0.5"
              >
                AI Force
              </text>
            )}
          </svg>
        </span>
      );
    }
    case 'db':
      return (
        <span className={`company-logo company-logo--db ${className}`} style={{ width: size, height: size }} aria-label="Deutsche Bank">
          <SiMark icon={siDeutschebank} size={size * 0.88} color="#7aa8ff" />
        </span>
      );
    case 'keysight':
      /* Keysight signature crimson pulse-waveform mark */
      return (
        <span className={`company-logo company-logo--keysight ${className}`} style={{ width: size, height: size }} aria-label="Keysight Technologies">
          <svg width={size * 0.92} height={size * 0.92} viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect x="2" y="2" width="28" height="28" rx="6" fill="#e90029" fillOpacity="0.16" stroke="#ff3d5c" strokeOpacity="0.55" />
            <path d="M5 18h4l2.2-6 3.1 11 2.9-14 2.4 9 1.9-3H27" stroke="#ff4d6a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      );
    case 'tt': {
      /* Official TT Consultants Pvt. Ltd. SVG (ttconsultants.com/wp-content/uploads/2025/02/TTC-WEB.svg) */
      const h = Math.round(size * 0.95);
      const w = compact ? Math.round(h * 1.48) : Math.round(h * (393 / 90));
      const wordColor = isLight ? '#52525b' : '#e4e4e7';
      const swooshGrey = isLight ? '#9ca3af' : '#d4d4d8';
      const ttRed = '#e12d39';
      return (
        <span
          className={`company-logo company-logo--tt ${className}`}
          style={{ width: w, height: h }}
          aria-label="TT Consultants Pvt. Ltd."
        >
          <svg
            width={w}
            height={h}
            viewBox={compact ? '0 0 134 90.06' : '0 0 393.06 90.06'}
            fill="none"
            aria-hidden="true"
          >
            <path d="M80.91,0c-24.16,11.9-31.38,16.9-36.39,21.38.06,15.85,4.4,44.26,22.76,68.69-3.56-2.22-6.64-5.1-9.27-8.36-13.47-16.7-21.28-41.78-22.58-63.19,1.03-.57,2.06-1.14,3.09-1.71,11.87-6.5,23.18-10.83,36.11-14.91C76.71,1.24,78.79.58,80.9,0M3.35,53.9c-.87-3.05-2.02-9.01-2.18-11.46h0l.16-.14c7.32-6.14,14.61-12.1,22.61-17.29.48,2.95,1.07,5.86,1.76,8.72-8.57,6.33-14.43,11.69-22.35,20.17Z" fill={swooshGrey} fillRule="evenodd" />
            <path d="M.36,41.14c-.35-4.2-.54-7.73-.14-11.38,1.58-1.18,12.83-8.97,26.82-15.55C49.29,3.76,74.18.45,74.18.45c-21.78,6.86-30.2,11.57-40.31,17.2.68,13.15,5.38,43.47,23.24,65.35-24.34-20.4-30.15-47.42-32.03-60.51C16.13,28.07,8.54,34.27.36,41.14" fill={ttRed} fillRule="evenodd" />
            <path d="M130.18,24.22v8.4h-6.48v33.58h-10.92v-33.58h-6.46v-8.4s23.86,0,23.86,0ZM105.7,24.22v8.4h-6.48v33.58h-10.92v-33.58h-6.46v-8.4s23.86,0,23.86,0Z" fill={ttRed} />
            {!compact && (
              <path d="M392.25,42.78h-9.29v-1.86c0-1.59-.09-2.6-.28-3.03-.18-.42-.63-.64-1.35-.64-.59,0-1.03.19-1.33.59-.29.39-.44.97-.44,1.75,0,1.05.08,1.83.22,2.32.15.49.59,1.03,1.33,1.62.73.59,2.24,1.45,4.52,2.57,3.04,1.49,5.03,2.89,5.99,4.21.95,1.32,1.43,3.22,1.43,5.74,0,2.79-.36,4.91-1.09,6.34s-1.95,2.52-3.64,3.3c-1.7.77-3.75,1.15-6.16,1.15-2.66,0-4.94-.42-6.83-1.24-1.89-.83-3.2-1.95-3.91-3.37s-1.07-3.57-1.07-6.44v-1.65h9.29v2.18c0,1.85.12,3.06.36,3.61.23.56.69.83,1.38.83.74,0,1.27-.19,1.56-.56.29-.37.44-1.16.44-2.35,0-1.64-.19-2.67-.56-3.09-.4-.42-2.43-1.64-6.1-3.68-3.08-1.73-4.96-3.3-5.63-4.71-.67-1.4-1.01-3.08-1.01-5.02,0-2.74.36-4.77,1.09-6.08.73-1.3,1.95-2.31,3.7-3.02,1.74-.71,3.75-1.07,6.05-1.07s4.22.29,5.81.86c1.61.59,2.83,1.34,3.68,2.29.86.96,1.38,1.83,1.56,2.65.19.82.27,2.09.27,3.81v1.99h.01ZM365.73,27.21v5.42h2.83v5.44h-2.83v18.41c0,2.27.12,3.53.36,3.79.23.25,1.2.39,2.91.39v5.55h-4.22c-2.39,0-4.09-.1-5.12-.3-1.02-.19-1.91-.66-2.69-1.37s-1.27-1.54-1.45-2.46c-.19-.93-.29-3.1-.29-6.52v-17.48h-2.25v-5.44h2.25v-5.42h10.51l-.01-.01ZM337.57,31.78l-.18,3.17c.75-1.27,1.68-2.22,2.78-2.84,1.1-.63,2.37-.95,3.81-.95,1.8,0,3.27.42,4.41,1.27,1.14.84,1.88,1.91,2.2,3.2.32,1.3.49,3.44.49,6.45v24.12h-10.47v-23.82c0-2.37-.08-3.81-.24-4.34-.15-.51-.59-.78-1.3-.78s-1.21.3-1.4.9c-.19.59-.29,2.18-.29,4.78v23.26h-10.48V31.78h10.67,0ZM312.83,49.83c-1.68,1.23-2.66,2.25-2.92,3.09-.26.83-.4,2.03-.4,3.57,0,1.78.12,2.93.35,3.45s.69.78,1.39.78c.66,0,1.08-.2,1.28-.61.19-.41.3-1.47.3-3.2v-7.08h0ZM309.52,45.12h-9.83v-2.31c0-2.66.31-4.71.92-6.15.62-1.44,1.85-2.73,3.7-3.84,1.85-1.1,4.25-1.65,7.2-1.65,3.55,0,6.21.63,8.01,1.88,1.81,1.26,2.89,2.79,3.25,4.62.36,1.82.54,5.57.54,11.26v17.27h-10.19v-3.06c-.64,1.23-1.47,2.15-2.48,2.76-1.01.62-2.22.92-3.62.92-1.83,0-3.51-.52-5.04-1.54-1.52-1.03-2.29-3.28-2.29-6.75v-2.83c0-2.58.41-4.33,1.22-5.26.81-.94,2.83-2.02,6.04-3.27,3.44-1.36,5.27-2.25,5.52-2.73.24-.47.36-1.41.36-2.85,0-1.8-.14-2.97-.41-3.51-.27-.55-.71-.83-1.34-.83-.71,0-1.15.23-1.32.69-.18.46-.25,1.64-.25,3.57v3.61h.01ZM295.03,27.21v5.42h2.83v5.44h-2.83v18.41c0,2.27.12,3.53.36,3.79.23.25,1.2.39,2.91.39v5.55h-4.22c-2.39,0-4.09-.1-5.12-.3-1.02-.19-1.91-.66-2.69-1.37-.78-.72-1.27-1.54-1.45-2.46-.19-.93-.29-3.1-.29-6.52v-17.48h-2.25v-5.44h2.25v-5.42h10.51l-.01-.01ZM280.21,24.22v41.98h-10.79V24.22h10.79ZM265.67,31.78v34.41h-10.65l.18-2.85c-.73,1.16-1.62,2.03-2.68,2.6-1.07.59-2.29.86-3.67.86-1.57,0-2.89-.28-3.92-.83-1.03-.56-1.8-1.29-2.29-2.2-.49-.92-.8-1.88-.92-2.87-.12-1-.19-2.97-.19-5.93v-23.21h10.48v23.42c0,2.68.08,4.27.25,4.77.16.5.61.75,1.34.75.78,0,1.24-.25,1.38-.78.15-.52.22-2.18.22-5v-23.16h10.48v.02s-.01,0-.01,0ZM238.08,42.78h-9.29v-1.86c0-1.59-.09-2.6-.28-3.03-.18-.42-.63-.64-1.35-.64-.59,0-1.03.19-1.33.59-.29.39-.44.97-.44,1.75,0,1.05.08,1.83.22,2.32.15.49.59,1.03,1.33,1.62.73.59,2.24,1.45,4.52,2.57,3.04,1.49,5.03,2.89,5.99,4.21.95,1.32,1.43,3.22,1.43,5.74,0,2.79-.36,4.91-1.09,6.34s-1.95,2.52-3.64,3.3c-1.7.77-3.75,1.15-6.16,1.15-2.66,0-4.94-.42-6.83-1.24-1.89-.83-3.2-1.95-3.91-3.37s-1.06-3.57-1.06-6.44v-1.65h9.29v2.18c0,1.85.12,3.06.36,3.61.23.56.69.83,1.38.83.74,0,1.27-.19,1.56-.56.29-.37.44-1.16.44-2.35,0-1.64-.19-2.67-.56-3.09-.4-.42-2.43-1.64-6.1-3.68-3.08-1.73-4.96-3.3-5.63-4.71-.67-1.4-1.01-3.08-1.01-5.02,0-2.74.36-4.77,1.09-6.08.73-1.3,1.95-2.31,3.7-3.02,1.74-.71,3.75-1.07,6.05-1.07s4.22.29,5.81.86c1.61.59,2.83,1.34,3.68,2.29.86.96,1.38,1.83,1.56,2.65.19.82.28,2.09.28,3.81v1.99h-.02.01ZM199.57,31.78l-.18,3.17c.75-1.27,1.68-2.22,2.78-2.84,1.1-.63,2.37-.95,3.81-.95,1.8,0,3.27.42,4.41,1.27,1.14.84,1.88,1.91,2.2,3.2.32,1.3.49,3.44.49,6.45v24.12h-10.47v-23.82c0-2.37-.08-3.81-.24-4.34-.15-.51-.59-.78-1.29-.78-.74,0-1.21.3-1.4.9-.19.59-.29,2.18-.29,4.78v23.26h-10.48V31.78h10.66,0ZM174.99,41.29c0-1.77-.1-2.88-.29-3.33-.19-.46-.6-.69-1.22-.69s-1.03.23-1.24.69c-.22.46-.32,1.57-.32,3.33v15.52c0,1.63.11,2.69.32,3.18.2.49.61.74,1.21.74s1.03-.23,1.23-.67c.2-.45.3-1.43.3-2.9v-15.87h.01ZM185.47,43.88v8.43c0,3.09-.16,5.37-.47,6.81s-.97,2.79-2,4.05c-1.02,1.25-2.32,2.18-3.92,2.77-1.61.6-3.44.9-5.51.9-2.32,0-4.28-.25-5.88-.76-1.61-.51-2.86-1.28-3.74-2.31-.9-1.03-1.53-2.27-1.91-3.74-.38-1.46-.56-3.64-.56-6.57v-8.82c0-3.2.35-5.69,1.03-7.49.69-1.8,1.94-3.24,3.74-4.33s4.1-1.64,6.89-1.64c2.35,0,4.37.36,6.05,1.05,1.69.7,3,1.61,3.91,2.73.92,1.13,1.54,2.29,1.88,3.47.33,1.2.5,3.01.5,5.46h-.01v-.01ZM158.16,42.52h-10.92v-7.31c0-2.12-.12-3.45-.36-3.98-.23-.52-.74-.79-1.54-.79-.9,0-1.47.32-1.72.96-.24.65-.36,2.03-.36,4.15v19.5c0,2.05.12,3.37.36,3.99.25.63.79.94,1.64.94s1.34-.31,1.59-.94c.25-.62.38-2.08.38-4.38v-5.26h10.92v1.63c0,4.34-.31,7.42-.92,9.23-.61,1.81-1.98,3.4-4.07,4.77-2.1,1.37-4.69,2.05-7.77,2.05s-5.84-.59-7.91-1.74c-2.07-1.16-3.45-2.76-4.12-4.81-.67-2.05-1.01-5.13-1.01-9.25v-12.26c0-3.03.11-5.3.31-6.81.22-1.51.83-2.97,1.86-4.37s2.45-2.5,4.28-3.31c1.82-.8,3.92-1.2,6.28-1.2,3.22,0,5.87.63,7.97,1.87,2.09,1.25,3.46,2.79,4.12,4.65.66,1.86.98,4.76.98,8.68v3.98h.01v.01Z" fill={wordColor} />
            )}
          </svg>
        </span>
      );
    }
    case 'signify': {
      /* Official Signify Innovations logo (Wikimedia Commons File:Signify_logo.svg, #00e487 -> #1ecbd0) */
      const h = Math.round(size * 0.92);
      const w = compact ? h : Math.round(h * (283.46 / 69));
      return (
        <span
          className={`company-logo company-logo--signify ${className}`}
          style={{ width: w, height: h }}
          aria-label="Signify Innovations Pvt. Ltd."
        >
          <svg
            width={w}
            height={h}
            viewBox={compact ? '0 0 69 69' : '0 0 283.46 69'}
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`signifyGrad-${uid}`} x1="15" y1="75" x2="260" y2="-10" gradientUnits="userSpaceOnUse">
                <stop offset="0.35" stopColor="#00e487" />
                <stop offset="1" stopColor="#1ecbd0" />
              </linearGradient>
              <clipPath id={`signifyClip-${uid}`}>
                <path d="M76,50.47V46a.65.65,0,0,1,.71-.71h9.19v-23H78.47a.62.62,0,0,1-.7-.67v-4.5a.61.61,0,0,1,.7-.68H91.08a.64.64,0,0,1,.71.68V45.3h10.29a.65.65,0,0,1,.71.71v4.46c0,.45-.24.67-.71.67H76.75c-.47,0-.71-.22-.71-.67M94,5.91a4.76,4.76,0,1,0-4.75,4.76A4.75,4.75,0,0,0,94,5.91m63.8,44.84V30.27a8.54,8.54,0,0,1,17.07,0V50.75h0a.63.63,0,0,0,.71.68h4.47a.6.6,0,0,0,.67-.68V30.17h0a14.22,14.22,0,0,0-3.85-9.81,14.72,14.72,0,0,0-10.42-4.2,10.07,10.07,0,0,0-8.65,4.31V17.39a.6.6,0,0,0-.68-.67h-4.45c-.47,0-.71.22-.71.67V50.75a.62.62,0,0,0,.71.68h4.45a.6.6,0,0,0,.68-.68M244.88,4a1.41,1.41,0,0,0-.69-1.41A13.5,13.5,0,0,0,236.66.62c-7.14,0-10.33,5.91-10.33,11.4v4.42h-7.14a.88.88,0,0,0-1,1v3.65a.88.88,0,0,0,1,1h7.14V50.16a.88.88,0,0,0,1,1h3.86a.88.88,0,0,0,1-1V22.05h11.06a.88.88,0,0,0,1-1V17.42a.87.87,0,0,0-1-1H232.16V12c0-3.62,1.83-5.78,4.9-5.78a10.48,10.48,0,0,1,6.39,2.11,1,1,0,0,0,.65.19c.46,0,.78-.4.78-1V4m-55.71,46.5c0,.45.24.67.71.67h25.33c.47,0,.71-.22.71-.67V46a.65.65,0,0,0-.71-.71H204.92V17.11a.64.64,0,0,0-.71-.68H191.6a.62.62,0,0,0-.71.68v4.5a.63.63,0,0,0,.71.67h7.47v23h-9.19a.65.65,0,0,0-.71.71v4.46m18-44.56a4.76,4.76,0,1,0-4.75,4.76,4.75,4.75,0,0,0,4.75-4.76M137,47.22v4.32c0,6.65-3.48,10.32-9.8,10.32-4.79,0-7.71-2-8.69-5.8-.13-.47-.25-.9-1-.9h-3.92a.89.89,0,0,0-1,1c.65,6.76,6.5,11.31,14.56,11.31,9.38,0,15.69-6.27,15.69-15.6V17.16a.62.62,0,0,0-.71-.68h-4.45a.68.68,0,0,0-.68.68v2.9a16.59,16.59,0,0,0-8-4.21.52.52,0,0,0-.63.5V21.6a.51.51,0,0,0,.38.49,12,12,0,0,1,8.43,11.72c0,6.69-5.07,12.12-11.32,12.12s-11.32-5.43-11.32-12.12a12,12,0,0,1,8.14-11.63.53.53,0,0,0,.37-.5V16.32a.52.52,0,0,0-.61-.51c-7.88,1.61-13.83,9-13.83,17.84,0,10,7.63,18.16,17,18.16A16.4,16.4,0,0,0,137,47.24M34.67,51.8c7.93,0,13.47-4.49,13.47-10.91,0-7-6.2-8.65-12-9.62-7.28-1.2-8.28-3.31-8.28-5.4,0-3.24,3.42-4.39,6.34-4.39,4,0,6.39,1.53,7.11,4.53.13.46.25.88,1,.88H46a.88.88,0,0,0,1-.95c0-6-5.17-10-12.86-10-8.33,0-12.12,5.16-12.12,10,0,6,3.12,9,10.78,10.29l.22,0c5.24.93,9,1.6,9,5.37,0,3.2-3.71,4.66-7.16,4.66-4.28,0-6.92-2.06-7.43-5.78-.07-.46-.23-.92-1-.92H22.15a.89.89,0,0,0-1,1c0,6.66,5.54,11.31,13.48,11.31M38.41,0h-.09a1.06,1.06,0,0,0-.84.23.8.8,0,0,0-.22.62V5.32h0a.45.45,0,0,0,.4.48,28.76,28.76,0,1,1-6.12,0,.46.46,0,0,0,.4-.48h0V.86a.8.8,0,0,0-.22-.62A1.06,1.06,0,0,0,30.87,0h-.09a34.6,34.6,0,1,0,7.63,0m224.82,54.1A29.12,29.12,0,0,1,261,59a4.87,4.87,0,0,1-2.19,1.91,3.7,3.7,0,0,1-1.69.41,4.17,4.17,0,0,1-.71-.07,18.47,18.47,0,0,1-2.6-.78,4.14,4.14,0,0,0-1.35-.43.78.78,0,0,0-.82.88v3.85a1.36,1.36,0,0,0,.84,1.32,11.05,11.05,0,0,0,5.12,1.11,9.9,9.9,0,0,0,4.64-1.52,12.3,12.3,0,0,0,3.79-3.72,18.65,18.65,0,0,0,1.33-2.38c.82-1.76,13.38-34.89,16-42h0a1.62,1.62,0,0,0,.08-.56.72.72,0,0,0-.82-.75h-4.2a1,1,0,0,0-1.09.72h0l-9.87,26L257.29,17.15c-.23-.63-.51-.88-1.15-.88h-4.22a.78.78,0,0,0-.83.82,1.18,1.18,0,0,0,.11.49v0h0l13.17,33.53-1.14,3" />
              </clipPath>
            </defs>
            <g clipPath={`url(#signifyClip-${uid})`}>
              <rect width="283.46" height="69" fill={`url(#signifyGrad-${uid})`} />
            </g>
          </svg>
        </span>
      );
    }
    case 'iiituna':
      /* IIIT Una clean collegiate crest */
      return (
        <span className={`company-logo company-logo--edu ${className}`} style={{ width: size, height: size }} aria-label="IIIT Una">
          <svg width={size * 0.94} height={size * 0.94} viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path d="M16 3 27 7.5v8.2c0 6.2-4.6 10.6-11 13.3-6.4-2.7-11-7.1-11-13.3V7.5L16 3Z" fill="#ffba19" fillOpacity="0.18" stroke="#ffba19" strokeWidth="1.5" />
            <text x="16" y="18.5" textAnchor="middle" fill="#ffba19" fontFamily="DM Mono, monospace" fontWeight="700" fontSize="8.5" letterSpacing="0.4">
              IIIT
            </text>
          </svg>
        </span>
      );
    case 'aws':
      return (
        <span className={`company-logo company-logo--aws ${className}`} style={{ width: size * 1.15, height: size * 0.72 }} aria-label="AWS">
          <svg width={size * 1.05} height={size * 0.68} viewBox="0 0 40 24" fill="none" aria-hidden="true">
            <text x="20" y="13" textAnchor="middle" fill={isLight ? '#161513' : '#f5f4ef'} fontFamily="Inter, sans-serif" fontWeight="700" fontSize="12" letterSpacing="-0.4">aws</text>
            <path d="M8 17.2c7.5 4.2 16.5 4.2 24 0" stroke="#ff9900" strokeWidth="2.1" strokeLinecap="round" />
            <path d="M30.4 15.6 33.4 16.9 31.6 19.6" stroke="#ff9900" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      );
    default:
      return null;
  }
}

/* Real brand/tech logo resolver for skills, projects, and connectors */
export function TechLogo({ name, size = 14, tone = 'dark' }) {
  const key = (name || '').toLowerCase();
  const isLight = tone === 'light';

  if (key.includes('python')) return <SiMark icon={siPython} size={size} color={isLight ? '#2b5b84' : '#5aa0df'} />;
  if (key.includes('typescript')) return <SiMark icon={siTypescript} size={size} color={isLight ? '#235a97' : '#60a5fa'} />;
  if (key.includes('javascript')) return <SiMark icon={siJavascript} size={size} color={isLight ? '#b45309' : '#facc15'} />;
  if (key.includes('three') || key.includes('r3f')) return <SiMark icon={siThreedotjs} size={size} color={isLight ? '#0c0c0b' : '#edece7'} />;
  if (key.includes('webgl')) return <SiMark icon={siWebgl} size={size} color={isLight ? '#990000' : '#ff6b6b'} />;
  if (key.includes('fastapi')) return <SiMark icon={siFastapi} size={size} color={isLight ? '#00796b' : '#2dd4bf'} />;
  if (key.includes('node')) return <SiMark icon={siNodedotjs} size={size} color={isLight ? '#2e7d32' : '#4ade80'} />;
  if (key.includes('supabase')) return <SiMark icon={siSupabase} size={size} color={isLight ? '#15803d' : '#3ecf8e'} />;
  if (key.includes('cloudflare')) return <SiMark icon={siCloudflarepages} size={size} color={isLight ? '#ea580c' : '#fb923c'} />;
  if (key.includes('vercel')) return <SiMark icon={siVercel} size={size} color={isLight ? '#0c0c0b' : '#edece7'} />;
  if (key.includes('html')) return <SiMark icon={siHtml5} size={size} color="#E34F26" />;
  if (key.includes('css')) return <SiMark icon={siCss} size={size} color="#38bdf8" />;
  if (key.includes('pytest')) return <SiMark icon={siPytest} size={size} color="#0A9EDC" />;
  if (key.includes('websocket')) return <Radio size={size} style={{ color: isLight ? '#b45309' : '#ffba19' }} />;
  if (key.includes('stockfish') || key.includes('pygame') || key.includes('chess')) return <Gamepad2 size={size} style={{ color: isLight ? '#6d28d9' : '#c084fc' }} />;
  if (key.includes('nasa') || key.includes('ephemer')) return <Globe size={size} style={{ color: isLight ? '#1d4ed8' : '#60a5fa' }} />;
  if (key.includes('c#')) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="brand-logo" aria-hidden="true">
        <path d="M12 2 20.7 7v10L12 22 3.3 17V7L12 2Z" fill={isLight ? '#512BD4' : '#7c4dff'} fillOpacity="0.22" stroke={isLight ? '#512BD4' : '#b794f6'} strokeWidth="1.8" />
        <path d="M14.5 9.6a3.5 3.5 0 1 0 0 4.8" stroke={isLight ? '#512BD4' : '#d6bcfa'} strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (key.includes('.net') || key.includes('asp.net')) return <SiMark icon={siDotnet} size={size} color={isLight ? '#512BD4' : '#9f7aea'} />;
  if (key === 'git') return <SiMark icon={siGit} size={size} color="#F05032" />;
  if (key.includes('docker')) return <SiMark icon={siDocker} size={size} color={isLight ? '#0db7ed' : '#38bdf8'} />;
  if (key.includes('jira')) return <SiMark icon={siJira} size={size} color={isLight ? '#0052CC' : '#4c9aff'} />;
  if (key.includes('confluence')) return <SiMark icon={siConfluence} size={size} color={isLight ? '#0052CC' : '#4c9aff'} />;
  if (key.includes('github')) return <SiMark icon={siGithub} size={size} color={isLight ? '#181717' : '#edece7'} />;
  if (key.includes('bitbucket')) return <SiMark icon={siBitbucket} size={size} color={isLight ? '#0052CC' : '#4c9aff'} />;
  if (key.includes('react')) return <SiMark icon={siReact} size={size} color={isLight ? '#0284c7' : '#61DAFB'} />;
  if (key.includes('java')) return <SiMark icon={siOpenjdk} size={size} color={isLight ? '#b45309' : '#fb923c'} />;
  if (key === 'go' || key.startsWith('go ')) return <SiMark icon={siGo} size={size + 2} color={isLight ? '#007d9c' : '#29c5f6'} />;
  if (key.includes('flask')) return <SiMark icon={siFlask} size={size} color={isLight ? '#0c0c0b' : '#edece7'} />;
  if (key.includes('sqlite')) return <SiMark icon={siSqlite} size={size} color={isLight ? '#003B57' : '#60a5fa'} />;
  if (key.includes('bootstrap')) return <SiMark icon={siBootstrap} size={size} color="#7952B3" />;
  if (key.includes('aws')) return <CompanyLogo id="aws" size={size + 6} tone={tone} />;
  if (key.includes('langchain') || key.includes('agent')) return <SiMark icon={siLangchain} size={size} color={isLight ? '#0f766e' : '#7FC8FF'} />;
  if (key.includes('llm') || key.includes('chatgpt') || key.includes('genai')) return <SiMark icon={siHuggingface} size={size} color={isLight ? '#b45309' : '#ffba19'} />;
  if (key.includes('rag')) return <Layers size={size} style={{ color: isLight ? '#a96f00' : '#ffba19' }} />;
  if (key.includes('vector') || key.includes('database')) return <Database size={size} style={{ color: isLight ? '#0f766e' : '#2dd4bf' }} />;
  if (key.includes('prompt') || key.includes('eval') || key.includes('judge')) return <Sparkles size={size} style={{ color: isLight ? '#a96f00' : '#ffba19' }} />;
  if (key.includes('tool') || key.includes('orchestrat')) return <Workflow size={size} style={{ color: isLight ? '#4f46e5' : '#818cf8' }} />;
  if (key.includes('multi-agent')) return <Brain size={size} style={{ color: isLight ? '#7c3aed' : '#c084fc' }} />;
  if (key.includes('human')) return <Award size={size} style={{ color: isLight ? '#b45309' : '#fbbf24' }} />;
  if (key.includes('distributed') || key.includes('caching')) return <GitBranch size={size} style={{ color: isLight ? '#0f766e' : '#2dd4bf' }} />;
  if (key.includes('physics') || key.includes('anomaly')) return <Cpu size={size} style={{ color: isLight ? '#be123c' : '#fb7185' }} />;
  return <Terminal size={size} style={{ color: isLight ? '#57534e' : '#a8a29e' }} />;
}
