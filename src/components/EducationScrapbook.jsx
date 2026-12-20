import { useCallback, useState } from 'react';
import { Lightbox } from './Gallery';
import { isPlaceholder } from '../utils/placeholder';

// The laptop's education panel, laid out as a scrapbook page: taped
// polaroids, honor stamps, sticky notes for roles, and a notebook page for
// classes. Everything is visible at once; photos open in the gallery viewer.
// The professional view keeps the plain version, so this one can be playful.
//
// Photos: src/photos/columbia/ (full ~1600px) + thumbs/ (~720px). Which photo
// goes where, and its caption, is set in content.json (education[].photos).

const FULL = import.meta.glob('../photos/columbia/*.jpg', { eager: true, import: 'default' });
const THUMBS = import.meta.glob('../photos/columbia/thumbs/*.jpg', { eager: true, import: 'default' });

function loadPhotos(list) {
  return (list || [])
    .map((m) => {
      const src = FULL[`../photos/columbia/${m.file}`];
      return src ? { ...m, src, thumb: THUMBS[`../photos/columbia/thumbs/${m.file}`] || src } : null;
    })
    .filter(Boolean);
}

const chipList = (text) => (text || '').split(' · ').map((x) => x.trim()).filter(Boolean);
const TERM = /\s*\(((?:Spring|Summer|Fall|Winter) \d{4})\)$/;

// Small, fixed tilts so the page looks hand-placed but renders the same every time.
const TILTS = [-4, 3, -2, 4, -3, 2];

function Polaroid({ photo, tilt, caption, onOpen, className = '', style }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`sb-polaroid ${className}`}
      style={{ '--tilt': `${tilt}deg`, ...style }}
      title={photo.caption || undefined}
    >
      <span className="sb-tape" aria-hidden="true" />
      <img src={photo.thumb} alt={photo.caption || 'Photo'} loading="lazy" />
      <span className="sb-polaroid-caption">{caption ?? photo.caption}</span>
    </button>
  );
}

