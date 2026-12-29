import React, { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/portfolio';
import { scrambleReveal } from '../utils/scramble';
import DecryptedText from './reactbits/DecryptedText';
import Magnet from './reactbits/Magnet';

const TOPICS = ['Forward Deployed Role', 'Agentic AI / GenAI', 'Enterprise Integration', 'Legacy Migration', 'Just saying hi'];

export default function ContactDrawer({ open, onClose }) {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | sent
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const cancels = [];
    if (panelRef.current) {
      panelRef.current.querySelectorAll('[data-scramble]').forEach((el, idx) => {
        cancels.push(scrambleReveal(el, 220 + idx * 45));
      });
    }
    return () => {
      window.removeEventListener('keydown', onKey);
      cancels.forEach((fn) => fn());
    };
  }, [open, onClose]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const subj = encodeURIComponent(`[Portfolio] ${topic} — ${name || 'Inquiry'}`);
    const body = encodeURIComponent(`From: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`);
    setStatus('sent');
    window.location.href = `mailto:${PROFILE.email}?subject=${subj}&body=${body}`;
  };

  return (
    <div className={`drawer ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <div className="drawer__backdrop" onClick={onClose} />
      <aside
        ref={panelRef}
        className="drawer__sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Start a conversation"
      >
        <div className="drawer__sweep" aria-hidden="true" />
        <div className="drawer__inner">
          <div className="drawer__top">
            <span className="mono-dim" data-scramble>(07) START A CONVERSATION</span>
            <button type="button" className="drawer__close" onClick={onClose}>
              CLOSE ×
            </button>
          </div>

          <h2 className="drawer__head">
            {open ? (
              <DecryptedText
                text="Let’s talk."
                animateOn="view"
                speed={42}
                maxIterations={8}
                characters="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*"
              />
            ) : (
              'Let’s talk.'
            )}
          </h2>
          <p className="drawer__note">
            Tell me about your team, problem, or role. No backend here — submitting opens your mail app prefilled to {PROFILE.email}, or copy the address directly below.
          </p>

          <form className="drawer__form" onSubmit={handleSubmit}>
            <div className="drawer__field">
              <label className="drawer__label">
                <span className="acc">01</span> TOPIC
              </label>
              <div className="drawer__chips">
                {TOPICS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`drawer__chip ${topic === t ? 'is-selected' : ''}`}
                    onClick={() => setTopic(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="drawer__row">
              <div className="drawer__field">
                <label className="drawer__label" htmlFor="dr-name">
                  <span className="acc">02</span> YOUR NAME
                </label>
                <input
                  id="dr-name"
                  className="drawer__input"
                  type="text"
                  required
                  placeholder="Alex Rivera"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="drawer__field">
                <label className="drawer__label" htmlFor="dr-email">
                  <span className="acc">03</span> EMAIL
                </label>
                <input
                  id="dr-email"
                  className="drawer__input"
                  type="email"
                  required
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="drawer__field">
              <label className="drawer__label" htmlFor="dr-msg">
                <span className="acc">04</span> CONTEXT
              </label>
              <textarea
                id="dr-msg"
                className="drawer__input drawer__textarea"
                rows={4}
                required
                placeholder="Share a quick brief on the workflow, team, or role..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            <Magnet padding={36} magnetStrength={4} wrapperClassName="drawer__submit-wrap">
              <button type="submit" className="btn-accent drawer__submit">
                {status === 'sent' ? 'OPENING MAIL APP…' : 'SEND MESSAGE →'}
              </button>
            </Magnet>
          </form>

          <div className="drawer__alt">
            <div className="mono-dim" data-scramble>DIRECT CHANNELS</div>
            <div className="drawer__alt-links">
              <button type="button" className="drawer__alt-btn" onClick={copyEmail}>
                {copied ? 'COPIED ✓' : PROFILE.email}
              </button>
              <a href={`tel:${PROFILE.phone}`} className="drawer__alt-btn">
                {PROFILE.phone} ↗
              </a>
              <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="drawer__alt-btn">
                LINKEDIN ↗
              </a>
              <a href={PROFILE.resume} target="_blank" rel="noreferrer" className="drawer__alt-btn">
                RÉSUMÉ PDF ↗
              </a>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
