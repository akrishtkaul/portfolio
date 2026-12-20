import { useEffect, useState } from 'react';

// A random handful of these shows on each visit, one appearing each time
// the progress bar passes the next threshold.
const MESSAGES = [
  'brewing iced milo',
  'tuning the piano',
  'queueing up daniel caesar',
  'flashing dashboard firmware',
  'no SPI hangs today',
  'stretching before breakdance practice',
  'taping up for a few BJJ rounds',
  'finding a new spot to eat in NYC',
  'developing travel photos',
  'convincing the triage agent to behave',
  'reviewing PRs with a straight face',
  'charging the race car battery pack',
];
const THRESHOLDS = [6, 20, 34, 48, 62, 76, 90];

function pickSteps() {
  const pool = [...MESSAGES];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return THRESHOLDS.map((at, i) => ({ at, text: pool[i] }));
}

// [time ms, percent]: uneven jumps and a short stall so it reads like a
// real install bar rather than a smooth tween.
const TIMELINE = [
  [0, 0], [120, 6], [260, 14], [380, 22], [520, 31], [640, 38],
  [900, 41], [1020, 52], [1140, 60], [1280, 68], [1420, 77],
  [1560, 84], [1700, 91], [1820, 96], [1980, 100],
];

const SEGMENTS = 24;
const READY_FADE_MS = 200;

// When the "ready" line has finished appearing. LoadingScreen starts its
// auto-advance countdown and shows its hint from this point.
export const BOOT_ANIMATION_DURATION_MS = TIMELINE[TIMELINE.length - 1][0] + READY_FADE_MS;

export default function BootSequence() {
  const [steps] = useState(pickSteps);
  const [pct, setPct] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 0,
  );

  useEffect(() => {
    if (pct === 100) return undefined;
    const timers = TIMELINE.map(([t, p]) => setTimeout(() => setPct(p), t));
    return () => timers.forEach(clearTimeout);
    // Runs once on mount; reduced-motion starts at 100 and skips it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filled = Math.round((pct / 100) * SEGMENTS);
  const done = pct === 100;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 }}>
      <div style={{ color: '#67788F', marginBottom: 2 }}>visitor@akrisht : ~$ boot</div>

      {steps.filter((s) => pct >= s.at).map((s) => (
        <div key={s.text} className="boot-line-anim" style={{ color: '#96A3B6', opacity: 0, animation: 'bootLineIn 160ms ease-out forwards' }}>
          <span style={{ color: '#4ADE80' }}>[ok]</span> {s.text}
        </div>
      ))}

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6 }} aria-label={`loading ${pct}%`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div style={{ flex: 1, display: 'flex', gap: 3, padding: 3, border: '1px solid #232B3A', background: '#0B0F1B' }}>
          {Array.from({ length: SEGMENTS }, (_, i) => (
            <div
              key={i}
              className={i < filled ? 'boot-seg is-on' : 'boot-seg'}
              style={{ flex: 1, height: 12, background: i < filled ? '#60A5FA' : '#131A28' }}
            />
          ))}
        </div>
        <span style={{ flex: 'none', width: 42, textAlign: 'right', color: done ? '#60A5FA' : '#8A99AE', fontVariantNumeric: 'tabular-nums' }}>{pct}%</span>
      </div>

      {done && (
        <div className="boot-line-anim" style={{ marginTop: 6, opacity: 0, animation: `bootLineIn ${READY_FADE_MS}ms ease-out forwards` }}>
          {/* Cursor is an inline-block sibling within the same wrapping block
              (not a flex row) so it follows the last character on any wrap. */}
          <span style={{ color: '#60A5FA' }}>ready — press any key or click to continue</span>
          <span style={{ display: 'inline-block', width: 7, height: 14, marginLeft: 6, verticalAlign: 'text-bottom', background: '#60A5FA', animation: 'blink 1.1s step-end infinite' }} />
        </div>
      )}
    </div>
  );
}
