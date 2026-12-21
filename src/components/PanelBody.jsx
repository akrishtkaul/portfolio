import { useState } from 'react';
import content from '../data/content.json';
import { isPlaceholder } from '../utils/placeholder';
import { screenshotsOf } from '../utils/screenshots';
import profilePhoto from '../assets/akrisht_professional.jpg';
import Assistant from './Assistant';
import Gallery, { Lightbox } from './Gallery';
import EducationScrapbook from './EducationScrapbook';
import ExperienceGraph from './ExperienceGraph';
import CaseStudy from './CaseStudy';
import NowPlaying from './NowPlaying';
import { FaEnvelope, FaExternalLinkAlt, FaGithub, FaGraduationCap, FaLinkedin, FaMapMarkerAlt } from 'react-icons/fa';

function stripUrl(url) {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
}

function StatusView({ large }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 11.5 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, fontSize: 11.5, borderBottom: '1px dotted #1A202C', paddingBottom: 5 }}>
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
  const facts = (about.quickFacts || []).filter((f) => !isPlaceholder(f));

  const contacts = [
    { key: 'email', icon: <FaEnvelope style={{ flex: 'none' }} />, label: 'email', href: `mailto:${about.contact.email}` },
    { key: 'gh', icon: <FaGithub style={{ flex: 'none' }} />, label: 'github', href: about.contact.github },
    { key: 'in', icon: <FaLinkedin style={{ flex: 'none' }} />, label: 'linkedin', href: about.contact.linkedin },
  ];

  const skillRows = Object.entries(about.skills || {})
    .map(([label, items]) => ({ label, items: (items || []).filter((i) => !isPlaceholder(i)) }))
    .filter((row) => row.items.length);

  const sectionLabel = { fontSize: 10, color: '#67788F', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6 };
  const activeStack = skillRows[Math.min(stackTab, skillRows.length - 1)];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
        <div style={{ position: 'relative', width: 92, flex: 'none' }}>
          <div className="about-photo" style={{ aspectRatio: '1 / 1', overflow: 'hidden', border: '1px solid #2B4A75', background: '#0D1220' }}>
            <img src={profilePhoto} alt={about.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          </div>
          <span className="about-photo-dot" title="online" aria-hidden="true" />
        </div>
        <div style={{ flex: '3 1 190px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
          <div style={{ fontWeight: 700, fontSize: 21, color: '#E7EDF5', lineHeight: 1.1, letterSpacing: '-0.01em' }}>{about.name}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 2, fontSize: 10.5, color: '#8A99AE' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <FaMapMarkerAlt style={{ color: '#60A5FA', flex: 'none', width: 11 }} />
              {about.location}
            </span>
            {facts.map((f) => (
              <span key={f} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <FaGraduationCap style={{ color: '#60A5FA', flex: 'none', width: 11 }} />
                {f}
              </span>
            ))}
          </div>
          {/* Handles sit in the header, left-aligned under the name. */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 4 }}>
            {contacts.map(({ key, icon, label, href }) => (
              <a key={key} href={href} target="_blank" rel="noreferrer" className="about-link" style={{ flex: "none", padding: "3px 7px", gap: 5, fontSize: 10.5 }}>
                {icon}
                <span>{label}</span>
              </a>
            ))}
          </div>
        </div>
        <NowPlaying />
      </div>

      {/* Two columns: bio on the left; off the clock + stack box on the right.
          Wraps to one column when the panel is narrow. */}
      <div className="about-cols">
        <div className="about-col-bio">
          {bioParas.map((p, i) => (
            <p key={i} style={{ margin: 0, color: '#D5DDE8', fontSize: 12, lineHeight: 1.7, textWrap: 'pretty' }}>{p}</p>
          ))}
          {about.bioHint && !isPlaceholder(about.bioHint) && (
            <p style={{ margin: '2px 0 0', color: '#67788F', fontSize: 11.5, fontStyle: 'italic', lineHeight: 1.6 }}>{about.bioHint}</p>
          )}
        </div>

        <div className="about-col-side">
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
            <div className="panel-card about-stack">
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
              <div key={activeStack.label} className="panel-reveal" style={{ display: 'flex', flexWrap: 'wrap', alignContent: 'flex-start', gap: 4, marginTop: 9 }}>
                {activeStack.items.map((it) => (
                  <span key={it} className="about-chip">{it}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const LABEL = { fontSize: 10, color: '#67788F', letterSpacing: '0.12em', textTransform: 'uppercase' };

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

function Bullets({ items }) {
  return (
    <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
      {items.map((d, i) => (
        <li key={i} style={{ display: 'flex', gap: 7, alignItems: 'flex-start' }}>
          <span style={{ flex: 'none', width: 4, height: 4, marginTop: 6, background: '#60A5FA' }} />
          <span style={{ flex: 1, minWidth: 0, color: '#AEBBCB', fontSize: 11, lineHeight: 1.6, textWrap: 'pretty' }}>{d}</span>
        </li>
      ))}
    </ul>
  );
}

// Projects panel: a home screen of app icons (public/icons/apps/<id>.png,
// 32x32 pixel sprites). Opening an app shows that project's page.
function AppIcon({ item, onOpen }) {
  return (
    <button type="button" className="app-icon" onClick={() => onOpen(item.id)} title={item.name}>
      <img className="app-icon-img" src={`/icons/apps/${item.id}.png`} alt="" />
      <span className="app-icon-label">{item.appName || item.name}</span>
    </button>
  );
}

function AppPage({ item, onBack, onStudy, onViewer }) {
  const description = isPlaceholder(item.description) ? null : item.description;
  const details = (item.details || []).filter((d) => !isPlaceholder(d));
  // A composed cover ("cover": true) is for the professional view's wide frames;
  // the app page shows the individual screens instead.
  const all = screenshotsOf(item);
  const screens = all.filter((sh) => !sh.cover);
  const shots = screens.length ? screens : all;
  return (
    <div className="panel-reveal">
      <button type="button" className="panel-text-btn" onClick={onBack} style={{ marginBottom: 10 }}>
        ← apps
      </button>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <img src={`/icons/apps/${item.id}.png`} alt="" style={{ width: 64, height: 64, imageRendering: 'pixelated', flex: 'none' }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ color: '#E7EDF5', fontSize: 14, fontWeight: 600 }}>{item.name}</div>
          {item.url && (
            <a href={item.url} target="_blank" rel="noreferrer" className="xp-link app-page-link" title={stripUrl(item.url)}>
              <FaExternalLinkAlt style={{ flex: 'none' }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{stripUrl(item.url)}</span>
            </a>
          )}
        </div>
      </div>
      {description && <p style={{ margin: '10px 0 0', color: '#96A3B6', fontSize: 11, lineHeight: 1.55, textWrap: 'pretty' }}>{description}</p>}
      {shots.length > 0 && (
        // App Store-style row: large screenshots at their own aspect ratio, scrolling sideways.
        <div className="app-shots no-scrollbar">
          {shots.map((sh, i) => (
            <button key={sh.file} type="button" className="gallery-tile app-shot" title={sh.caption || undefined} onClick={() => onViewer({ photos: shots, index: i })}>
              <img src={sh.thumb} alt={sh.caption || 'Screenshot'} loading="lazy" />
            </button>
          ))}
        </div>
      )}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 9 }}>
        {item.tags.map((t) => (
          <span key={t} className="about-chip">{t}</span>
        ))}
      </div>
      {details.length > 0 && (
        <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid #171D28' }}>
          <Bullets items={details} />
        </div>
      )}
      {item.caseStudy && (
        <button type="button" className="panel-text-btn" style={{ marginTop: 10, color: '#60A5FA', fontSize: 11 }} onClick={() => onStudy(item)}>
          read the write-up →
        </button>
      )}
    </div>
  );
}

function WorkView({ items }) {
  const projects = items.filter((i) => i.type.includes('project'));
  // Projects with screenshots first, then ones with a link, then the rest
  // (stable within each group, so content.json order breaks ties).
  const rank = (i) => (screenshotsOf(i).length ? 0 : i.url ? 1 : 2);
  const ordered = [...projects].sort((a, b) => rank(a) - rank(b));
  const [openId, setOpenId] = useState(null);
  const [study, setStudy] = useState(null);
  const [viewer, setViewer] = useState(null);
  const current = ordered.find((i) => i.id === openId);

  return (
    <div>
      {current ? (
        <AppPage item={current} onBack={() => setOpenId(null)} onStudy={setStudy} onViewer={setViewer} />
      ) : (
        <>
          <ListHeader label="projects" count={ordered.length} />
          <div className="app-grid">
            {ordered.map((it) => (
              <AppIcon key={it.id} item={it} onOpen={setOpenId} />
            ))}
          </div>
        </>
      )}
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