function SchoolPage({ school, clubsEntry, courseEntry, roles, openViewer }) {
  const campus = loadPhotos(school.photos);
  const honors = (school.honors || []).filter((h) => !isPlaceholder(h));
  const detail = isPlaceholder(school.detail) ? null : school.detail;

  const clubs = chipList(clubsEntry?.degree).map((name) => ({
    name,
    photos: loadPhotos(clubsEntry?.photos?.[name]),
    // A label under the club: set in content.json (clubs entry "roles"), or the role held there.
    role: clubsEntry?.roles?.[name] || roles.find((r) => r.org === name)?.role.toLowerCase(),
  }));
  const photoClubs = clubs.filter((c) => c.photos.length > 0);
  const tagClubs = clubs.filter((c) => c.photos.length === 0);

  const courses = chipList(courseEntry?.degree);
  const done = courses.filter((c) => !TERM.test(c));
  const upcoming = courses.filter((c) => TERM.test(c));
  const nextTerm = upcoming[0]?.match(TERM)?.[1];

  return (
    <div className="sb-page">
      {/* Title block + honor stamps */}
      <div className="sb-title">
        <div className="sb-hand sb-h1">{school.school}</div>
        <div className="sb-sub">
          {school.degree}
          {!isPlaceholder(school.dates) && <span className="sb-dim"> · {school.dates}</span>}
        </div>
        {detail && <div className="sb-sub sb-dim">{detail}</div>}
        {honors.length > 0 && (
          <div className="sb-stamps">
            {honors.map((h, i) => (
              <span key={h} className="sb-stamp" style={{ '--tilt': `${TILTS[(i + 2) % TILTS.length] / 2}deg` }}>{h}</span>
            ))}
          </div>
        )}
      </div>

      {/* Campus polaroids */}
      {campus.length > 0 && (
        <div className="sb-campus">
          {campus.map((p, i) => (
            <Polaroid key={p.file} photo={p} tilt={TILTS[i % TILTS.length]} onOpen={() => openViewer(campus, i)} />
          ))}
        </div>
      )}

      {/* Roles as sticky notes */}
      {roles.length > 0 && (
        <>
          <div className="sb-hand sb-label">what i do here</div>
          <div className="sb-notes">
            {roles.map((r, i) => (
              <div key={r.id} className="sb-note" style={{ '--tilt': `${i % 2 ? 1.5 : -1.5}deg` }}>
                <span className="sb-pin" aria-hidden="true" />
                <div className="sb-note-role">{r.role}</div>
                <div className="sb-note-org">{r.org}{!isPlaceholder(r.dates) && ` · ${r.dates}`}</div>
                {!isPlaceholder(r.description) && <div className="sb-note-body">{r.description}</div>}
              </div>
            ))}
          </div>
        </>
      )}

      {/* Clubs: photo clubs as polaroids (stacked when there are several), the rest as tags */}
      {clubs.length > 0 && (
        <>
          <div className="sb-hand sb-label">{(clubsEntry.school || 'clubs').toLowerCase()}</div>
          {photoClubs.length > 0 && (
            <div className="sb-clubs">
              {photoClubs.map((c, ci) => (
                <div key={c.name} className="sb-stack">
                  {c.photos.slice(1, 2).map((p) => (
                    <Polaroid
                      key={p.file}
                      photo={p}
                      tilt={TILTS[(ci + 3) % TILTS.length]}
                      caption=""
                      className="sb-stack-back"
                      onOpen={() => openViewer(c.photos, 1)}
                    />
                  ))}
                  <Polaroid
                    photo={c.photos[0]}
                    tilt={TILTS[(ci + 1) % TILTS.length]}
                    caption={c.name.replace(/^Columbia /, '').toLowerCase()}
                    onOpen={() => openViewer(c.photos, 0)}
                  />
                </div>
              ))}
            </div>
          )}
          {tagClubs.length > 0 && (
            <div className="sb-tags">
              {tagClubs.map((c, i) => (
                <span key={c.name} className="sb-tag" style={{ '--tilt': `${TILTS[(i + 4) % TILTS.length] / 3}deg` }}>
                  {c.name}
                  {c.role && <span className="sb-tag-role">{c.role}</span>}
                </span>
              ))}
            </div>
          )}
        </>
      )}

      {/* Classes on a notebook page */}
      {courses.length > 0 && (
        <>
          <div className="sb-hand sb-label">classes</div>
          <div className="sb-notebook">
            {done.map((c) => (
              <div key={c} className="sb-line"><span className="sb-check">✓</span>{c}</div>
            ))}
            {upcoming.length > 0 && (
              <>
                <div className="sb-line sb-hand sb-line-head">up next · {nextTerm.toLowerCase()}</div>
                {upcoming.map((c) => (
                  <div key={c} className="sb-line sb-line-next"><span className="sb-check">○</span>{c.replace(TERM, '')}</div>
                ))}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default function EducationScrapbook({ education, items }) {
  const [viewer, setViewer] = useState(null);
  const openViewer = useCallback((photos, index) => setViewer({ photos, index }), []);
  const closeViewer = useCallback(() => setViewer(null), []);
  const stepViewer = useCallback((d) => setViewer((v) => v && { ...v, index: (v.index + d + v.photos.length) % v.photos.length }), []);

  const schools = education.filter((e) => !e.parent);

  return (
    <div className="sb">
      {schools.map((s) => {
        const children = education.filter((c) => c.parent === s.id);
        const word = s.school.split(' ')[0].toLowerCase();
        return (
          <SchoolPage
            key={s.id}
            school={s}
            clubsEntry={children.find((c) => /club|activit/i.test(c.school))}
            courseEntry={children.find((c) => /course/i.test(c.school))}
            roles={items.filter((i) => i.role && (i.org || '').toLowerCase().includes(word))}
            openViewer={openViewer}
          />
        );
      })}
      {viewer && <Lightbox photos={viewer.photos} index={viewer.index} onClose={closeViewer} onStep={stepViewer} />}
    </div>
  );
}
