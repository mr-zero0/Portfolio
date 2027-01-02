import React, { useEffect, useRef, useState } from 'react';
import { Glass } from 'open-glass-ui';
import { PROFILE } from '../data/portfolio';
import { scrambleReveal } from '../utils/scramble';
import { useDialogFocusTrap } from '../utils/useDialogFocusTrap';
import DecryptedText from './reactbits/DecryptedText';
import Magnet from './reactbits/Magnet';
import MaskedPhone from './MaskedPhone';
import {
  Briefcase,
  Check,
  Copy,
  Cpu,
  FileText,
  GitHubIcon,
  GmailIcon,
  LinkedInIcon,
  MessageSquare,
  Plug,
  Rocket,
  Send,
  X,
} from './Icons';

const TOPICS = [
  { label: 'Forward Deployed Role', icon: Briefcase },
  { label: 'Agentic AI / GenAI', icon: Cpu },
  { label: 'Enterprise Integration', icon: Plug },
  { label: 'Legacy Migration', icon: Rocket },
  { label: 'Just saying hi', icon: MessageSquare },
];

export default function ContactDrawer({ open, onClose }) {
  const [topic, setTopic] = useState(TOPICS[0].label);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | fallback | error
  const [statusNote, setStatusNote] = useState('');
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);
  const copyTimerRef = useRef(0);

  useDialogFocusTrap(open, panelRef, { initialFocusRef: closeBtnRef });

  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);

  useEffect(() => {
    if (!open) {
      setStatus('idle');
      setStatusNote('');
      return undefined;
    }
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const cancels = [];
    if (panelRef.current) {
      panelRef.current.querySelectorAll('[data-scramble]').forEach((el, idx) => {
        cancels.push(scrambleReveal(el, 200 + idx * 45));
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
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const openMailtoFallback = () => {
    const subj = encodeURIComponent(`[Portfolio] ${topic} — ${name || 'Inquiry'}`);
    const body = encodeURIComponent(`From: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`);
    setStatus('fallback');
    setStatusNote(`Opening your mail app prefilled to ${PROFILE.email} — or copy the address below.`);
    window.location.href = `mailto:${PROFILE.email}?subject=${subj}&body=${body}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    setStatusNote('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, topic, message, website }),
      });
      let data = null;
      try { data = await res.json(); } catch { data = null; }
      if (res.ok && data?.ok) {
        setStatus('sent');
        setStatusNote('Message sent — thanks for reaching out. I’ll reply directly.');
        setName('');
        setEmail('');
        setMessage('');
        setWebsite('');
        return;
      }
      if (res.status === 400 && data?.error) {
        setStatus('error');
        setStatusNote(data.error);
        return;
      }
      // 501 (not configured yet / local static server) or upstream error -> graceful mailto fallback
      openMailtoFallback();
    } catch {
      openMailtoFallback();
    }
  };

  return (
    <div className={`drawer ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <div className="drawer__backdrop" onClick={onClose} />
      <Glass
        as="aside"
        tone="light"
        material="frosted"
        look={{
          blur: 1.6,
          opacity: 1.28,
          rim: 1.45,
          highlight: 1.4,
          lensing: 1.35,
          shadow: 1.35,
        }}
        style={{ '--ogui-glass-tint-light': '#f5f4ef' }}
        className="drawer__sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Start a conversation"
      >
        <div className="drawer__sweep" aria-hidden="true" />
        <div ref={panelRef} className="drawer__inner">
          <div className="drawer__top">
            <span className="mono-ink" data-scramble>(07) START A CONVERSATION</span>
            <button ref={closeBtnRef} type="button" className="drawer__close glass-btn-light" onClick={onClose}>
              <X size={13} />
              <span>CLOSE</span>
            </button>
          </div>

          <h2 className="drawer__head">
            {open ? (
              <DecryptedText
                text="Let’s talk."
                animateOn="view"
                speed={24}
                maxIterations={4}
                characters="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*"
              />
            ) : (
              'Let’s talk.'
            )}
          </h2>
          <p className="drawer__note">
            Tell me about your team, problem, or role. Messages go directly to {PROFILE.email} — or copy the address below anytime.
          </p>

          <form className="drawer__form" onSubmit={handleSubmit}>
            <input
              type="text"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="drawer__hp"
            />
            <div className="drawer__field">
              <label className="drawer__label">
                <span className="acc">01</span> TOPIC
              </label>
              <div className="drawer__chips">
                {TOPICS.map(({ label: t, icon: Icon }) => (
                  <button
                    key={t}
                    type="button"
                    className={`drawer__chip ${topic === t ? 'is-selected' : ''}`}
                    onClick={() => setTopic(t)}
                  >
                    <Icon size={12} />
                    <span>{t}</span>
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
              <button type="submit" className="btn-accent drawer__submit" disabled={status === 'sending'}>
                <Send size={13} />
                <span>
                  {status === 'sending'
                    ? 'SENDING…'
                    : status === 'sent'
                    ? 'MESSAGE SENT ✓'
                    : status === 'fallback'
                    ? 'OPENING MAIL APP…'
                    : 'SEND MESSAGE →'}
                </span>
              </button>
            </Magnet>

            {statusNote && (
              <div
                className={`drawer__status drawer__status--${status}`}
                role={status === 'error' ? 'alert' : 'status'}
              >
                {statusNote}
              </div>
            )}
          </form>

          <div className="drawer__alt">
            <div className="mono-ink" data-scramble>DIRECT CHANNELS</div>
            <div className="drawer__alt-links">
              <button type="button" className="drawer__alt-pill" onClick={copyEmail}>
                <GmailIcon size={13} color />
                <span>{copied ? 'COPIED' : PROFILE.email}</span>
                {copied ? <Check size={12} /> : <Copy size={11} />}
              </button>
              <MaskedPhone phone={PROFILE.phone} tone="light" className="drawer__alt-pill" />
              <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="drawer__alt-pill">
                <LinkedInIcon size={12} />
                <span>LinkedIn</span>
              </a>
              <a href={PROFILE.github} target="_blank" rel="noreferrer" className="drawer__alt-pill">
                <GitHubIcon size={12} />
                <span>GitHub</span>
              </a>
              <a href={PROFILE.resume} target="_blank" rel="noreferrer" className="drawer__alt-pill">
                <FileText size={12} />
                <span>Résumé PDF</span>
              </a>
            </div>
          </div>
        </div>
      </Glass>
    </div>
  );
}
