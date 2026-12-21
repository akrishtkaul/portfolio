import { useCallback, useEffect, useRef, useState } from 'react';
import { FaGithub, FaLinkedin, FaEnvelope, FaArrowLeft, FaLightbulb, FaMapMarkerAlt, FaExternalLinkAlt } from 'react-icons/fa';
import content from '../data/content.json';
import { isPlaceholder } from '../utils/placeholder';
import logo from '../assets/ak-logo.png';
import profilePhoto from '../assets/akrisht_professional.jpg';
import Typewriter from './Typewriter';
import useHint, { triggerHints } from '../hooks/useHint';
import { Lightbox, PHOTOS } from './Gallery';
import CaseStudy from './CaseStudy';
import { screenshotsOf } from '../utils/screenshots';

// How many gallery photos the professional view previews (the viewer can
// still step through all of them).
const PHOTO_STRIP_COUNT = 5;
const isGithub = (url) => /github\.com/.test(url || '');

// Small uppercase eyebrow over a section title.
function SectionHeading({ eyebrow, title, children }) {
  return (
    <div className="mb-7">
      <div className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#60A5FA]">{eyebrow}</div>
      <div className="mt-1.5 flex items-center gap-3">
        <h2 className="text-[1.75rem] leading-tight font-bold tracking-tight text-[#E7EDF5]">{title}</h2>
        {children}
      </div>
    </div>
  );
}

