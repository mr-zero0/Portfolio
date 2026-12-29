import React, { useEffect } from 'react';
import { Glass } from 'open-glass-ui';
import PosterArt from './PosterArt';
import { CompanyLogo, TechLogo } from './Logos';
import DecryptedText from './reactbits/DecryptedText';
import Magnet from './reactbits/Magnet';
import { CheckCircle2, Code2, ExternalLink, GitHubIcon, Globe, Sparkles, X } from './Icons';

export default function ProjectModal({ item, onClose }) {
  useEffect(() => {
    if (!item) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div className="pmodal is-open" role="dialog" aria-modal="true" aria-label={item.title}>
      <div className="pmodal__backdrop" onClick={onClose} />
      <Glass
        as="div"
        tone="dark"
        material="frosted"
        look={{
          blur: 1.5,
          opacity: 0.78,
          rim: 1.45,
          highlight: 1.35,
          lensing: 1.45,
          shadow: 1.5,
        }}
        className="pmodal__card"
      >
        <div className="pmodal__bar">
          <span className="mono-dim pmodal__bar-meta">
            <Code2 size={13} className="acc" />
            <span className="acc">({item.num})</span> {item.category} · {item.year}
          </span>
          <button type="button" className="drawer__close glass-btn-dark" onClick={onClose}>
            <X size={13} />
            <span>CLOSE</span>
          </button>
        </div>

        <div className="pmodal__hero">
          <PosterArt item={item} compact />
          <Glass
            as="div"
            tone="dark"
            material="frosted"
            look={{ blur: 1.1, opacity: 0.72, rim: 1.5, lensing: 1.3 }}
            className="pmodal__stat-badge"
          >
            <span className="pmodal__stat-val">{item.stat}</span>
            <span className="pmodal__stat-lbl">{item.statLabel}</span>
          </Glass>
        </div>

        <div className="pmodal__body">
          <div className="pmodal__title-row">
            {item.companyLogo && <CompanyLogo id={item.companyLogo} size={32} />}
            <h2 className="pmodal__title">
              <DecryptedText text={item.title} animateOn="view" speed={36} maxIterations={7} />
            </h2>
          </div>
          <p className="pmodal__summary">{item.summary}</p>

          {item.impact?.length > 0 && (
            <div className="pmodal__impacts">
              {item.impact.map((imp) => (
                <span key={imp} className="pmodal__impact-pill">
                  <Sparkles size={11} />
                  {imp}
                </span>
              ))}
            </div>
          )}

          <div className="pmodal__section">
            <div className="mono-dim pmodal__subhead">KEY DETAILS</div>
            <ul className="pmodal__bullets">
              {item.bullets.map((b, i) => (
                <li key={i}>
                  <CheckCircle2 size={14} className="pmodal__li-ico" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pmodal__footer">
            <div className="pmodal__tech">
              {item.tech.map((t) => (
                <span key={t} className="pmodal__tag">
                  <TechLogo name={t} size={13} tone="dark" />
                  <span>{t}</span>
                </span>
              ))}
            </div>
            <div className="pmodal__links">
              {item.liveUrl && (
                <Magnet padding={20} magnetStrength={4}>
                  <a href={item.liveUrl} target="_blank" rel="noreferrer" className="btn-accent pmodal__cta">
                    <Globe size={14} />
                    <span>LIVE DEMO</span>
                    <ExternalLink size={12} />
                  </a>
                </Magnet>
              )}
              {item.github ? (
                <Magnet padding={20} magnetStrength={4}>
                  <a href={item.github} target="_blank" rel="noreferrer" className={item.liveUrl ? 'glass-social-chip glass-social-chip--acc pmodal__cta-sec' : 'btn-accent pmodal__cta'}>
                    <GitHubIcon size={14} />
                    <span>VIEW ON GITHUB</span>
                    <ExternalLink size={12} />
                  </a>
                </Magnet>
              ) : (
                !item.liveUrl && <span className="mono-dim">ENTERPRISE ENGAGEMENT · {item.url}</span>
              )}
            </div>
          </div>
        </div>
      </Glass>
    </div>
  );
}
