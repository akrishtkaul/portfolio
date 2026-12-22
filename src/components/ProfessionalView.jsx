import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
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
import useScrollFx from '../hooks/useScrollFx';

// How many gallery photos the sideways strip shows; "see all" opens the viewer on the rest.
const PHOTO_STRIP_COUNT = 7;
const isGithub = (url) => /github\.com/.test(url || '');

// Candid photos for the About collage: src/photos/me/ (full + thumbs/, metadata stripped).
const ME_FULL = import.meta.glob('../photos/me/*.jpg', { eager: true, import: 'default' });
const ME_THUMB = import.meta.glob('../photos/me/thumbs/*.jpg', { eager: true, import: 'default' });
const meUrl = (file) => ({ src: ME_FULL[`../photos/me/${file}`], thumb: ME_THUMB[`../photos/me/thumbs/${file}`] });
const HERO_PHOTO = meUrl('bar.jpg').src || profilePhoto;
// Collage order matches the .pv-collage-N shapes: square, tall, wide. No captions on purpose.
const ME_PHOTOS = [
  { file: 'headshot', src: profilePhoto, thumb: profilePhoto },
  { file: 'market.jpg', ...meUrl('market.jpg') },
  { file: 'billiards.jpg', ...meUrl('billiards.jpg') },
].filter((m) => m.src);

// Bio paragraphs split into words; each word brightens as the reader scrolls
// past it (--p from useScrollFx's "read" mode on the wrapper, --i per word).
function ReadingText({ paras, note }) {
  let i = 0;
  const words = (text) => text.split(/\s+/).map((w) => (
    <span key={i} className="pv-word" style={{ '--i': i++ }}>{w} </span>
  ));
  const body = paras.map((p, k) => <p key={k}>{words(p)}</p>);
  const tail = note ? <p className="text-[#7C8CA3] italic">{words(note)}</p> : null;
  return (
    <div data-fx="read" className="pv-read space-y-4 text-[#B8C4D4] text-base md:text-lg leading-relaxed" style={{ '--n': i }}>
      {body}
      {tail}
    </div>
  );
}

// Splits a word into letters that rise in one after another when the view opens.
function Letters({ text }) {
  return [...text].map((ch, i) => (
    <span key={i} className="pv-letter" style={{ '--l': i }} aria-hidden="true">{ch}</span>
  ));
}

// Numbered eyebrow over a big section title; slides in as it scrolls into view.
function SectionHeading({ index, eyebrow, title, children }) {
  return (
    <div data-fx="pass" className="pv-heading mb-9">
      <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#60A5FA]">
        {index && <span className="font-mono text-[#4E6A93]">{index}</span>}
        <span className="h-px w-8 bg-[#2B4A75]" aria-hidden="true" />
        {eyebrow}
      </div>
      <div className="mt-2 flex items-center gap-3">
        <h2 className="text-[2.1rem] md:text-5xl leading-[1.05] font-extrabold tracking-tight text-[#E7EDF5]">{title}</h2>
        {children}
      </div>
    </div>
  );
}

function SocialLink({ href, label, children }) {
  const external = !href.startsWith('mailto:');
  return (
    <a
      href={href}
      aria-label={label}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="w-11 h-11 rounded-full border border-[#232B3A] bg-[#0B0F1B] text-[#8A99AE] hover:text-[#60A5FA] hover:border-[#2A3242] flex items-center justify-center transition-colors"
    >
      {children}
    </a>
  );
}

function ProjectLink({ item, className = '' }) {
  const gh = isGithub(item.url);
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noreferrer"
      aria-label={gh ? `${item.name} on GitHub` : `${item.name} website`}
      title={gh ? 'View code' : 'Visit site'}
      className={`flex-none text-[#67788F] hover:text-[#60A5FA] transition-colors ${className}`}
    >
      {gh ? <FaGithub className="text-lg" /> : <FaExternalLinkAlt className="text-base" />}
    </a>
  );
}

