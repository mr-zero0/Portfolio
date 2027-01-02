import React, { useEffect, useRef } from 'react';
import { Glass } from 'open-glass-ui';
import PosterArt from './PosterArt';
import { CompanyLogo, TechLogo } from './Logos';
import { useDialogFocusTrap } from '../utils/useDialogFocusTrap';
import DecryptedText from './reactbits/DecryptedText';
import Magnet from './reactbits/Magnet';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  ExternalLink,
  GitHubIcon,
  Globe,
  Layers,
  Sparkles,
  X,
} from './Icons';

export default function ProjectModal({ item, onClose, onPrev, onNext, positionLabel }) {
  const cardRef = useRef(null);
  const closeBtnRef = useRef(null);

  useDialogFocusTrap(Boolean(item), cardRef, { initialFocusRef: closeBtnRef });

  useEffect(() => {
    if (!item) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && onPrev) onPrev();
      if (e.key === 'ArrowRight' && onNext) onNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose, onPrev, onNext]);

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
          opacity: 0.82,
          rim: 1.45,
          highlight: 1.35,
          lensing: 1.4,
          shadow: 1.5,
        }}
        className="pmodal__card"
        ref={cardRef}
      >
        <div className="pmodal__bar">
          <span className="mono-dim pmodal__bar-meta">
            <Code2 size={13} className="acc" />
            <span className="acc">({item.num})</span> {item.category} · {item.year}
            {positionLabel && <span className="pmodal__pos-pill">{positionLabel}</span>}
          </span>
          <div className="pmodal__bar-actions">
            {onPrev && onNext && (
              <div className="pmodal__nav-group">
                <button type="button" className="pmodal__nav-btn glass-btn-dark" onClick={onPrev} aria-label="Previous project">
                  <ChevronLeft size={14} />
                </button>
                <button type="button" className="pmodal__nav-btn glass-btn-dark" onClick={onNext} aria-label="Next project">
                  <ChevronRight size={14} />
                </button>
              </div>
            )}
            <button ref={closeBtnRef} type="button" className="drawer__close glass-btn-dark" onClick={onClose}>
              <X size={13} />
              <span>CLOSE</span>
            </button>
          </div>
        </div>

        <div className="pmodal__hero">
          <PosterArt item={item} compact />
          {item.liveUrl && (
            <span className="pmodal__live-chip">
              <i className="pmodal__live-dot" />
              <span>LIVE</span>
            </span>
          )}
          <Glass
            as="div"
            tone="dark"
            material="frosted"
            look={{ blur: 1.1, opacity: 0.74, rim: 1.5, lensing: 1.3 }}
            className="pmodal__stat-badge"
          >
            <span className="pmodal__stat-val">{item.stat}</span>
            <span className="pmodal__stat-lbl">{item.statLabel}</span>
          </Glass>
        </div>

        <div className="pmodal__body">
          <div className="pmodal__head-flex">
            <div className="pmodal__title-row">
              {item.companyLogo && <CompanyLogo id={item.companyLogo} size={32} />}
              <h2 className="pmodal__title">
                <DecryptedText key={item.id} text={item.title} animateOn="view" speed={32} maxIterations={5} />
              </h2>
            </div>

            <div className="pmodal__top-links">
              {item.liveUrl && (
                <a href={item.liveUrl} target="_blank" rel="noreferrer" className="btn-accent pmodal__cta-sm">
                  <Globe size={13} />
                  <span>LIVE</span>
                  <ExternalLink size={11} />
                </a>
              )}
              {item.github && (
                <a href={item.github} target="_blank" rel="noreferrer" className="glass-social-chip pmodal__cta-sm-gh">
                  <GitHubIcon size={13} />
                  <span>GITHUB</span>
                  <ExternalLink size={11} />
                </a>
              )}
            </div>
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

          {/* Explainable deep-dive: Problem + How It Works + Architecture */}
          {(item.problem || item.howItWorks?.length > 0) && (
            <div className="pmodal__explain-grid">
              {item.problem && (
                <div className="pmodal__box">
                  <div className="mono-acc pmodal__subhead">01 · THE PROBLEM</div>
                  <p className="pmodal__box-copy">{item.problem}</p>
                </div>
              )}
              {item.howItWorks?.length > 0 && (
                <div className="pmodal__box">
                  <div className="mono-acc pmodal__subhead">02 · HOW IT WORKS</div>
                  <ol className="pmodal__steps">
                    {item.howItWorks.map((step, i) => (
                      <li key={i}>
                        <span className="pmodal__step-num">{i + 1}</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          )}

          {item.architecture && (
            <div className="pmodal__arch-pill">
              <Layers size={13} className="acc" />
              <span className="mono-dim">ARCHITECTURE:</span>
              <span className="pmodal__arch-txt">{item.architecture}</span>
            </div>
          )}

          <div className="pmodal__section">
            <div className="mono-dim pmodal__subhead">03 · KEY HIGHLIGHTS</div>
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
                    <span>OPEN LIVE APP</span>
                    <ExternalLink size={12} />
                  </a>
                </Magnet>
              )}
              {item.github ? (
                <Magnet padding={20} magnetStrength={4}>
                  <a
                    href={item.github}
                    target="_blank"
                    rel="noreferrer"
                    className={item.liveUrl ? 'glass-social-chip glass-social-chip--acc pmodal__cta-sec' : 'btn-accent pmodal__cta'}
                  >
                    <GitHubIcon size={14} />
                    <span>VIEW ON GITHUB</span>
                    <ExternalLink size={12} />
                  </a>
                </Magnet>
              ) : (
                !item.liveUrl && <span className="mono-dim">CLIENT ENGAGEMENT · {item.url}</span>
              )}
            </div>
          </div>
        </div>
      </Glass>
    </div>
  );
}
