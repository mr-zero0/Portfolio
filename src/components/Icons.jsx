import React from 'react';
export {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Award,
  Briefcase,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Compass,
  Copy,
  Cpu,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Gamepad2,
  GitBranch,
  Globe,
  GraduationCap,
  HeartPulse,
  HelpCircle,
  Layers,
  Layers3,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Network,
  Phone,
  Play,
  Plug,
  Rocket,
  Send,
  Sparkles,
  Terminal,
  TrendingUp,
  User,
  X,
} from 'lucide-react';

/* Authentic crisp brand vector icons */
export function GitHubIcon({ size = 14, className = '', ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`brand-icon ${className}`}
      aria-hidden="true"
      {...props}
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

export function LinkedInIcon({ size = 14, className = '', ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`brand-icon ${className}`}
      aria-hidden="true"
      {...props}
    >
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.95v5.66H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.23 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.46c.98 0 1.77-.77 1.77-1.72V1.72C24 .77 23.21 0 22.23 0Z" />
    </svg>
  );
}

export function GmailIcon({ size = 14, color = true, className = '', ...props }) {
  if (!color) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        className={`brand-icon ${className}`}
        aria-hidden="true"
        {...props}
      >
        <path d="M20 4H4C2.9 4 2 4.9 2 6v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z" />
      </svg>
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={`brand-icon ${className}`}
      aria-hidden="true"
      {...props}
    >
      <path d="M2 6.8V18a2 2 0 0 0 2 2h2.2V10.5L12 14.8l5.8-4.3V20H20a2 2 0 0 0 2-2V6.8a2.3 2.3 0 0 0-3.68-1.84L12 9.7 5.68 4.96A2.3 2.3 0 0 0 2 6.8Z" fill="#EA4335" />
      <path d="M2 6.8V18a2 2 0 0 0 2 2h2.2V10.5L2 6.8Z" fill="#4285F4" />
      <path d="M22 6.8V18a2 2 0 0 1-2 2h-2.2V10.5L22 6.8Z" fill="#34A853" />
      <path d="M17.8 10.5 22 6.8a2.3 2.3 0 0 0-3.68-1.84L12 9.7l5.8.8Z" fill="#FBBC05" />
    </svg>
  );
}

export function HackerEarthIcon({ size = 14, className = '', ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`brand-icon ${className}`}
      aria-hidden="true"
      {...props}
    >
      <path d="M12 1C5.93 1 1 5.93 1 12s4.93 11 11 11 11-4.93 11-11S18.07 1 12 1Zm3.82 16.03h-2.16v-4.26h-3.32v4.26H8.18V6.97h2.16v3.94h3.32V6.97h2.16v10.06Z" />
    </svg>
  );
}