function Tags({ tags }) {
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {tags.map((tag) => (
        <span key={tag} className="px-2.5 py-1 text-xs font-medium rounded-full bg-[#0D1220] text-[#60A5FA] border border-[#232B3A]">
          {tag}
        </span>
      ))}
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
  const [firstName, ...rest] = about.name.split(' ');
  const lastName = rest.join(' ');
  const bioParas = (about.bio || []).filter((p) => !isPlaceholder(p));
  const personalNote = isPlaceholder(about.personalNote) ? null : about.personalNote;
  const taglineWords = (about.taglineWords || []).filter((w) => !isPlaceholder(w));
  const education = content.education.find((e) => e.id === 'columbia');
  const experienceItems = content.items.filter((i) => i.type.includes('experience') && i.professional);
  const projectItems = content.items.filter((i) => i.type.includes('project') && i.professional);
  // Projects with screenshots get large showcase cards; the rest stay in the grid.
  const showcase = projectItems.filter((i) => screenshotsOf(i).length > 0);
  const otherProjects = projectItems.filter((i) => screenshotsOf(i).length === 0);
  const bandText = Array(4).fill(taglineWords.join('  /  ')).join('  /  ');

  // Scroll effects: CSS variables written by useScrollFx. The only React state
  // they drive is which experience entry sits at the middle of the screen.
  const scrollerRef = useRef(null);
  const galleryStageRef = useRef(null);
  const galleryTrackRef = useRef(null);
  const [xpActive, setXpActive] = useState(0);
  const [galleryShift, setGalleryShift] = useState(0);
  const activeXp = experienceItems[xpActive];
  useScrollFx(scrollerRef, open, (vh) => {
    const els = scrollerRef.current?.querySelectorAll('[data-xp]');
    if (!els?.length) return;
    let best = 0;
    let bestDist = Infinity;
    els.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - vh / 2);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    setXpActive((cur) => (cur === best ? cur : best));
  });

  // How far the photo strip has to slide sideways = how much extra scroll the pinned gallery needs.
  useLayoutEffect(() => {
    if (!open) return undefined;
    const stage = galleryStageRef.current;
    const track = galleryTrackRef.current;
    if (!stage || !track) return undefined;
    const measure = () => setGalleryShift(Math.max(0, Math.round(track.scrollWidth - stage.clientWidth)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [open]);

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

  const [closing, setClosing] = useState(false);
  const closingRef = useRef(false);
  const handleClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    // Let the fade-out play before unmounting.
    setTimeout(() => {
      closingRef.current = false;
      setClosing(false);
      setOpen(false);
    }, 260);
    setOpenId(null);
    // Nudges visitors toward the other discovery affordance (expand) now
    // that they're back on the desk scene. Only fires the first time either
    // overlay closes, not every time.
    triggerHints();
  }, []);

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
  }, [open, handleClose]);

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        aria-label="Open recruiter-friendly view"
        className="group hidden min-[901px]:flex fixed top-6 left-6 z-[150] w-32 flex-col items-center gap-2.5"
      >
        <span className="block w-32 h-32 rounded-full overflow-hidden border-2 border-transparent group-hover:border-[#60A5FA] group-hover:scale-105 transition-all duration-200 shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
          <img src={logo} alt="Akrisht Kaul logo" className="w-full h-full object-cover" />
        </span>
        <span className="rounded-full border border-[#232B3A] bg-[#0B0F1B]/90 px-3 py-1 text-xs font-medium text-[#C6D0DD] shadow-[0_6px_16px_rgba(0,0,0,0.4)] transition-colors group-hover:border-[#2B4A75] group-hover:text-[#60A5FA]">
          resume view →
        </span>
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
          ref={scrollerRef}
          className={`pv-scroller${closing ? ' is-closing' : ''} fixed inset-0 z-[200] overflow-y-auto overflow-x-hidden`}
          data-scroll="1"
          style={{
            background: 'rgba(6, 8, 16, 0.94)',
            backdropFilter: 'blur(18px)',
            WebkitBackdropFilter: 'blur(18px)',
            fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
          }}
        >
          <div>
            {/* ---------- Hero: pinned; the name splits apart as you scroll ---------- */}
            <section data-fx="pin" className="pv-hero">
              <div className="pv-hero-stage">
                <div className="pv-hero-photo">
                  <img src={HERO_PHOTO} alt={about.name} />
                </div>
                <h1 className="pv-hero-name" aria-label={about.name}>
                  <span className="pv-hero-line pv-hero-a"><Letters text={firstName} /></span>
                  <span className="pv-hero-line pv-hero-b"><Letters text={lastName} /></span>
                </h1>
                <div className="pv-hero-foot">
                  {taglineWords.length > 0 && (
                    <div className="h-8">
                      <Typewriter words={taglineWords} className="text-lg md:text-2xl font-bold text-[#60A5FA]" />
                    </div>
                  )}
                  <div className="pv-scroll-cue" aria-hidden="true">
                    <span>scroll</span>
                    <i />
                  </div>
                </div>
              </div>
            </section>

            {/* ---------- About ---------- */}
            <section className="w-full max-w-5xl mx-auto px-6 pt-10 pb-20">
              <SectionHeading index="01" eyebrow="About" title={<>Hey, I&apos;m <span className="text-[#60A5FA]">{firstName}</span></>} />
              <div className="grid grid-cols-1 md:grid-cols-[1fr_340px] gap-10 md:gap-14">
                <div className="space-y-5">
                  <FadeUpCard className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-[#8A99AE]">
                    <span><FaMapMarkerAlt className="inline -mt-0.5 mr-1.5 text-[#60A5FA]" />{about.location}</span>
                    {(about.quickFacts || []).map((f) => <span key={f}>{f}</span>)}
                  </FadeUpCard>
                  <ReadingText paras={bioParas} note={personalNote} />
                  {education && (
                    <FadeUpCard delay={80} className="pt-5 border-t border-[#1E2532]">
                      <span className="text-[#67788F] uppercase tracking-widest text-xs">Education</span>
                      <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-base md:text-lg">
                        <span className="text-[#E7EDF5] font-semibold">{education.school}</span>
                        <span className="text-[#B8C4D4]">{education.degree}</span>
                        <span className="text-[#67788F] text-sm md:text-base">{education.dates}</span>
                        {(education.professionalHonors ?? education.honors)?.length > 0 && (
                          <span className="text-[#60A5FA] font-medium">{(education.professionalHonors ?? education.honors).join(' · ')}</span>
                        )}
                      </div>
                    </FadeUpCard>
                  )}
                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    {[
                      [about.contact.github, 'GitHub', <FaGithub key="g" className="text-lg" />],
                      [about.contact.linkedin, 'LinkedIn', <FaLinkedin key="l" className="text-lg" />],
                      [`mailto:${about.contact.email}`, 'Email', <FaEnvelope key="e" className="text-lg" />],
                    ].map(([href, label, icon], k) => (
                      <FadeUpCard key={label} delay={160 + k * 90}>
                        <SocialLink href={href} label={label}>{icon}</SocialLink>
                      </FadeUpCard>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-8 md:pt-1">
                  {ME_PHOTOS.length > 0 && (
                    <div className="pv-collage" data-fx="pass">
                      {ME_PHOTOS.map((m, i) => (
                        <button
                          key={m.file}
                          type="button"
                          onClick={() => setShotViewer({ photos: ME_PHOTOS, index: i })}
                          className={`pv-collage-photo pv-collage-${i}`}
                          aria-label={`Open photo ${i + 1} of ${ME_PHOTOS.length}`}
                        >
                          <img src={m.thumb} alt={`Photo of ${firstName}`} loading="lazy" />
                        </button>
                      ))}
                    </div>
                  )}
                  {/* A little window into the pixel desk: the site's other half. */}
                  <FadeUpCard delay={250} className="md:mt-auto">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="group mx-auto block w-full max-w-[360px] overflow-hidden rounded-xl border border-[#232B3A] bg-[#0B0F1B] text-left transition-colors hover:border-[#2B4A75]"
                    aria-label="Explore the pixel desk version of this site"
                  >
                    <div className="flex items-center gap-1.5 border-b border-[#1A2130] px-3 py-2">
                      <span className="h-2 w-2 rounded-full bg-[#2E3A4F]" />
                      <span className="h-2 w-2 rounded-full bg-[#2E3A4F]" />
                      <span className="h-2 w-2 rounded-full bg-[#2E3A4F]" />
                      <span className="ml-2 font-mono text-[11px] text-[#67788F]">akrisht.desk</span>
                    </div>
                    <div className="overflow-hidden" style={{ aspectRatio: '16 / 6' }}>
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
                  </FadeUpCard>
                </div>
              </div>
            </section>

            {/* ---------- Tagline band: rows slide opposite ways with scroll ---------- */}
            {taglineWords.length > 0 && (
              <div data-fx="pass" className="pv-band" aria-hidden="true">
                <div className="pv-band-row pv-band-l">{bandText}</div>
                <div className="pv-band-row pv-band-r">{bandText}</div>
              </div>
            )}

            {/* ---------- Experience: commits fade in at the centre and out as they pass ---------- */}
            <section className="w-full max-w-6xl mx-auto px-6 pt-24">
              <SectionHeading index="02" eyebrow="Experience" title="Where I've worked" />
              <div className="grid grid-cols-1 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10">
                <div className="hidden md:block">
                  <div className="pv-xp-stage">
                    {activeXp && (
                      <div key={activeXp.id} className="pv-swap">
                        <div className="font-mono text-sm text-[#67788F] tabular-nums">
                          {String(xpActive + 1).padStart(2, '0')} / {String(experienceItems.length).padStart(2, '0')}
                        </div>
                        <div className="mt-3 text-5xl lg:text-6xl font-extrabold tracking-tight text-[#E7EDF5] leading-[0.95]">{activeXp.org}</div>
                        <div className="mt-4 text-xl font-semibold text-[#60A5FA]">{activeXp.role}</div>
                        {!isPlaceholder(activeXp.dates) && <div className="mt-1 text-[#67788F]">{activeXp.dates}</div>}
                      </div>
                    )}
                  </div>
                </div>
                <ol data-fx="center" className="pv-xp-list relative">
                  <span className="pv-xp-rail" aria-hidden="true" />
                  <span className="pv-xp-fill" aria-hidden="true" />
                  {experienceItems.map((item, idx) => {
                    const dates = isPlaceholder(item.dates) ? null : item.dates;
                    const incoming = /incoming/i.test(item.role || '');
                    const current = !incoming && /present/i.test(dates || '');
                    const lit = idx <= xpActive;
                    return (
                      <li key={item.id} data-fx={idx === experienceItems.length - 1 ? 'focus-end' : 'focus'} data-xp className={`pv-xp-item${idx === xpActive ? ' is-active' : ''}`}>
                        <span
                          aria-hidden="true"
                          className={`pv-xp-node ${incoming ? 'is-incoming' : ''} ${lit ? 'is-lit' : ''}`}
                        />
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <h3 className="text-xl md:text-2xl font-semibold text-[#E7EDF5]">{item.org}</h3>
                          {(incoming || current) && (
                            <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium border ${incoming ? 'border-dashed border-[#2B4A75] text-[#93C5FD]' : 'border-[#2B4A75] text-[#60A5FA] bg-[#60A5FA]/10'}`}>
                              {incoming ? 'Incoming' : 'Current'}
                            </span>
                          )}
                        </div>
                        <p className="text-[#60A5FA] font-medium mt-0.5">{item.role}</p>
                        {dates && <p className="text-[#67788F] text-sm mt-1">{dates}</p>}
                        {!isPlaceholder(item.description) && (
                          <p className="mt-3 max-w-xl text-[#B8C4D4] text-[15px] leading-relaxed">{item.description}</p>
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
                      </li>
                    );
                  })}
                </ol>
              </div>
            </section>

            {/* ---------- Projects: featured cards stack on top of each other as you scroll ---------- */}
            <section className="w-full max-w-6xl mx-auto px-6 pt-28 md:pt-40 pb-10">
              <SectionHeading index="03" eyebrow="Projects" title="Things I've built">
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

              <div className="pv-stack">
                {showcase.map((item, idx) => {
                  const shots = screenshotsOf(item);
                  const viewable = shots.filter((s) => !s.cover);
                  return (
                    <article key={item.id} data-fx="cover" className="pv-stack-card" style={{ '--i': idx }}>
                      <div className="pv-stack-inner">
                        <div className="pv-stack-text">
                          <div className="font-mono text-sm text-[#4E6A93]">
                            {String(idx + 1).padStart(2, '0')} / {String(showcase.length).padStart(2, '0')}
                          </div>
                          <div className="mt-3 flex items-start justify-between gap-3">
                            <h3 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#E7EDF5] leading-[1.05]">{item.name}</h3>
                            {item.url && <ProjectLink item={item} className="mt-2" />}
                          </div>
                          {!isPlaceholder(item.description) && <p className="mt-3 text-[#B8C4D4] text-[15px] md:text-base leading-relaxed">{item.description}</p>}
                          <Tags tags={item.tags} />
                          {item.caseStudy && (
                            <button
                              type="button"
                              onClick={() => setStudyItem(item)}
                              className="mt-5 self-start inline-flex items-center gap-1.5 text-sm font-medium text-[#60A5FA] hover:text-[#93C5FD] transition-colors"
                            >
                              Read the write-up <span aria-hidden="true">→</span>
                            </button>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setShotViewer({ photos: viewable.length ? viewable : shots, index: 0 })}
                          className="pv-stack-shot group"
                          aria-label={`View ${item.name} screenshots`}
                        >
                          <img src={shots[0].thumb} alt={shots[0].caption || item.name} loading="lazy" />
                          <span className="absolute bottom-3 right-3 rounded-full border border-[#2B4A75] bg-[#0B0F1B]/85 px-2.5 py-1 text-xs font-medium text-[#C6D0DD]">
                            {viewable.length || shots.length} screenshots
                          </span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {otherProjects.length > 0 && (
                <div className="mt-20">
                  <div className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#67788F] mb-2">Also built</div>
                  <div className="border-t border-[#1A2130]">
                    {otherProjects.map((item, idx) => {
                      const isOpen = openId === item.id;
                      const description = isPlaceholder(item.description) ? null : item.description;
                      const details = (item.details || []).filter((d) => !isPlaceholder(d));
                      return (
                        <FadeUpCard key={item.id} delay={idx * 70} className="border-b border-[#1A2130]">
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => setOpenId(isOpen ? null : item.id)}
                            className="group w-full flex items-center gap-4 py-5 text-left"
                          >
                            <span className="font-mono text-sm text-[#4E6A93]">{String(showcase.length + idx + 1).padStart(2, '0')}</span>
                            <span className="text-2xl md:text-3xl font-bold tracking-tight text-[#E7EDF5] group-hover:text-[#60A5FA] group-hover:translate-x-1 transition-all">{item.name}</span>
                            <span className="ml-auto hidden md:flex flex-wrap justify-end gap-2">
                              {item.tags.slice(0, 3).map((t) => (
                                <span key={t} className="text-xs text-[#67788F]">{t}</span>
                              ))}
                            </span>
                            <span className={`flex-none text-[#60A5FA] transition-transform ${isOpen ? 'rotate-45' : ''}`} aria-hidden="true">+</span>
                          </button>
                          {isOpen && (
                            <div className="pb-6 pl-0 md:pl-10 max-w-3xl panel-reveal">
                              {description && <p className="text-[#B8C4D4] leading-relaxed">{description}</p>}
                              {details.length > 0 && (
                                <ul className="mt-3 space-y-1.5">
                                  {details.map((d, i) => (
                                    <li key={i} className="flex gap-2 text-sm text-[#96A3B6] leading-relaxed">
                                      <span className="text-[#60A5FA] mt-1 flex-shrink-0">•</span>
                                      <span>{d}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}
                              <div className="flex items-center gap-4">
                                <Tags tags={item.tags} />
                              </div>
                              {item.url && (
                                <a href={item.url} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#60A5FA] hover:text-[#93C5FD]">
                                  {isGithub(item.url) ? <><FaGithub /> View code</> : <><FaExternalLinkAlt /> Visit site</>}
                                </a>
                              )}
                            </div>
                          )}
                        </FadeUpCard>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>

            {/* ---------- Gallery: pinned; scrolling down moves the photos sideways ---------- */}
            {PHOTOS.length > 0 && (
              <section data-fx="pin" className="pv-gallery" style={{ height: `calc(100svh + ${galleryShift}px)` }}>
                <div ref={galleryStageRef} className="pv-gallery-stage">
                  <div className="w-full max-w-5xl mx-auto px-6">
                    <SectionHeading index="04" eyebrow="Photos" title="From my travels" />
                  </div>
                  <div ref={galleryTrackRef} className="pv-gallery-track" style={{ '--gx': galleryShift }}>
                    {PHOTOS.slice(0, PHOTO_STRIP_COUNT).map((p, idx) => (
                      <button
                        key={p.file}
                        type="button"
                        onClick={() => setPhotoIndex(idx)}
                        className="pv-photo group"
                        aria-label={p.location ? `Open photo from ${p.location}` : 'Open photo'}
                      >
                        <span className="pv-photo-frame">
                          <img src={p.thumb} alt={p.location ? `Photo taken in ${p.location}` : 'Photo'} loading="lazy" />
                        </span>
                        <span className="pv-photo-cap">
                          <span className="font-mono text-[#4E6A93]">{String(idx + 1).padStart(2, '0')}</span>
                          {p.location && <span className="truncate text-[#C6D0DD]">{p.location}</span>}
                          {p.date && <span className="ml-auto flex-none text-[#67788F]">{p.date}</span>}
                        </span>
                      </button>
                    ))}
                    {PHOTOS.length > PHOTO_STRIP_COUNT && (
                      <button type="button" onClick={() => setPhotoIndex(PHOTO_STRIP_COUNT)} className="pv-photo pv-photo-more">
                        <span className="pv-photo-frame">
                          <span className="text-4xl font-extrabold text-[#E7EDF5]">+{PHOTOS.length - PHOTO_STRIP_COUNT}</span>
                          <span className="mt-2 text-sm text-[#60A5FA]">see all photos →</span>
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* ---------- Outro ---------- */}
            <section data-fx="pass" className="pv-outro">
              <div className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#60A5FA]">What&apos;s next</div>
              <h2 className="pv-outro-title">Let&apos;s talk.</h2>
              <a
                href={`mailto:${about.contact.email}`}
                className="mt-8 inline-flex items-center gap-2.5 rounded-full bg-[#60A5FA] px-6 py-3 text-[#0B0F1B] font-semibold hover:bg-[#93C5FD] transition-colors"
              >
                <FaEnvelope /> {about.contact.email}
              </a>
              <div className="mt-6 flex justify-center gap-3">
                <SocialLink href={about.contact.github} label="GitHub"><FaGithub className="text-lg" /></SocialLink>
                <SocialLink href={about.contact.linkedin} label="LinkedIn"><FaLinkedin className="text-lg" /></SocialLink>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="mt-14 text-sm text-[#67788F] hover:text-[#60A5FA] transition-colors"
              >
                ← back to the desk
              </button>
            </section>
          </div>

          <div className="pv-progress" aria-hidden="true" />
          <button
            type="button"
            onClick={handleClose}
            aria-label="Back to desk"
            className="pv-back fixed top-5 right-5 z-[210] flex items-center gap-2 h-10 px-4 rounded-full border border-[#1E2532] bg-[#0B0F1B]/85 text-[#8A99AE] hover:text-[#60A5FA] hover:border-[#2A3242] transition-colors text-sm font-medium"
          >
            <FaArrowLeft className="text-xs" />
            Back to desk
          </button>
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
