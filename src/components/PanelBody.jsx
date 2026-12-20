import { useState } from 'react';
import content from '../data/content.json';
import { isPlaceholder } from '../utils/placeholder';
import profilePhoto from '../assets/akrisht_professional.jpg';
import Assistant from './Assistant';
import Gallery from './Gallery';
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
  const personalNote = isPlaceholder(about.personalNote) ? null : about.personalNote;
  const roles = (about.taglineWords || []).filter((w) => !isPlaceholder(w));

  const contacts = [
    { key: 'email', icon: <FaEnvelope style={{ flex: 'none' }} />, label: 'email', href: `mailto:${about.contact.email}` },
    { key: 'gh', icon: <FaGithub style={{ flex: 'none' }} />, label: 'github', href: about.contact.github },
    { key: 'in', icon: <FaLinkedin style={{ flex: 'none' }} />, label: 'linkedin', href: about.contact.linkedin },
  ];

  const skillRows = Object.entries(about.skills || {})
    .map(([label, items]) => ({ label, items: (items || []).filter((i) => !isPlaceholder(i)) }))
    .filter((row) => row.items.length);

  const sectionLabel = { fontSize: 9, color: '#67788F', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6 };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', gap: 14, alignItems: 'stretch' }}>
        <div className="about-photo" style={{ width: 96, flex: 'none', aspectRatio: '1 / 1', overflow: 'hidden', border: '1px solid #1E2532', background: '#0D1220' }}>
          <img src={profilePhoto} alt={about.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        </div>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6 }}>
          <div style={{ fontWeight: 600, fontSize: 20, color: '#E7EDF5', lineHeight: 1.1 }}>{about.name}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10.5, color: '#8A99AE' }}>
            <FaMapMarkerAlt style={{ color: '#60A5FA', flex: 'none' }} />
            {about.location}
          </div>
          {roles.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 2 }}>
              {roles.map((r) => (
                <span key={r} className="about-chip about-chip-accent">{r}</span>
              ))}
            </div>
          )}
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
        {personalNote && (
          <p style={{ margin: 0, paddingLeft: 10, borderLeft: '2px solid #2B4A75', color: '#8A99AE', fontSize: 11, lineHeight: 1.65, textWrap: 'pretty', fontStyle: 'italic' }}>{personalNote}</p>
        )}
      </div>

      {skillRows.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 12, borderTop: '1px solid #171D28' }}>
          {skillRows.map((row) => (
            <div key={row.label}>
              <div style={sectionLabel}>{row.label}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {row.items.map((it) => (
                  <span key={it} className="about-chip">{it}</span>
                ))}
              </div>
            </div>
          ))}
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

// Small status pill for current / upcoming roles.
function statusOf(dates) {
  if (!dates || isPlaceholder(dates)) return null;
  if (/present/i.test(dates)) return 'now';
  return null;
}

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

