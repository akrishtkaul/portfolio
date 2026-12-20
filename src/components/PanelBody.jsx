import { useState } from 'react';
import content from '../data/content.json';
import { isPlaceholder } from '../utils/placeholder';
import profilePhoto from '../assets/akrisht_professional.jpg';
import Assistant from './Assistant';
import Gallery, { Lightbox } from './Gallery';
import EducationScrapbook from './EducationScrapbook';
import ExperienceGraph from './ExperienceGraph';
import CaseStudy from './CaseStudy';
import { FaChevronDown, FaEnvelope, FaExternalLinkAlt, FaGithub, FaLinkedin, FaMapMarkerAlt } from 'react-icons/fa';

function stripUrl(url) {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
}

function StatusView({ large }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 11 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, fontSize: 11, borderBottom: '1px dotted #1A202C', paddingBottom: 5 }}>
        <span style={{ color: '#67788F' }}>visitor@akrisht</span>
        <span style={{ color: '#3D4658' }}>:</span>
        <span style={{ color: '#67788F' }}>~$</span>
        <span style={{ color: '#93C5FD' }}>ask --live</span>
      </div>

      <Assistant large={large} />
    </div>
  );
}

function AboutView({ about }) {
  const bioParas = (about.bio || []).filter((p) => !isPlaceholder(p));
  const hobbies = (about.hobbies || []).filter((h) => !isPlaceholder(h));
  const [stackTab, setStackTab] = useState(0);
  const roles = (about.taglineWords || []).filter((w) => !isPlaceholder(w)).map((w) => w.toLowerCase());
  const facts = (about.quickFacts || []).filter((f) => !isPlaceholder(f));

  const contacts = [
    { key: 'email', icon: <FaEnvelope style={{ flex: 'none' }} />, label: 'email', href: `mailto:${about.contact.email}` },
    { key: 'gh', icon: <FaGithub style={{ flex: 'none' }} />, label: 'github', href: about.contact.github },
    { key: 'in', icon: <FaLinkedin style={{ flex: 'none' }} />, label: 'linkedin', href: about.contact.linkedin },
  ];

  const skillRows = Object.entries(about.skills || {})
    .map(([label, items]) => ({ label, items: (items || []).filter((i) => !isPlaceholder(i)) }))
    .filter((row) => row.items.length);

  const sectionLabel = { fontSize: 9, color: '#67788F', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6 };
  const activeStack = skillRows[Math.min(stackTab, skillRows.length - 1)];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <div style={{ position: 'relative', width: 92, flex: 'none' }}>
          <div className="about-photo" style={{ aspectRatio: '1 / 1', overflow: 'hidden', border: '1px solid #2B4A75', background: '#0D1220' }}>
            <img src={profilePhoto} alt={about.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          </div>
          <span className="about-photo-dot" title="online" aria-hidden="true" />
        </div>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
          <div style={{ fontWeight: 700, fontSize: 21, color: '#E7EDF5', lineHeight: 1.1, letterSpacing: '-0.01em' }}>{about.name}</div>
          {roles.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: 7, rowGap: 1, fontSize: 11, color: '#60A5FA', lineHeight: 1.45 }}>
              {roles.map((r, i) => (
                <span key={r} style={{ display: 'inline-flex', gap: 7 }}>
                  {i > 0 && <span style={{ color: '#2E4466' }}>·</span>}
                  {r}
                </span>
              ))}
            </div>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 8, rowGap: 2, fontSize: 10, color: '#8A99AE' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <FaMapMarkerAlt style={{ color: '#60A5FA', flex: 'none' }} />
              {about.location}
            </span>
            {facts.map((f) => (
              <span key={f} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span style={{ color: '#2E3A4F' }}>·</span>
                {f}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6 }}>
        {contacts.map(({ key, icon, label, href }) => (
          <a key={key} href={href} target="_blank" rel="noreferrer" className="about-link">
            {icon}
            <span>{label}</span>
          </a>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        {bioParas.map((p, i) => (
          <p key={i} style={{ margin: 0, color: i === 0 ? '#D5DDE8' : '#AEBBCB', fontSize: 11.5, lineHeight: 1.7, textWrap: 'pretty' }}>{p}</p>
        ))}
      </div>

      {hobbies.length > 0 && (
        <div>
          <div style={sectionLabel}>off the clock</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {hobbies.map((h) => (
              <span key={h} className="about-chip">{h}</span>
            ))}
          </div>
        </div>
      )}

      {activeStack && (
        <div className="panel-card">
          <div style={{ ...sectionLabel, marginBottom: 8 }}>stack</div>
          <div className="about-tabs" role="tablist">
            {skillRows.map((row, i) => (
              <button
                key={row.label}
                type="button"
                role="tab"
                aria-selected={row === activeStack}
                className={`about-tab${row === activeStack ? ' is-active' : ''}`}
                onClick={() => setStackTab(i)}
              >
                {row.label}
              </button>
            ))}
          </div>
          <div key={activeStack.label} className="panel-reveal" style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 9 }}>
            {activeStack.items.map((it) => (
              <span key={it} className="about-chip">{it}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Props that make a non-button element act like one for keyboard users:
// focusable with Tab, activated with Enter or Space.
function pressable(onPress, expanded) {
  return {
    role: 'button',
    tabIndex: 0,
    'aria-expanded': expanded,
    onClick: onPress,
    onKeyDown: (e) => {
      if (e.target !== e.currentTarget) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onPress();
      }
    },
  };
}

const LABEL = { fontSize: 9, color: '#67788F', letterSpacing: '0.12em', textTransform: 'uppercase' };

function CardLink({ url }) {
  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="panel-card-link" title={stripUrl(url)}>
      <FaExternalLinkAlt />
    </a>
  );
}

function ListHeader({ label, count, allOpen, onToggle }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
      <span style={LABEL}>
        {label} <span style={{ color: '#3D4658' }}>· {count}</span>
      </span>
      {onToggle && (
        <button type="button" onClick={onToggle} className="panel-text-btn">
          {allOpen ? 'collapse all' : 'expand all'}
        </button>
      )}
    </div>
  );
}

function Chevron({ open }) {
  return <FaChevronDown className="panel-chevron" style={{ transform: open ? 'rotate(180deg)' : 'none' }} />;
}

function Bullets({ items }) {
  return (
    <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
      {items.map((d, i) => (
        <li key={i} style={{ display: 'flex', gap: 7, alignItems: 'flex-start' }}>
          <span style={{ flex: 'none', width: 4, height: 4, marginTop: 6, background: '#60A5FA' }} />
          <span style={{ flex: 1, minWidth: 0, color: '#AEBBCB', fontSize: 10.5, lineHeight: 1.6, textWrap: 'pretty' }}>{d}</span>
        </li>
      ))}
    </ul>
  );
}

function useOpenSet(ids) {
  const [open, setOpen] = useState({});
  const allOpen = ids.length > 0 && ids.every((id) => open[id]);
  const toggle = (id) => setOpen((s) => ({ ...s, [id]: !s[id] }));
  const toggleAll = () => setOpen(Object.fromEntries(ids.map((id) => [id, !allOpen])));
  return { open, allOpen, toggle, toggleAll };
}

// Project screenshots: src/photos/projects/ (full ~1600px) + thumbs/ (~720px),
// listed per project in content.json (items[].screenshots).
const SHOT_FULL = import.meta.glob('../photos/projects/*.jpg', { eager: true, import: 'default' });
const SHOT_THUMBS = import.meta.glob('../photos/projects/thumbs/*.jpg', { eager: true, import: 'default' });
function screenshotsOf(it) {
  return (it.screenshots || [])
    .map((m) => {
      const src = SHOT_FULL[`../photos/projects/${m.file}`];
      return src ? { ...m, src, thumb: SHOT_THUMBS[`../photos/projects/thumbs/${m.file}`] || src } : null;
    })
    .filter(Boolean);
}

// Shows up to three thumbnails; the third says "+N" when there are more.
// Every screenshot is still reachable in the viewer.
function ScreenshotStrip({ shots, onOpen }) {
  const shown = shots.slice(0, 3);
  const extra = shots.length - shown.length;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${shown.length}, 1fr)`, gap: 5, marginTop: 9 }}>
      {shown.map((s, i) => (
        <button
          key={s.file}
          type="button"
          className="gallery-tile"
          title={s.caption || undefined}
          onClick={(e) => {
            e.stopPropagation();
            onOpen(i);
          }}
          style={{ position: 'relative', display: 'block', padding: 0, aspectRatio: '16 / 9', overflow: 'hidden', border: '1px solid #1E2532', background: '#0D1220', cursor: 'zoom-in' }}
        >
          <img src={s.thumb} alt={s.caption || 'Screenshot'} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block' }} />
          {extra > 0 && i === shown.length - 1 && (
            <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(4, 6, 12, 0.62)', color: '#E7EDF5', fontSize: 13, fontWeight: 600 }}>
              +{extra}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

function WorkView({ items }) {
  const projects = items.filter((i) => i.type.includes('project'));
  // Projects with screenshots first, then ones with a link, then the rest
  // (stable within each group, so content.json order breaks ties).
  const rank = (i) => (screenshotsOf(i).length ? 0 : i.url ? 1 : 2);
  const ordered = [...projects].sort((a, b) => rank(a) - rank(b));
  const { open, allOpen, toggle, toggleAll } = useOpenSet(ordered.map((i) => i.id));
  const [study, setStudy] = useState(null);
  const [viewer, setViewer] = useState(null);

  return (
    <div>
      <ListHeader label="projects" count={ordered.length} allOpen={allOpen} onToggle={toggleAll} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {ordered.map((it) => {
          const isOpen = !!open[it.id];
          const description = isPlaceholder(it.description) ? null : it.description;
          const details = (it.details || []).filter((d) => !isPlaceholder(d));

          return (
            <div key={it.id} {...pressable(() => toggle(it.id), isOpen)} className={`panel-card is-clickable${it.featured ? ' is-featured' : ''}`}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ flex: 1, minWidth: 0, color: '#E7EDF5', fontSize: 12.5, fontWeight: 600 }}>{it.name}</span>
                <CardLink url={it.url} />
                <Chevron open={isOpen} />
              </div>
              {description && <p style={{ margin: '5px 0 0', color: '#96A3B6', fontSize: 10.5, lineHeight: 1.55, textWrap: 'pretty' }}>{description}</p>}
              {screenshotsOf(it).length > 0 && (
                <ScreenshotStrip shots={screenshotsOf(it)} onOpen={(i) => setViewer({ photos: screenshotsOf(it), index: i })} />
              )}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
                {it.tags.map((t) => (
                  <span key={t} className="about-chip">{t}</span>
                ))}
              </div>
              {isOpen && details.length > 0 && (
                <div className="panel-reveal" style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid #171D28' }}>
                  <Bullets items={details} />
                  {it.caseStudy && (
                    <button
                      type="button"
                      className="panel-text-btn"
                      style={{ marginTop: 10, color: '#60A5FA', fontSize: 10.5 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setStudy(it);
                      }}
                    >
                      read the write-up →
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {study && <CaseStudy item={study} onClose={() => setStudy(null)} />}
      {viewer && (
        <Lightbox
          photos={viewer.photos}
          index={viewer.index}
          onClose={() => setViewer(null)}
          onStep={(d) => setViewer((v) => ({ ...v, index: (v.index + d + v.photos.length) % v.photos.length }))}
        />
      )}
    </div>
  );
}

export default function PanelBody({ view, large }) {
  let body = null;
  if (view === 'status') body = <StatusView large={large} />;
  else if (view === 'about') body = <AboutView about={content.about} />;
  else if (view === 'work') body = <WorkView items={content.items} />;
  else if (view === 'experience') body = <ExperienceGraph items={content.items} />;
  else if (view === 'education') body = <EducationScrapbook education={content.education} items={content.items} />;
  else if (view === 'gallery') body = <Gallery />;

  return (
    <div style={{ fontFamily: "'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace", color: '#C6D0DD', fontSize: 12, lineHeight: 1.38 }}>
      {body}
    </div>
  );
}
