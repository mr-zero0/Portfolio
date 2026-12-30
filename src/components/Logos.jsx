import React from 'react';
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
  siHcl,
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

/* Official & crisp vector brand marks for every company & school on the résumé */
export function CompanyLogo({ id, size = 28, tone = 'dark', className = '' }) {
  const isLight = tone === 'light';
  switch (id) {
    case 'hcl':
      return (
        <span className={`company-logo company-logo--hcl ${className}`} style={{ width: size * 1.45, height: size }}>
          <SiMark icon={siHcl} size={size * 1.25} color="#4db2ff" />
        </span>
      );
    case 'db':
      return (
        <span className={`company-logo company-logo--db ${className}`} style={{ width: size, height: size }}>
          <SiMark icon={siDeutschebank} size={size * 0.88} color="#7aa8ff" />
        </span>
      );
    case 'keysight':
      /* Keysight signature crimson pulse-waveform mark */
      return (
        <span className={`company-logo company-logo--keysight ${className}`} style={{ width: size, height: size }}>
          <svg width={size * 0.92} height={size * 0.92} viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect x="2" y="2" width="28" height="28" rx="6" fill="#e90029" fillOpacity="0.16" stroke="#ff3d5c" strokeOpacity="0.55" />
            <path d="M5 18h4l2.2-6 3.1 11 2.9-14 2.4 9 1.9-3H27" stroke="#ff4d6a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      );
    case 'tt':
      /* TT Consultants monogram crest */
      return (
        <span className={`company-logo company-logo--tt ${className}`} style={{ width: size, height: size }}>
          <svg width={size * 0.92} height={size * 0.92} viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect x="2" y="2" width="28" height="28" rx="6" fill="#7c3aed" fillOpacity="0.2" stroke="#a78bfa" strokeOpacity="0.55" />
            <text x="16" y="20.5" textAnchor="middle" fill="#c4b5fd" fontFamily="DM Mono, monospace" fontWeight="700" fontSize="12" letterSpacing="-0.5">
              TT
            </text>
          </svg>
        </span>
      );
    case 'signify':
      /* Signify / Philips Innovations iconic dot-spark diamond mark */
      return (
        <span className={`company-logo company-logo--signify ${className}`} style={{ width: size, height: size }}>
          <svg width={size * 0.92} height={size * 0.92} viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect x="2" y="2" width="28" height="28" rx="6" fill="#00b4d8" fillOpacity="0.16" stroke="#38d9f5" strokeOpacity="0.55" />
            <circle cx="16" cy="10" r="2.2" fill="#00e676" />
            <circle cx="10" cy="16" r="2.2" fill="#38d9f5" />
            <circle cx="22" cy="16" r="2.2" fill="#38d9f5" />
            <circle cx="16" cy="22" r="2.2" fill="#7dd3fc" />
            <circle cx="16" cy="16" r="3" fill="#00e676" />
          </svg>
        </span>
      );
    case 'iiituna':
      /* IIIT Una clean collegiate crest */
      return (
        <span className={`company-logo company-logo--edu ${className}`} style={{ width: size, height: size }}>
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
        <span className={`company-logo company-logo--aws ${className}`} style={{ width: size * 1.15, height: size * 0.72 }}>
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
