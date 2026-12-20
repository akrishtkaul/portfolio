import { useState } from 'react';
import { FaExternalLinkAlt } from 'react-icons/fa';
import CaseStudy from './CaseStudy';
import { isPlaceholder } from '../utils/placeholder';

// The laptop's experience panel, drawn as `git log --graph`: a "main" trunk
// (the career), one branch per role that forks off when the role starts and
// merges back when it ends, HEAD at today, and the next role as a dashed
// commit past HEAD. Overlapping roles show up as parallel branches.
// Clicking a commit opens its "diff": the role's bullets as + lines.

const MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
const SEASONS = { spring: [0, 4], summer: [5, 7], fall: [8, 11], winter: [11, 11] };

// "Sep 2025" -> months since year 0; seasons and bare years give a range.
function parsePoint(text) {
  const s = text.trim().toLowerCase();
  let m = s.match(/^([a-z]{3})[a-z]* (\d{4})$/);
  if (m && m[1] in MONTHS) {
    const v = Number(m[2]) * 12 + MONTHS[m[1]];
    return [v, v];
  }
  m = s.match(/^(spring|summer|fall|winter) (\d{4})$/);
  if (m) return SEASONS[m[1]].map((mo) => Number(m[2]) * 12 + mo);
  m = s.match(/^(\d{4})$/);
  if (m) return [Number(m[1]) * 12, Number(m[1]) * 12 + 11];
  return null;
}

function parseRange(dates) {
  if (!dates || isPlaceholder(dates)) return null;
  const [a, b] = dates.split(/\s+[-–]\s+/);
  const start = parsePoint(a);
  if (!start) return null;
  if (!b) return { start: start[0], end: start[1] };
  if (/present/i.test(b)) return { start: start[0], end: Infinity };
  const end = parsePoint(b);
  return { start: start[0], end: end ? end[1] : start[1] };
}

const NOW = (() => {
  const d = new Date();
  return d.getFullYear() * 12 + d.getMonth();
})();
const label = (v) => `${Object.keys(MONTHS)[v % 12].replace(/^./, (c) => c.toUpperCase())} ${Math.floor(v / 12)}`;

// A short, stable fake commit hash per role, purely decorative.
function hashOf(id) {
  let h = 2166136261;
  for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, '0').slice(0, 7);
}

const LANE = 13;
const NODE_Y = 13;
const laneX = (l) => 7 + l * LANE;
const DIM = '#2E4466';
const LIT = '#60A5FA';

function buildGraph(items) {
  const roles = items
    .filter((i) => i.type.includes('experience'))
    .map((i) => ({ item: i, ...parseRange(i.dates) }))
    .filter((r) => Number.isFinite(r.start));

  const past = roles.filter((r) => r.start <= NOW).sort((a, b) => a.start - b.start || (a.end === Infinity) - (b.end === Infinity));
  const future = roles.filter((r) => r.start > NOW).sort((a, b) => b.start - a.start);

  // Lanes: 0 is main; reuse a lane once its previous role has ended.
  const laneEnds = [];
  for (const r of past) {
    let l = laneEnds.findIndex((end) => end < r.start);
    if (l === -1) l = laneEnds.length;
    laneEnds[l] = r.end;
    r.lane = l + 1;
  }
  const laneCount = laneEnds.length + 1;
  const root = past.length ? Math.min(...past.map((r) => r.start)) : NOW;

  // Rows newest first: future commits, HEAD, then roles by start, then the root.
  const rows = [
    ...future.map((r) => ({ kind: 'future', role: r, t: r.start })),
    { kind: 'head', t: NOW },
    ...[...past].reverse().map((r) => ({ kind: 'commit', role: r, t: r.start })),
    { kind: 'root', t: root - 0.5 },
  ];

  // For each row, which lanes pass through, end, or merge there. A branch
  // passes through a row that sits above its own commit (later, or the same
  // month but listed above) while the role was still going.
  const rowOf = new Map(rows.map((row, i) => [row.role, i]));
  const isThrough = (r, row, i) =>
    (row.kind === 'commit' || row.kind === 'head') && rowOf.get(r) > i && row.t <= r.end;
  rows.forEach((row, idx) => {
    row.segs = [];
    for (const r of past) {
      const through = isThrough(r, row, idx);
      const own = row.role === r;
      if (!through && !own) continue;
      // Is there a later (higher) row this branch still runs through?
      const continues = rows.slice(0, idx).some((above, j) => isThrough(r, above, j));
      if (row.kind === 'head') {
        row.segs.push({ role: r, type: 'toHead' });
      } else if (own) {
        row.segs.push({ role: r, type: continues ? 'nodeUp' : r.end === Infinity ? 'nodeUp' : 'nodeMerge' });
      } else {
        row.segs.push({ role: r, type: continues || r.end === Infinity ? 'full' : 'merge' });
      }
    }
  });
  return { rows, laneCount, hasFuture: future.length > 0 };
}

