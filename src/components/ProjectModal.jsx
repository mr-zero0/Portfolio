import React, { useEffect } from 'react';
import PosterArt from './PosterArt';
import SpotlightCard from './reactbits/SpotlightCard';
import DecryptedText from './reactbits/DecryptedText';
import Magnet from './reactbits/Magnet';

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
      <SpotlightCard
        className="pmodal__card"
        spotlightColor="rgba(255, 186, 25, 0.14)"
        borderGlow={0.5}
        intensity={0.2}
        theme="dark"
      >
        <div className="pmodal__bar">
          <span className="mono-dim">
            <span className="acc">({item.num})</span> {item.category} · {item.year}
          </span>
          <button type="button" className="drawer__close" onClick={onClose}>
            CLOSE ×
          </button>
        </div>

        <div className="pmodal__hero">
          <PosterArt item={item} compact />
          <div className="pmodal__stat-badge">
            <span className="pmodal__stat-val">{item.stat}</span>
            <span className="pmodal__stat-lbl">{item.statLabel}</span>
          </div>
        </div>

        <div className="pmodal__body">
          <h2 className="pmodal__title">
            <DecryptedText text={item.title} animateOn="view" speed={36} maxIterations={7} />
          </h2>
          <p className="pmodal__summary">{item.summary}</p>

          {item.impact?.length > 0 && (
            <div className="pmodal__impacts">
              {item.impact.map((imp) => (
                <span key={imp} className="pmodal__impact-pill">{imp}</span>
              ))}
            </div>
          )}

          <div className="pmodal__section">
            <div className="mono-dim pmodal__subhead">KEY DETAILS</div>
            <ul className="pmodal__bullets">
              {item.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </div>

          <div className="pmodal__footer">
            <div className="pmodal__tech">
              {item.tech.map((t) => (
                <span key={t} className="pmodal__tag">{t}</span>
              ))}
            </div>
            {item.github ? (
              <Magnet padding={24} magnetStrength={4}>
                <a href={item.github} target="_blank" rel="noreferrer" className="btn-accent pmodal__cta">
                  VIEW ON GITHUB ↗
                </a>
              </Magnet>
            ) : (
              <span className="mono-dim">ENTERPRISE ENGAGEMENT · {item.url}</span>
            )}
          </div>
        </div>
      </SpotlightCard>
    </div>
  );
}
