import React, { useState } from 'react';
import { Glass } from 'open-glass-ui';
import { NAV_ITEMS, PROFILE } from '../data/portfolio';
import { animateArrow, resetArrow, scrambleText } from '../utils/scramble';
import { CompanyLogo } from './Logos';
import {
  ArrowUp,
  Briefcase,
  Code2,
  FileText,
  GraduationCap,
  HelpCircle,
  Layers,
  Mail,
  Menu,
  MessageSquare,
  User,
  X,
} from './Icons';

const NAV_ICONS = {
  experience: Briefcase,
  work: Code2,
  stack: Layers,
  about: GraduationCap,
  faq: HelpCircle,
  contact: Mail,
};

function ScrambleLink({ label, arrow, icon: Icon, onClick, href, external, className = '', accent = false }) {
  const txtRef = React.useRef(null);
  const arrRef = React.useRef(null);

  const onEnter = () => {
    scrambleText(txtRef.current, { text: label });
    if (arrRef.current && arrow) animateArrow(arrRef.current, arrow);
  };
  const onLeave = () => {
    if (arrRef.current) resetArrow(arrRef.current);
  };

  const inner = (
    <>
      {Icon && <Icon size={12} className="tb-ico" />}
      <span ref={txtRef}>{label}</span>
      {arrow && (
        <span ref={arrRef} className="sk-arrow" aria-hidden="true">
          {arrow}
        </span>
      )}
    </>
  );

  const cls = `tb-link ${accent ? 'tb-link--accent' : ''} ${className}`;

  if (href) {
    return (
      <a
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noreferrer' : undefined}
        className={cls}
        onPointerEnter={onEnter}
        onPointerLeave={onLeave}
        onClick={onClick}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={cls}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      onClick={onClick}
    >
      {inner}
    </button>
  );
}

export default function TopBar({ lightMode, isFooter, visible, activeId, onJump, onOpenDrawer }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const tone = lightMode ? 'light' : 'dark';

  const go = (id) => {
    setMenuOpen(false);
    onJump(id);
  };

  return (
    <>
      <header
        className={`tb ${visible ? 'is-visible' : ''} ${lightMode ? 'tb--ink' : ''} ${isFooter ? 'tb--footer' : ''}`}
      >
        <Glass
          as="div"
          tone={tone}
          material="frosted"
          interactive
          look={{
            blur: 1.25,
            opacity: lightMode ? 0.72 : 0.62,
            rim: 1.35,
            highlight: 1.2,
            lensing: 1.35,
            shadow: 0.75,
          }}
          className="tb-glass-shell"
        >
          {isFooter ? (
            <div className="tb-grid tb-grid--footer">
              <div className="tb-col">
                <button type="button" className="tb-brand" onClick={() => go('hero')}>
                  <span className="tb-strong">{PROFILE.name.toUpperCase()}</span>
                  <span className="tb-dim">{PROFILE.title.toUpperCase()}</span>
                </button>
              </div>
              <div className="tb-col tb-col--right">
                <button type="button" className="tb-pill-btn" onClick={() => go('hero')}>
                  <ArrowUp size={13} />
                  <span>BACK TO TOP</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="tb-grid">
              <div className="tb-col">
                <button type="button" className="tb-brand" onClick={() => go('hero')}>
                  <span className="tb-strong">{PROFILE.name.toUpperCase()}</span>
                  <span className="tb-dim">{PROFILE.title.toUpperCase()}</span>
                </button>
              </div>

              <div className="tb-col tb-col--mid1">
                <div className="tb-meta tb-dim">
                  <Code2 size={11} className="tb-ico" /> GENAI &amp; AGENTIC AI · ENTERPRISE BANKING
                </div>
                <nav className="tb-nav" aria-label="Primary">
                  {NAV_ITEMS.map((item) => {
                    const Icon = NAV_ICONS[item.target];
                    return (
                      <ScrambleLink
                        key={item.target}
                        icon={Icon}
                        label={item.label.toUpperCase()}
                        className={activeId === item.target ? 'is-active' : ''}
                        onClick={() => go(item.target)}
                      />
                    );
                  })}
                </nav>
              </div>

              <div className="tb-col tb-col--mid2">
                <div className="tb-meta tb-strong tb-logos-row">
                  <CompanyLogo id="hcl" size={16} />
                  <span>·</span>
                  <CompanyLogo id="db" size={15} />
                  <span>HCLTECH · DEUTSCHE BANK</span>
                </div>
                <div className="tb-meta tb-dim">5+ YRS SOFTWARE &amp; AI ENG.</div>
              </div>

              <div className="tb-col tb-col--right tb-col--actions">
                <button type="button" className="tb-pill-cta" onClick={onOpenDrawer}>
                  <MessageSquare size={12} />
                  <span>LET’S TALK →</span>
                </button>
              </div>

              <button
                type="button"
                className="tb-menu-btn"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
              >
                {menuOpen ? <X size={14} /> : <Menu size={14} />}
                <span>{menuOpen ? 'CLOSE' : 'MENU'}</span>
              </button>
            </div>
          )}
        </Glass>
      </header>

      {/* Mobile full-screen clip-path menu */}
      <div className={`tb-sheet ${menuOpen ? 'is-open' : ''}`} aria-hidden={!menuOpen}>
        <nav className="tb-sheet__nav" aria-label="Mobile">
          {NAV_ITEMS.map((item, i) => {
            const Icon = NAV_ICONS[item.target];
            return (
              <button
                key={item.target}
                type="button"
                className="tb-sheet__row"
                style={{ transitionDelay: `${60 + i * 35}ms` }}
                onClick={() => go(item.target)}
              >
                <span className="tb-sheet__num">0{i + 1}</span>
                {Icon && <Icon size={20} className="acc" />}
                <span className="tb-sheet__lbl">{item.label}</span>
                <span className="tb-sheet__arr">→</span>
              </button>
            );
          })}
        </nav>
        <div className="tb-sheet__foot">
          <button
            type="button"
            className="btn-accent"
            onClick={() => {
              setMenuOpen(false);
              onOpenDrawer();
            }}
          >
            <MessageSquare size={14} />
            LET’S TALK →
          </button>
          <a href={PROFILE.resume} target="_blank" rel="noreferrer" className="tb-sheet__sub">
            <FileText size={13} /> DOWNLOAD RÉSUMÉ ↗
          </a>
        </div>
      </div>
    </>
  );
}
