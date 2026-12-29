import React, { useState } from 'react';
import { NAV_ITEMS, PROFILE } from '../data/portfolio';
import { animateArrow, resetArrow, scrambleText } from '../utils/scramble';

function ScrambleLink({ label, arrow, onClick, href, external, className = '', accent = false }) {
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

  const go = (id) => {
    setMenuOpen(false);
    onJump(id);
  };

  return (
    <>
      <header
        className={`tb ${visible ? 'is-visible' : ''} ${lightMode ? 'tb--ink' : ''} ${isFooter ? 'tb--footer' : ''}`}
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
              <ScrambleLink label="BACK TO TOP" arrow="↑" onClick={() => go('hero')} />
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
              <div className="tb-meta tb-dim">GENAI &amp; AGENTIC AI SYSTEMS.</div>
              <div className="tb-meta tb-dim">ENTERPRISE BANKING WORKFLOWS.</div>
              <nav className="tb-nav" aria-label="Primary">
                {NAV_ITEMS.map((item) => (
                  <ScrambleLink
                    key={item.target}
                    label={item.label.toUpperCase()}
                    className={activeId === item.target ? 'is-active' : ''}
                    onClick={() => go(item.target)}
                  />
                ))}
              </nav>
            </div>

            <div className="tb-col tb-col--mid2">
              <div className="tb-meta tb-strong">HCLTECH · DEUTSCHE BANK</div>
              <div className="tb-meta tb-dim">5+ YRS SOFTWARE &amp; AI ENG.</div>
            </div>

            <div className="tb-col tb-col--right">
              <ScrambleLink label="LET’S TALK" arrow="→" accent onClick={onOpenDrawer} />
              <ScrambleLink
                label="GITHUB PROFILE"
                arrow="↗"
                href={PROFILE.github}
                external
                className="tb-dim"
              />
            </div>

            <button
              type="button"
              className="tb-menu-btn"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? 'CLOSE ×' : 'MENU ↓'}
            </button>
          </div>
        )}
      </header>

      {/* Mobile full-screen clip-path menu */}
      <div className={`tb-sheet ${menuOpen ? 'is-open' : ''}`} aria-hidden={!menuOpen}>
        <nav className="tb-sheet__nav" aria-label="Mobile">
          {NAV_ITEMS.map((item, i) => (
            <button
              key={item.target}
              type="button"
              className="tb-sheet__row"
              style={{ transitionDelay: `${60 + i * 35}ms` }}
              onClick={() => go(item.target)}
            >
              <span className="tb-sheet__num">0{i + 1}</span>
              <span className="tb-sheet__lbl">{item.label}</span>
              <span className="tb-sheet__arr">→</span>
            </button>
          ))}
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
            LET’S TALK →
          </button>
          <a href={PROFILE.resume} target="_blank" rel="noreferrer" className="tb-sheet__sub">
            DOWNLOAD RÉSUMÉ ↗
          </a>
        </div>
      </div>
    </>
  );
}
