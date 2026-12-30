import React from 'react';
import { Glass } from 'open-glass-ui';
import { EXPERIENCE } from '../data/portfolio';
import { CompanyLogo, TechLogo } from './Logos';
import { Briefcase, Calendar, CheckCircle2, MapPin, Sparkles } from './Icons';

/* Flatten résumé engagements into ordered interactive slots so scroll & click stay synced */
export const FLAT_EXPERIENCE = EXPERIENCE.flatMap((emp) =>
  emp.engagements.map((eng) => ({
    ...eng,
    company: emp.company,
    companyLogoId: emp.logoId,
    role: emp.title,
    location: emp.location,
    companyDates: emp.dates,
    accent: emp.accent,
  }))
);

export default function ExperienceSection({ activeIdx, onSelect }) {
  const active = FLAT_EXPERIENCE[activeIdx] || FLAT_EXPERIENCE[0];

  return (
    <div className="exp-wrap">
      <div className="exp-head-row">
        <div>
          <span className="mono-dim"><Briefcase size={11} className="acc" /> (02) PROFESSIONAL EXPERIENCE</span>
          <h2 className="exp-head">Where I’ve shipped.</h2>
        </div>
        <div className="exp-employers" aria-label="Companies worked with">
          <span className="mono-dim hide-sm">ORGANIZATIONS</span>
          <div className="exp-logo-strip">
            <span className="exp-logo-pill" title="HCLTech"><CompanyLogo id="hcl" size={16} /></span>
            <span className="exp-logo-pill" title="HCLTech AI Force"><CompanyLogo id="aiforce" size={16} /></span>
            <span className="exp-logo-pill" title="Deutsche Bank"><CompanyLogo id="db" size={17} /></span>
            <span className="exp-logo-pill" title="Keysight Technologies"><CompanyLogo id="keysight" size={17} /></span>
            <span className="exp-logo-pill" title="TT Consultants Pvt. Ltd."><CompanyLogo id="tt" size={16} compact /></span>
            <span className="exp-logo-pill" title="Signify Innovations Pvt. Ltd."><CompanyLogo id="signify" size={16} compact /></span>
          </div>
        </div>
      </div>

      <div className="exp-grid">
        {/* Left interactive timeline rail with real company logos */}
        <div className="exp-rail" role="tablist" aria-label="Experience timeline">
          {FLAT_EXPERIENCE.map((item, idx) => {
            const isSel = idx === activeIdx;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSel}
                className={`exp-tab ${isSel ? 'is-active' : ''}`}
                onClick={() => onSelect(idx)}
              >
                <CompanyLogo id={item.logoId} size={22} compact />
                <div className="exp-tab__meta">
                  <span className="exp-tab__name">{item.client}</span>
                  <span className="exp-tab__sub">{item.sub}</span>
                </div>
                <span className="exp-tab__date mono-dim">{item.dates}</span>
              </button>
            );
          })}
        </div>

        {/* Right frosted liquid glass dossier */}
        <Glass
          key={active.id}
          as="article"
          tone="dark"
          material="frosted"
          interactive
          look={{ blur: 1.25, opacity: 0.62, rim: 1.35, lensing: 1.25, shadow: 1.2 }}
          className="exp-card"
        >
          <div className="exp-card__top">
            <div className="exp-card__brand">
              <CompanyLogo id={active.logoId} size={active.logoId === 'tt' || active.logoId === 'signify' ? 28 : 34} />
              {active.companyLogoId !== active.logoId && (
                <>
                  <span className="exp-card__via mono-dim">VIA</span>
                  <CompanyLogo id={active.companyLogoId} size={20} />
                  {active.id === 'db-compliance' && <CompanyLogo id="aiforce" size={20} />}
                </>
              )}
              <div className="exp-card__titles">
                <h3 className="exp-card__client">{active.client}</h3>
                <div className="exp-card__role">{active.sub} · {active.role}</div>
              </div>
            </div>

            <div className="exp-card__badges">
              <span className="exp-meta-chip"><Calendar size={11} className="acc" /> {active.dates}</span>
              <span className="exp-meta-chip"><MapPin size={11} className="acc" /> {active.location}</span>
            </div>
          </div>

          {active.impact?.length > 0 && (
            <div className="exp-card__impacts">
              {active.impact.map((imp, i) => (
                <span key={imp} className="exp-impact-pill" style={{ '--i': i }}>
                  <Sparkles size={11} />
                  {imp}
                </span>
              ))}
            </div>
          )}

          <ul className="exp-card__bullets">
            {active.bullets.map((b, i) => (
              <li key={i} style={{ '--i': i }}>
                <CheckCircle2 size={14} className="exp-li-ico" />
                <span>{b}</span>
              </li>
            ))}
          </ul>

          {active.tech?.length > 0 && (
            <div className="exp-card__tech">
              {active.tech.map((t) => (
                <span key={t} className="exp-tech-pill">
                  <TechLogo name={t} size={13} tone="dark" />
                  <span>{t}</span>
                </span>
              ))}
            </div>
          )}
        </Glass>
      </div>
    </div>
  );
}