function FadeUpCard({ children, delay = 0, className = '', style = {}, ...props }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.08 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0px)' : 'translateY(36px)',
        transition: `opacity 0.55s cubic-bezier(0.22,1,0.36,1) ${delay}ms, transform 0.55s cubic-bezier(0.22,1,0.36,1) ${delay}ms`,
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export default function ProfessionalView() {
  const [open, setOpen] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [photoIndex, setPhotoIndex] = useState(null);
  const [studyItem, setStudyItem] = useState(null);
  const [shotViewer, setShotViewer] = useState(null);
  const closeStudy = useCallback(() => setStudyItem(null), []);
  const closePhoto = useCallback(() => setPhotoIndex(null), []);
  const stepPhoto = useCallback((d) => setPhotoIndex((i) => (i + d + PHOTOS.length) % PHOTOS.length), []);
  const [showLogoHint, dismissLogoHint] = useHint();
  const { about } = content;
  const firstName = about.name.split(' ')[0];
  const bioParas = (about.bio || []).filter((p) => !isPlaceholder(p));
  const personalNote = isPlaceholder(about.personalNote) ? null : about.personalNote;
  const taglineWords = (about.taglineWords || []).filter((w) => !isPlaceholder(w));
  const education = content.education.find((e) => e.id === 'columbia');
  const experienceItems = content.items.filter((i) => i.type.includes('experience') && i.professional);
  const projectItems = content.items.filter((i) => i.type.includes('project') && i.professional);
  // Projects with screenshots get large showcase cards; the rest stay in the grid.
  const showcase = projectItems.filter((i) => screenshotsOf(i).length > 0);
  const otherProjects = projectItems.filter((i) => screenshotsOf(i).length === 0);

  const handleOpen = useCallback(() => {
    // Dismiss the boot screen if it's still showing — without this, closing
    // the overlay would drop the visitor back on the boot screen instead of
    // the desk scene. This button is a sibling of the boot screen in the
    // component tree (not nested inside it), so the click can't bubble into
    // its own "click anywhere to continue" handler; no stopPropagation needed.
    window.dispatchEvent(new Event('pixel-desk-enter-silent'));
    // This is a real user gesture, so it also satisfies the browser's
    // autoplay-with-sound requirement for BackgroundMusic.
    window.dispatchEvent(new Event('pixel-desk-entered'));
    // Collapse the pixel-desk's expanded modal first, so closing this view
    // returns to the small scene instead of leaving it stuck expanded.
    window.dispatchEvent(new Event('pixel-desk-collapse'));
    setOpen(true);
  }, []);

  const handleClose = () => {
    setOpen(false);
    setOpenId(null);
    // Nudges visitors toward the other discovery affordance (expand) now
    // that they're back on the desk scene. Only fires the first time either
    // overlay closes, not every time.
    triggerHints();
  };

  // LoadingScreen's boot-screen countdown dispatches this to auto-open the
  // professional view the same way the logo button does.
  useEffect(() => {
    window.addEventListener('pixel-desk-open-professional', handleOpen);
    return () => window.removeEventListener('pixel-desk-open-professional', handleOpen);
  }, [handleOpen]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        aria-label="Open recruiter-friendly view"
        className="hidden min-[901px]:block fixed top-6 left-6 z-[150] w-32 h-32 rounded-full overflow-hidden border-2 border-transparent hover:border-[#60A5FA] hover:scale-105 transition-all duration-200 shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
      >
        <img src={logo} alt="Akrisht Kaul logo" className="w-full h-full object-cover" />
      </button>

      {showLogoHint && (
        <div
          onClick={dismissLogoHint}
          className="hint-pop hidden min-[901px]:flex fixed z-[149] cursor-pointer items-start gap-2.5"
          style={{
            bottom: 24,
            left: 24,
            maxWidth: 230,
            padding: '13px 17px',
            borderRadius: 12,
            background: '#0B0F1B',
            border: '1px solid #2A3242',
            color: '#C6D0DD',
            fontSize: 14,
            lineHeight: 1.45,
            boxShadow: '0 8px 20px rgba(0,0,0,0.4)',
            animation: 'hintPop 220ms ease-out forwards',
          }}
        >
          <FaLightbulb className="flex-none mt-0.5" style={{ color: '#60A5FA' }} />
          <span>click the logo for the professional view</span>
        </div>
      )}

      {/* Mobile: the desk scene isn't rendered below 900px, so the logo above
          is hidden. This sits in the icon column's own reserved strip (the
          same width DeskTop keeps clear of its app windows), below the last
          icon, where nothing else ever renders. */}
      <button
        type="button"
        onClick={handleOpen}
        aria-label="Open recruiter-friendly view"
        className="block min-[901px]:hidden fixed z-[150] rounded-lg border border-[#1E2532] bg-[#0B0F1B] text-[#8A99AE] hover:text-[#60A5FA] hover:border-[#2A3242] transition-colors text-[9px] leading-tight text-center"
        style={{ bottom: 10, left: 8, width: 62, padding: '6px 2px' }}
      >
        resume<br />view
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[200] overflow-y-auto"
          data-scroll="1"
          style={{
            background: 'rgba(6, 8, 16, 0.9)',
            backdropFilter: 'blur(18px)',
            WebkitBackdropFilter: 'blur(18px)',
            fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
          }}
        >
          <button
            type="button"
            onClick={handleClose}
            aria-label="Back to desk"
            className="fixed top-5 right-5 z-[210] flex items-center gap-2 h-10 px-4 rounded-full border border-[#1E2532] bg-[#0B0F1B] text-[#8A99AE] hover:text-[#60A5FA] hover:border-[#2A3242] transition-colors text-sm font-medium"
          >
            <FaArrowLeft className="text-xs" />
            Back to desk
          </button>

          <div className="w-full max-w-5xl mx-auto px-6 py-24">
            <div className="grid grid-cols-1 md:grid-cols-[320px_1fr] gap-10 md:gap-14 items-center">
              <div>
                <div className="rounded-3xl border border-[#232B3A] bg-[#0B0F1B] p-3 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                  <img
                    src={profilePhoto}
                    alt={about.name}
                    className="w-full aspect-square object-cover rounded-2xl"
                  />
                </div>
                <div className="flex justify-center gap-3 mt-5">
                  <a
                    href={about.contact.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    className="w-11 h-11 rounded-full border border-[#232B3A] bg-[#0B0F1B] text-[#8A99AE] hover:text-[#60A5FA] hover:border-[#2A3242] flex items-center justify-center transition-colors"
                  >
                    <FaGithub className="text-lg" />
                  </a>
                  <a
                    href={about.contact.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="w-11 h-11 rounded-full border border-[#232B3A] bg-[#0B0F1B] text-[#8A99AE] hover:text-[#60A5FA] hover:border-[#2A3242] flex items-center justify-center transition-colors"
                  >
                    <FaLinkedin className="text-lg" />
                  </a>
                  <a
                    href={`mailto:${about.contact.email}`}
                    aria-label="Email"
                    className="w-11 h-11 rounded-full border border-[#232B3A] bg-[#0B0F1B] text-[#8A99AE] hover:text-[#60A5FA] hover:border-[#2A3242] flex items-center justify-center transition-colors"
                  >
                    <FaEnvelope className="text-lg" />
                  </a>
                </div>

                {/* A little window into the pixel desk: the site's other half. */}
                <button
                  type="button"
                  onClick={handleClose}
                  className="group mt-6 block w-full overflow-hidden rounded-xl border border-[#232B3A] bg-[#0B0F1B] text-left transition-colors hover:border-[#2B4A75]"
                  aria-label="Explore the pixel desk version of this site"
                >
                  <div className="flex items-center gap-1.5 border-b border-[#1A2130] px-3 py-2">
                    <span className="h-2 w-2 rounded-full bg-[#2E3A4F]" />
                    <span className="h-2 w-2 rounded-full bg-[#2E3A4F]" />
                    <span className="h-2 w-2 rounded-full bg-[#2E3A4F]" />
                    <span className="ml-2 font-mono text-[11px] text-[#67788F]">akrisht.desk</span>
                  </div>
                  <div className="overflow-hidden" style={{ aspectRatio: '16 / 7' }}>
                    <img
                      src="/evening_scene_v3.webp"
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                      style={{ objectPosition: '50% 52%', imageRendering: 'pixelated' }}
                    />
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5 text-sm">
                    <span className="text-[#C6D0DD]">Explore the desk version</span>
                    <span className="text-[#60A5FA] transition-transform group-hover:translate-x-0.5" aria-hidden="true">→</span>
                  </div>
                </button>
              </div>

              <div className="space-y-5">
                <div>
                  <h1 className="text-4xl md:text-5xl font-bold text-[#E7EDF5]">
                    Hey, I&apos;m <span className="text-[#60A5FA]">{firstName}</span>
                  </h1>
                  {taglineWords.length > 0 && (
                    <div className="h-8 mt-2">
                      <Typewriter words={taglineWords} className="text-xl md:text-2xl font-bold text-[#60A5FA]" />
                    </div>
                  )}
                </div>

                <div className="space-y-4 text-[#B8C4D4] text-base md:text-lg leading-relaxed">
                  {bioParas.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                  {personalNote && <p className="text-[#7C8CA3] italic">{personalNote}</p>}
                </div>

                {education && (
                  <div className="pt-5 border-t border-[#1E2532]">
                    <span className="text-[#67788F] uppercase tracking-widest text-xs">Education</span>
                    <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-base md:text-lg">
                      <span className="text-[#E7EDF5] font-semibold">{education.school}</span>
                      <span className="text-[#B8C4D4]">{education.degree}</span>
                      <span className="text-[#67788F] text-sm md:text-base">{education.dates}</span>
                      {(education.professionalHonors ?? education.honors)?.length > 0 && (
                        <span className="text-[#60A5FA] font-medium">{(education.professionalHonors ?? education.honors).join(' · ')}</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-20">
              <SectionHeading eyebrow="Experience" title="Where I've worked" />
              <ol className="relative">
                {experienceItems.map((item, idx) => {
                  const dates = isPlaceholder(item.dates) ? null : item.dates;
                  const incoming = /incoming/i.test(item.role || '');
                  const current = !incoming && /present/i.test(dates || '');
                  const last = idx === experienceItems.length - 1;
                  return (
                    <FadeUpCard key={item.id} delay={idx * 60}>
                      <li className="relative grid grid-cols-[20px_1fr] md:grid-cols-[150px_20px_1fr] gap-x-4 md:gap-x-6">
                        {/* Dates (desktop: left column) */}
                        <div className="hidden md:block pt-1 text-right text-sm text-[#67788F] tabular-nums">{dates}</div>
                        {/* Rail + node */}
                        <div className="relative flex justify-center">
                          {!last && <span className="absolute top-5 bottom-0 w-px bg-[#232B3A]" aria-hidden="true" />}
                          <span
                            aria-hidden="true"
                            className={`relative mt-1.5 h-3 w-3 rounded-full border-2 ${
                              incoming ? 'border-dashed border-[#60A5FA] bg-transparent' : current ? 'border-[#60A5FA] bg-[#60A5FA] shadow-[0_0_0_4px_rgba(96,165,250,0.15)]' : 'border-[#3A4760] bg-[#0B0F1B]'
                            }`}
                          />
                        </div>
                        {/* Content */}
                        <div className={last ? 'pb-2' : 'pb-9'}>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <h3 className="text-lg font-semibold text-[#E7EDF5]">{item.org}</h3>
                            {(incoming || current) && (
                              <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium border ${incoming ? 'border-dashed border-[#2B4A75] text-[#93C5FD]' : 'border-[#2B4A75] text-[#60A5FA] bg-[#60A5FA]/10'}`}>
                                {incoming ? 'Incoming' : 'Current'}
                              </span>
                            )}
                          </div>
                          <p className="text-[#60A5FA] font-medium text-sm mt-0.5">{item.role}</p>
                          {dates && <p className="md:hidden text-[#67788F] text-xs mt-1">{dates}</p>}
                          {!isPlaceholder(item.description) && (
                            <p className="mt-2.5 max-w-2xl text-[#B8C4D4] text-[15px] leading-relaxed">{item.description}</p>
                          )}
                          {item.caseStudy && (
                            <button
                              type="button"
                              onClick={() => setStudyItem(item)}
                              className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-[#60A5FA] hover:text-[#93C5FD] transition-colors"
                            >
                              Read the write-up <span aria-hidden="true">→</span>
                            </button>
                          )}
                        </div>
                      </li>
                    </FadeUpCard>
                  );
                })}
              </ol>
            </div>

            <div className="mt-20">
              <SectionHeading eyebrow="Projects" title="Things I've built">
                <a
                  href={about.contact.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub profile"
                  className="text-[#67788F] hover:text-[#60A5FA] transition-colors"
                >
                  <FaGithub className="text-2xl" />
                </a>
              </SectionHeading>

              {/* Showcase: full rows of 3 on wide screens when the count allows, otherwise 2 per row. */}
              {showcase.length > 0 && (
                <div className={`grid grid-cols-1 md:grid-cols-2 gap-5 mb-5 ${showcase.length % 3 === 0 ? 'lg:grid-cols-3' : ''}`}>
                  {showcase.map((item, idx) => {
                    const shots = screenshotsOf(item);
                    return (
                      <FadeUpCard key={item.id} delay={idx * 80} className="group flex flex-col overflow-hidden rounded-2xl border border-[#232B3A] bg-[#0B0F1B] transition-colors hover:border-[#2B4A75]">
                        <button
                          type="button"
                          onClick={() => setShotViewer({ photos: shots, index: 0 })}
                          className="relative block w-full overflow-hidden border-b border-[#232B3A] bg-[#0D1220] cursor-zoom-in"
                          style={{ aspectRatio: '16 / 9', padding: 0 }}
                          aria-label={`View ${item.name} screenshots`}
                        >
                          <img src={shots[0].thumb} alt={shots[0].caption || item.name} loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />
                          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0F1B]/70 via-transparent to-transparent" />
                          {shots.length > 1 && (
                            <span className="absolute bottom-3 right-3 rounded-full border border-[#2B4A75] bg-[#0B0F1B]/85 px-2.5 py-1 text-xs font-medium text-[#C6D0DD]">
                              {shots.length} screenshots
                            </span>
                          )}
                        </button>
                        <div className="flex flex-1 flex-col p-6">
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="text-xl font-semibold text-[#E7EDF5]">{item.name}</h3>
                            {item.url && (
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={isGithub(item.url) ? `${item.name} on GitHub` : `${item.name} website`}
                                title={isGithub(item.url) ? 'View code' : 'Visit site'}
                                className="flex-none mt-1 text-[#67788F] hover:text-[#60A5FA] transition-colors"
                              >
                                {isGithub(item.url) ? <FaGithub className="text-lg" /> : <FaExternalLinkAlt className="text-base" />}
                              </a>
                            )}
                          </div>
                          {!isPlaceholder(item.description) && <p className="mt-2 text-[#B8C4D4] text-[15px] leading-relaxed">{item.description}</p>}
                          <div className="mt-4 flex flex-wrap gap-2">
                            {item.tags.map((tag) => (
                              <span key={tag} className="px-2.5 py-1 text-xs font-medium rounded-full bg-[#0D1220] text-[#60A5FA] border border-[#232B3A]">
                                {tag}
                              </span>
                            ))}
                          </div>
                          {item.caseStudy && (
                            <button
                              type="button"
                              onClick={() => setStudyItem(item)}
                              className="mt-auto pt-5 self-start inline-flex items-center gap-1.5 text-sm font-medium text-[#60A5FA] hover:text-[#93C5FD] transition-colors"
                            >
                              Read the write-up <span aria-hidden="true">→</span>
                            </button>
                          )}
                        </div>
                      </FadeUpCard>
                    );
                  })}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {otherProjects.map((item, idx) => {
                  const isOpen = openId === item.id;
                  const dates = isPlaceholder(item.dates) ? null : item.dates;
                  const description = isPlaceholder(item.description) ? null : item.description;
                  const details = (item.details || []).filter((d) => !isPlaceholder(d));

                  return (
                    <FadeUpCard
                      key={item.id}
                      delay={idx * 70}
                      className="flex flex-col rounded-2xl border border-[#232B3A] bg-[#0B0F1B] p-6 transition-colors hover:border-[#2B4A75]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-lg font-semibold text-[#E7EDF5]">{item.name}</h3>
                        {item.url && (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={isGithub(item.url) ? `${item.name} on GitHub` : `${item.name} website`}
                            title={isGithub(item.url) ? 'View code' : 'Visit site'}
                            className="flex-none mt-0.5 text-[#67788F] hover:text-[#60A5FA] transition-colors"
                          >
                            {isGithub(item.url) ? <FaGithub className="text-lg" /> : <FaExternalLinkAlt className="text-base" />}
                          </a>
                        )}
                      </div>
                      {dates && <p className="text-[#67788F] text-xs mt-1">{dates}</p>}
                      {description && <p className="mt-3 text-[#B8C4D4] text-sm leading-relaxed">{description}</p>}
                      <div className="flex flex-wrap gap-2 mt-4">
                        {item.tags.map((tag) => (
                          <span key={tag} className="px-2.5 py-1 text-xs font-medium rounded-full bg-[#0D1220] text-[#60A5FA] border border-[#232B3A]">
                            {tag}
                          </span>
                        ))}
                      </div>
                      {isOpen && details.length > 0 && (
                        <ul className="mt-4 space-y-2 border-t border-[#1A2130] pt-4">
                          {details.map((d, i) => (
                            <li key={i} className="flex gap-2 text-sm text-[#96A3B6] leading-relaxed">
                              {details.length > 1 && <span className="text-[#60A5FA] mt-1 flex-shrink-0">•</span>}
                              <span>{d}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      <div className="mt-auto flex items-center gap-4 pt-4">
                        {details.length > 0 && (
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => setOpenId(isOpen ? null : item.id)}
                            className="text-sm font-medium text-[#8A99AE] hover:text-[#60A5FA] transition-colors"
                          >
                            {isOpen ? 'Hide details' : 'Details'} <span aria-hidden="true">{isOpen ? '↑' : '↓'}</span>
                          </button>
                        )}
                        {item.caseStudy && (
                          <button
                            type="button"
                            onClick={() => setStudyItem(item)}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#60A5FA] hover:text-[#93C5FD] transition-colors"
                          >
                            Read the write-up <span aria-hidden="true">→</span>
                          </button>
                        )}
                      </div>
                    </FadeUpCard>
                  );
                })}
              </div>
            </div>

            {PHOTOS.length > 0 && (
              <div className="mt-20">
                <SectionHeading eyebrow="Photos" title="From my travels" />
                <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
                  {PHOTOS.slice(0, PHOTO_STRIP_COUNT).map((p, idx) => (
                    <FadeUpCard key={p.file} delay={idx * 60}>
                      <button
                        type="button"
                        onClick={() => setPhotoIndex(idx)}
                        className="gallery-tile group relative block w-full overflow-hidden rounded-xl border border-[#232B3A] bg-[#0B0F1B] cursor-zoom-in"
                        style={{ aspectRatio: '3 / 4', padding: 0 }}
                        title={p.location || undefined}
                      >
                        <img src={p.thumb} alt={p.location ? `Photo taken in ${p.location}` : 'Photo'} loading="lazy" className="w-full h-full object-cover block" />
                        {p.location && (
                          <span className="gallery-tile-caption" style={{ fontSize: 11, padding: '20px 8px 7px' }}>
                            <FaMapMarkerAlt style={{ color: '#60A5FA', flex: 'none' }} />
                            <span className="truncate">{p.location}</span>
                          </span>
                        )}
                      </button>
                    </FadeUpCard>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {photoIndex !== null && <Lightbox index={photoIndex} onClose={closePhoto} onStep={stepPhoto} />}
      {shotViewer && (
        <Lightbox
          photos={shotViewer.photos}
          index={shotViewer.index}
          onClose={() => setShotViewer(null)}
          onStep={(d) => setShotViewer((v) => ({ ...v, index: (v.index + d + v.photos.length) % v.photos.length }))}
        />
      )}
      {studyItem && <CaseStudy item={studyItem} onClose={closeStudy} />}
    </>
  );
}
