import React from 'react';

/* Minimal right-edge chapter rail modeled on geoffreyheckmann.com/en:
   - Shows active chapter label + amber indicator tick
   - Clickable jump targets for desktop & tablet
   - Automatically inverts to dark ink over the #edece7 paper wipe */
const CHAPTERS = [
  { id: 'hero',       num: '00', label: 'START' },
  { id: 'experience', num: '01', label: 'EXPERIENCE' },
  { id: 'work',       num: '02', label: 'PROJECTS' },
  { id: 'stack',      num: '03', label: 'SKILLS' },
  { id: 'about',      num: '04', label: 'EDUCATION' },
  { id: 'faq',        num: '05', label: 'FAQ' },
  { id: 'contact',    num: '06', label: 'CONTACT' },
];

export default function ChapterRail({ activeId, lightMode, visible, progressRef, onJump }) {
  const normalizedActive =
    activeId === 'punch' ? 'experience' :
    activeId === 'artboard' ? 'faq' :
    activeId === 'footer' ? 'contact' : activeId;

  return (
    <>
      <nav
        className={`chapter-rail ${visible ? 'is-visible' : ''} ${lightMode ? 'chapter-rail--ink' : ''}`}
        aria-label="Chapter progress"
      >
        {CHAPTERS.map((ch) => {
          const isActive = normalizedActive === ch.id;
          return (
            <button
              key={ch.id}
              type="button"
              className={`chapter-rail__item ${isActive ? 'is-active' : ''}`}
              onClick={() => onJump(ch.id)}
              aria-current={isActive ? 'true' : undefined}
              title={`${ch.num} · ${ch.label}`}
            >
              <span className="chapter-rail__meta">
                <span className="chapter-rail__num">{ch.num}</span>
                <span className="chapter-rail__sep">·</span>
                <span className="chapter-rail__lbl">{ch.label}</span>
              </span>
              <span className="chapter-rail__tick" aria-hidden="true" />
            </button>
          );
        })}
      </nav>

      {/* Ultra-slim left-edge scroll progress hairline (visible everywhere incl. mobile!) */}
      <div className={`scroll-hairline ${lightMode ? 'is-ink' : ''}`} aria-hidden="true">
        <div ref={progressRef} className="scroll-hairline__fill" />
      </div>
    </>
  );
}