function GraphCell({ row, laneCount, lit, hasFuture }) {
  const w = laneX(laneCount - 1) + 7;
  const x0 = laneX(0);
  const stroke = (r) => (lit === r.item.id ? LIT : DIM);
  const sw = (r) => (lit === r.item.id ? 2 : 1.5);

  // Main trunk: solid from the root up to HEAD, dashed from HEAD to future commits.
  const trunk = (() => {
    if (row.kind === 'root') return <line x1={x0} x2={x0} y1={0} y2={NODE_Y} stroke={DIM} strokeWidth={1.5} />;
    if (row.kind === 'future') return <line x1={x0} x2={x0} y1={NODE_Y} y2="100%" stroke={DIM} strokeWidth={1.5} strokeDasharray="3 3" />;
    if (row.kind === 'head') {
      return (
        <>
          <line x1={x0} x2={x0} y1={NODE_Y} y2="100%" stroke={DIM} strokeWidth={1.5} />
          {hasFuture && <line x1={x0} x2={x0} y1={0} y2={NODE_Y} stroke={DIM} strokeWidth={1.5} strokeDasharray="3 3" />}
        </>
      );
    }
    return <line x1={x0} x2={x0} y1={0} y2="100%" stroke={DIM} strokeWidth={1.5} />;
  })();

  return (
    // The wrapper takes the row's height (set by the text); the SVG fills it.
    // (An SVG on its own would default to 150px tall.)
    <div style={{ position: 'relative', flex: 'none', width: w, minHeight: 26 }} aria-hidden="true">
    <svg width={w} height="100%" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      {trunk}
      {row.segs.map(({ role: r, type }) => {
        const x = laneX(r.lane);
        const c = stroke(r);
        const k = r.item.id;
        if (type === 'full') return <line key={k} x1={x} x2={x} y1={0} y2="100%" stroke={c} strokeWidth={sw(r)} />;
        if (type === 'toHead') {
          return (
            <g key={k}>
              <line x1={x} x2={x} y1={NODE_Y} y2="100%" stroke={c} strokeWidth={sw(r)} />
              <circle cx={x} cy={NODE_Y} r={2} fill={c} />
            </g>
          );
        }
        if (type === 'merge') {
          return (
            <g key={k}>
              <line x1={x} x2={x} y1={NODE_Y + 4} y2="100%" stroke={c} strokeWidth={sw(r)} />
              <path d={`M ${x} ${NODE_Y + 4} Q ${x} ${NODE_Y - 6} ${x0} ${NODE_Y - 8}`} fill="none" stroke={c} strokeWidth={sw(r)} />
            </g>
          );
        }
        // Own commit: fork off main below the node, then go up (or merge right back).
        const fork = <path d={`M ${x0} ${NODE_Y + 16} Q ${x} ${NODE_Y + 14} ${x} ${NODE_Y}`} fill="none" stroke={c} strokeWidth={sw(r)} />;
        const up =
          type === 'nodeUp' ? (
            <line x1={x} x2={x} y1={0} y2={NODE_Y} stroke={c} strokeWidth={sw(r)} />
          ) : (
            <path d={`M ${x} ${NODE_Y} Q ${x} ${0} ${x0} ${-2}`} fill="none" stroke={c} strokeWidth={sw(r)} />
          );
        return (
          <g key={k}>
            {fork}
            {up}
            <circle cx={x} cy={NODE_Y} r={lit === k ? 5 : 4} fill="#0B0F1B" stroke={lit === k ? LIT : '#93C5FD'} strokeWidth={2} />
          </g>
        );
      })}
      {row.kind === 'future' && (
        <circle cx={x0} cy={NODE_Y} r={lit === row.role.item.id ? 5 : 4} fill="#0B0F1B" stroke={lit === row.role.item.id ? LIT : '#93C5FD'} strokeWidth={2} strokeDasharray="2 2" />
      )}
      {row.kind === 'head' && <circle cx={x0} cy={NODE_Y} r={3.5} fill={LIT} />}
      {row.kind === 'root' && <circle cx={x0} cy={NODE_Y} r={3} fill={DIM} />}
    </svg>
    </div>
  );
}