function WorkView({ items }) {
  const projects = items.filter((i) => i.type.includes('project'));
  const ordered = [...projects.filter((i) => i.featured), ...projects.filter((i) => !i.featured)];
  const { open, allOpen, toggle, toggleAll } = useOpenSet(ordered.map((i) => i.id));
  const [study, setStudy] = useState(null);

  return (
    <div>
      <ListHeader label="projects" count={ordered.length} allOpen={allOpen} onToggle={toggleAll} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {ordered.map((it) => {
          const isOpen = !!open[it.id];
          const dates = isPlaceholder(it.dates) ? null : it.dates;
          const description = isPlaceholder(it.description) ? null : it.description;
          const details = (it.details || []).filter((d) => !isPlaceholder(d));

          return (
            <div key={it.id} {...pressable(() => toggle(it.id), isOpen)} className={`panel-card is-clickable${it.featured ? ' is-featured' : ''}`}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ flex: 1, minWidth: 0, color: '#E7EDF5', fontSize: 12.5, fontWeight: 600 }}>{it.name}</span>
                {dates && <span style={{ flex: 'none', color: '#67788F', fontSize: 9.5 }}>{dates}</span>}
                <CardLink url={it.url} />
                <Chevron open={isOpen} />
              </div>
              {description && <p style={{ margin: '5px 0 0', color: '#96A3B6', fontSize: 10.5, lineHeight: 1.55, textWrap: 'pretty' }}>{description}</p>}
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
    </div>
  );
}

function ExperienceView({ items }) {
  const exp = items.filter((i) => i.type.includes('experience'));
  const { open, allOpen, toggle, toggleAll } = useOpenSet(exp.map((i) => i.id));
  const [study, setStudy] = useState(null);

  return (
    <div>
      <ListHeader label="experience" count={exp.length} allOpen={allOpen} onToggle={toggleAll} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {exp.map((it) => {
          const isOpen = !!open[it.id];
          const dates = isPlaceholder(it.dates) ? null : it.dates;
          const description = isPlaceholder(it.description) ? null : it.description;
          const details = (it.details || []).filter((d) => !isPlaceholder(d));
          const incoming = /incoming/i.test(it.role || '');
          const status = incoming ? 'incoming' : statusOf(dates);

          return (
            <div key={it.id} {...pressable(() => toggle(it.id), isOpen)} className="panel-card is-clickable">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 7 }}>
                  <span style={{ color: '#E7EDF5', fontSize: 12.5, fontWeight: 600 }}>{it.org}</span>
                  {status && <span className={`panel-pill${status === 'now' ? ' is-live' : ''}`}>{status}</span>}
                </span>
                {dates && <span style={{ flex: 'none', color: '#67788F', fontSize: 9.5 }}>{dates}</span>}
                <CardLink url={it.url} />
                <Chevron open={isOpen} />
              </div>
              <div style={{ color: '#60A5FA', fontSize: 10.5, marginTop: 3 }}>{it.role}</div>
              {description && <p style={{ margin: '6px 0 0', color: '#96A3B6', fontSize: 10.5, lineHeight: 1.55, textWrap: 'pretty' }}>{description}</p>}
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
    </div>
  );
}

// Each school's brand color, used as the card's accent edge and on its
// name in EducationView.
const SCHOOL_COLORS = {
  columbia: '#9FC8E8', // Columbia Blue
  bu: '#CC0000', // BU Red
};

function EducationView({ education }) {
  const roots = education.filter((e) => !e.parent);
  const expandable = roots.filter((e) => education.some((c) => c.parent === e.id));
  const { open, allOpen, toggle, toggleAll } = useOpenSet(expandable.map((e) => e.id));

  return (
    <div>
      <ListHeader label="education" count={roots.length} allOpen={allOpen} onToggle={expandable.length ? toggleAll : null} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {roots.map((e) => {
          const children = education.filter((c) => c.parent === e.id);
          const hasChildren = children.length > 0;
          const isOpen = !!open[e.id];
          const honors = (e.honors || []).filter((h) => !isPlaceholder(h));
          const detail = isPlaceholder(e.detail) ? null : e.detail;
          const schoolColor = SCHOOL_COLORS[e.id] || '#E7EDF5';

          return (
            <div
              key={e.id}
              {...(hasChildren ? pressable(() => toggle(e.id), isOpen) : {})}
              className={`panel-card${hasChildren ? ' is-clickable' : ''}`}
              style={{ borderLeft: `2px solid ${schoolColor}` }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ flex: 1, minWidth: 0, color: schoolColor, fontSize: 12.5, fontWeight: 600 }}>{e.school}</span>
                {!isPlaceholder(e.dates) && <span style={{ flex: 'none', color: '#67788F', fontSize: 9.5 }}>{e.dates}</span>}
                {hasChildren && <Chevron open={isOpen} />}
              </div>
              <div style={{ color: '#E7EDF5', fontSize: 11, marginTop: 3 }}>{e.degree}</div>
              {detail && <div style={{ color: '#67788F', fontSize: 10, marginTop: 2 }}>{detail}</div>}
              {honors.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
                  {honors.map((h) => (
                    <span key={h} className="about-chip about-chip-accent">{h}</span>
                  ))}
                </div>
              )}

              {hasChildren && isOpen && (
                <div className="panel-reveal" style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid #171D28', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {children.map((c) => (
                    <div key={c.id}>
                      <div style={{ ...LABEL, marginBottom: 6 }}>{c.school}</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {c.degree.split(' · ').filter(Boolean).map((x) => (
                          <span key={x} className="about-chip">{x}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function PanelBody({ view, large }) {
  let body = null;
  if (view === 'status') body = <StatusView large={large} />;
  else if (view === 'about') body = <AboutView about={content.about} />;
  else if (view === 'work') body = <WorkView items={content.items} />;
  else if (view === 'experience') body = <ExperienceView items={content.items} />;
  else if (view === 'education') body = <EducationView education={content.education} />;
  else if (view === 'gallery') body = <Gallery />;

  return (
    <div style={{ fontFamily: "'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace", color: '#C6D0DD', fontSize: 12, lineHeight: 1.38 }}>
      {body}
    </div>
  );
}
