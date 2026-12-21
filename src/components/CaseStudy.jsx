import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FaTimes } from 'react-icons/fa';

// Full-screen reader for an item's `caseStudy` in content.json:
// { title, sections: [{ heading, body }] }. Rendered into <body> so it sits
// above both the desk and the professional view.
export default function CaseStudy({ item, onClose }) {
  useEffect(() => {
    // Capture phase so Escape closes only this, not the window behind it.
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const study = item.caseStudy;
  const subtitle = [item.org, item.role].filter(Boolean).join(' · ') || item.name;

  return createPortal(
    <div
      onClick={onClose}
      className="gallery-lightbox"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 300,
        background: 'rgba(4, 6, 12, 0.88)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <article
        onClick={(e) => e.stopPropagation()}
        className="gallery-lightbox-figure no-scrollbar"
        role="dialog"
        aria-modal="true"
        aria-label={study.title}
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 640,
          maxHeight: '100%',
          overflowY: 'auto',
          background: '#0B0F1B',
          border: '1px solid #232B3A',
          borderRadius: 16,
          boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
          padding: '28px 30px 30px',
        }}
      >
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center border border-[#232B3A] bg-[#0D1220] text-[#8A99AE] hover:text-[#60A5FA] hover:border-[#2B4A75] transition-colors"
        >
          <FaTimes />
        </button>

        <div style={{ fontFamily: "'JetBrains Mono', ui-monospace, monospace", fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#60A5FA' }}>
          write-up
        </div>
        <h2 style={{ margin: '8px 40px 4px 0', fontSize: 24, lineHeight: 1.25, fontWeight: 700, color: '#E7EDF5' }}>{study.title}</h2>
        <div style={{ fontSize: 13, color: '#67788F' }}>{subtitle}</div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 24 }}>
          {study.sections.map((s) => (
            <section key={s.heading}>
              <h3 style={{ margin: '0 0 6px', fontSize: 12, fontFamily: "'JetBrains Mono', ui-monospace, monospace", letterSpacing: '0.08em', textTransform: 'uppercase', color: '#93C5FD' }}>
                {s.heading}
              </h3>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: '#C6D0DD', textWrap: 'pretty' }}>{s.body}</p>
            </section>
          ))}
        </div>
      </article>
    </div>,
    document.body,
  );
}
