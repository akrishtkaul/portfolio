import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { FaChevronLeft, FaChevronRight, FaMapMarkerAlt, FaTimes } from 'react-icons/fa';
import photoMeta from '../photos/portfolio/photos.json';

// Photos live in src/photos/portfolio/ (full size, ~1600px long edge) with a
// matching small copy in thumbs/ for the grid. Order and captions come from
// photos.json; any image there that the JSON doesn't list is appended at the
// end without a caption.
const FULL = import.meta.glob('../photos/portfolio/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' });
const THUMBS = import.meta.glob('../photos/portfolio/thumbs/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' });

const fileOf = (path) => path.split('/').pop();
const fullByFile = Object.fromEntries(Object.entries(FULL).map(([p, src]) => [fileOf(p), src]));
const thumbByFile = Object.fromEntries(Object.entries(THUMBS).map(([p, src]) => [fileOf(p), src]));

const listed = photoMeta.filter((m) => fullByFile[m.file]);
const unlisted = Object.keys(fullByFile)
  .filter((f) => !photoMeta.some((m) => m.file === f))
  .sort()
  .map((file) => ({ file, location: null, date: null }));

export const PHOTOS = [...listed, ...unlisted].map((m) => ({
  ...m,
  src: fullByFile[m.file],
  thumb: thumbByFile[m.file] || fullByFile[m.file],
}));

const BLUE = '#60A5FA';

// `photos` defaults to the gallery; other panels pass their own set.
// A photo can carry a plain `caption` instead of (or as well as) a location.
export function Lightbox({ index, onClose, onStep, photos = PHOTOS }) {
  const photo = photos[index];

  useEffect(() => {
    // Capture phase on window so Escape closes just the photo, not the
    // desk app window behind it (Scene listens for Escape on bubble).
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') onStep(1);
      else if (e.key === 'ArrowLeft') onStep(-1);
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose, onStep]);

  const navBtn = 'gallery-nav absolute w-11 h-11 rounded-full flex items-center justify-center border border-[#232B3A] bg-[#0B0F1B]/80 text-[#8A99AE] hover:text-[#60A5FA] hover:border-[#2B4A75] transition-colors';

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
        fontFamily: "'JetBrains Mono', ui-monospace, monospace",
      }}
    >
      <figure
        onClick={(e) => e.stopPropagation()}
        className="gallery-lightbox-figure"
        style={{ margin: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, maxWidth: '100%', maxHeight: '100%' }}
      >
        <img
          key={photo.file}
          src={photo.src}
          alt={photo.caption || (photo.location ? `Photo taken in ${photo.location}` : 'Photo')}
          style={{ display: 'block', maxWidth: '100%', maxHeight: 'calc(100dvh - 150px)', objectFit: 'contain', border: '1px solid #232B3A', boxShadow: '0 20px 60px rgba(0,0,0,0.6)' }}
        />
        <figcaption style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 13, color: '#AEBBCB' }}>
          {photo.location && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <FaMapMarkerAlt style={{ color: BLUE }} />
              {photo.location}
            </span>
          )}
          {photo.caption && <span>{photo.caption}</span>}
          {photo.date && <span style={{ color: '#67788F' }}>{photo.date}</span>}
          <span style={{ color: '#4E5C72' }}>
            {index + 1} / {photos.length}
          </span>
        </figcaption>
      </figure>

      {photos.length > 1 && (
        <>
          <button type="button" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); onStep(-1); }} className={`${navBtn} gallery-nav-prev`}>
            <FaChevronLeft />
          </button>
          <button type="button" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); onStep(1); }} className={`${navBtn} gallery-nav-next`}>
            <FaChevronRight />
          </button>
        </>
      )}
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute top-5 right-5 w-10 h-10 rounded-full flex items-center justify-center border border-[#232B3A] bg-[#0B0F1B]/80 text-[#8A99AE] hover:text-[#60A5FA] hover:border-[#2B4A75] transition-colors"
      >
        <FaTimes />
      </button>
    </div>,
    document.body,
  );
}

export default function Gallery() {
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d) => setOpen((i) => (i + d + PHOTOS.length) % PHOTOS.length), []);

  if (PHOTOS.length === 0) {
    return <div style={{ color: '#67788F', fontSize: 11 }}>no photos yet. check back soon.</div>;
  }

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(104px, 1fr))', gap: 8 }}>
        {PHOTOS.map((p, i) => (
          <button
            key={p.file}
            type="button"
            onClick={() => setOpen(i)}
            className="gallery-tile"
            title={p.location || undefined}
            style={{ position: 'relative', display: 'block', padding: 0, aspectRatio: '3 / 4', overflow: 'hidden', border: '1px solid #1E2532', background: '#0D1220', cursor: 'zoom-in' }}
          >
            <img src={p.thumb} alt={p.location ? `Photo taken in ${p.location}` : 'Photo'} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            {p.location && (
              <span className="gallery-tile-caption">
                <FaMapMarkerAlt style={{ color: BLUE, flex: 'none' }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.location}</span>
              </span>
            )}
          </button>
        ))}
      </div>
      {open !== null && <Lightbox index={open} onClose={close} onStep={step} />}
    </>
  );
}