function Diff({ it, onStudy }) {
  const details = (it.details || []).filter((d) => !isPlaceholder(d));
  const tags = (it.tags || []).filter((t) => !isPlaceholder(t));
  return (
    <div className="xp-diff panel-reveal" onClick={(e) => e.stopPropagation()}>
      <div className="xp-diff-head">
        diff --git a/{it.id} b/{it.id}
        {!isPlaceholder(it.name) && <span className="xp-dim"> · {it.name}</span>}
      </div>
      {!isPlaceholder(it.description) && <div className="xp-desc"># {it.description}</div>}
      {details.map((d) => (
        <div key={d} className="xp-add">
          <span className="xp-plus">+</span>
          <span>{d}</span>
        </div>
      ))}
      {tags.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
          {tags.map((t) => (
            <span key={t} className="about-chip">{t}</span>
          ))}
        </div>
      )}
      {(it.url || it.caseStudy) && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 9 }}>
          {it.url && (
            <a href={it.url} target="_blank" rel="noreferrer" className="xp-link">
              <FaExternalLinkAlt style={{ fontSize: 8 }} /> {it.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
            </a>
          )}
          {it.caseStudy && (
            <button type="button" className="panel-text-btn" style={{ color: LIT, fontSize: 10.5 }} onClick={() => onStudy(it)}>
              read the write-up →
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function ExperienceGraph({ items }) {
  const [graph] = useState(() => buildGraph(items));
  const { rows, laneCount, hasFuture } = graph;
  const [open, setOpen] = useState({});
  const [hover, setHover] = useState(null);
  const [study, setStudy] = useState(null);

  const commitIds = rows.filter((r) => r.role).map((r) => r.role.item.id);
  const allOpen = commitIds.every((id) => open[id]);
  const toggle = (id) => setOpen((o) => ({ ...o, [id]: !o[id] }));
  const toggleAll = () => setOpen(allOpen ? {} : Object.fromEntries(commitIds.map((id) => [id, true])));

  return (
    <div className="xp">
      <div className="xp-prompt">
        <span>
          <span className="xp-dim">~/experience $</span> git log --graph
        </span>
        <button type="button" onClick={toggleAll} className="panel-text-btn">
          {allOpen ? 'hide diffs' : 'show all diffs'}
        </button>
      </div>

      <div className="xp-log">
        {rows.map((row, i) => {
          const id = row.role?.item.id;
          const lit = hover ?? null;

          if (row.kind === 'head' || row.kind === 'root') {
            return (
              <div key={row.kind} className="xp-row xp-row-meta">
                <GraphCell row={row} laneCount={laneCount} lit={lit} hasFuture={hasFuture} />
                <div className="xp-meta">
                  {row.kind === 'head' ? (
                    <>
                      <span className="xp-ref xp-ref-head">HEAD -&gt; main</span>
                      <span className="xp-dim">{label(NOW).toLowerCase()} · today</span>
                    </>
                  ) : (
                    <>
                      <span className="xp-hash">{hashOf('root')}</span>
                      <span className="xp-dim">initial commit · {label(Math.ceil(row.t)).toLowerCase()}, started at Columbia</span>
                    </>
                  )}
                </div>
              </div>
            );
          }

          const it = row.role.item;
          const isOpen = !!open[id];
          const present = row.role.end === Infinity;
          const ref = row.kind === 'future' ? 'tag: next' : present ? 'now' : 'merged';

          return (
            <div
              key={id}
              className={`xp-row xp-commit${isOpen ? ' is-open' : ''}${hover === id ? ' is-lit' : ''}`}
              role="button"
              tabIndex={0}
              aria-expanded={isOpen}
              onClick={() => toggle(id)}
              onKeyDown={(e) => {
                if (e.target !== e.currentTarget) return;
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggle(id);
                }
              }}
              onMouseEnter={() => setHover(id)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(id)}
              onBlur={() => setHover(null)}
              style={{ animationDelay: `${i * 35}ms` }}
            >
              <GraphCell row={row} laneCount={laneCount} lit={hover ?? (isOpen ? id : null)} hasFuture={hasFuture} />
              <div className="xp-body">
                <div className="xp-line1">
                  <span className="xp-hash">{hashOf(id)}</span>
                  <span className="xp-org">{it.org}</span>
                  <span className={`xp-ref xp-ref-${ref.split(':')[0]}`}>{ref}</span>
                  <span className="xp-dates">{it.dates}</span>
                </div>
                <div className="xp-line2">
                  <span className="xp-role">{it.role}</span>
                </div>
                {isOpen && <Diff it={it} onStudy={setStudy} />}
              </div>
            </div>
          );
        })}
      </div>
      {study && <CaseStudy item={study} onClose={() => setStudy(null)} />}
    </div>
  );
}
