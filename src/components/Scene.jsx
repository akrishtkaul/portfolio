import { useCallback, useEffect, useState } from 'react';
import { FaSun, FaCloudSun, FaMoon, FaLightbulb, FaCamera } from 'react-icons/fa';
import DeskTop from './DeskTop';
import LoadingScreen from './LoadingScreen';
import { AssistantProvider } from './AssistantContext';
import useHint, { triggerHints } from '../hooks/useHint';

const SCENE_WIDTH = 1440;
const SCENE_HEIGHT = 810;
// Vertical center of the laptop screen in native scene px.
const SCREEN_MID = 447;
const IGNORED_KEYS = ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab'];

// All three scene images share one layout (1344x756 source, drawn at
// 1440x810), so the laptop screen sits in the same spot in each. The rect
// was measured off the images: inner screen x 425–918, y 268–566 in source
// px, scaled by 1440/1344.
const SCREEN_RECT = { left: 455, top: 287, width: 529, height: 320 };

const SCENES = {
  morning: { src: '/morning_scene_v3.webp', alt: 'Pixel art desk scene in the morning', icon: FaSun },
  evening: { src: '/evening_scene_v3.webp', alt: 'Pixel art desk scene at sunset', icon: FaCloudSun },
  night: { src: '/night_scene_v3.webp', alt: 'Pixel art desk scene at night', icon: FaMoon },
};
const SCENE_ORDER = ['morning', 'evening', 'night'];
const SCENE_STORAGE_KEY = 'pixel-desk-scene';

// Local-clock default: 05:00–15:59 morning, 16:00–19:59 evening, otherwise
// night. Only used on a first visit — once a scene is stored, the toggle
// just cycles morning → evening → night from then on.
function pickSceneByTime() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 16) return 'morning';
  if (hour >= 16 && hour < 20) return 'evening';
  return 'night';
}

// Design size the "large" DeskTop layout (icon column, status window, app
// window) is tuned for. The expanded modal scales this box uniformly so it
// fills ~85% of the viewport on whichever axis is tighter, instead of
// stretching individual elements and leaving empty space around them.
const EXPANDED_WIDTH = 720;
const EXPANDED_HEIGHT = 496;
const EXPANDED_COVERAGE = 0.85;

const HINT_STYLE = {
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
};

export default function Scene() {
  const [app, setApp] = useState(null);
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 900px)').matches);
  const [vw, setVw] = useState(window.innerWidth);
  const [vh, setVh] = useState(window.innerHeight);
  const [expanded, setExpanded] = useState(false);
  const [entered, setEntered] = useState(false);
  const [showExpandHint, dismissExpandHint] = useHint();
  // Rendered as a plain fixed viewport element (not nested inside the tiny,
  // clipped laptop-screen rect) so it isn't cut off by that rect's own
  // overflow:hidden, and reads at normal size instead of the scene's scale.
  const canShowExpandHint = showExpandHint && entered && !expanded && !mobile;
  // Second tip, shown alongside the expand one; clicking it opens the gallery.
  const [showGalleryHint, dismissGalleryHint] = useHint();
  const canShowGalleryHint = showGalleryHint && entered && !expanded && !mobile;
  // First visit (nothing stored yet) picks from the local clock, evaluated
  // once on mount — never polled, so the scene won't swap under someone
  // mid-visit. Any later toggle overwrites this with an explicit choice
  // that just persists as-is from then on.
  const [sceneKey, setSceneKey] = useState(() => {
    const stored = localStorage.getItem(SCENE_STORAGE_KEY);
    if (stored === 'sunset') return 'evening'; // key from the old two-scene version
    return SCENES[stored] ? stored : pickSceneByTime();
  });

  useEffect(() => {
    localStorage.setItem(SCENE_STORAGE_KEY, sceneKey);
  }, [sceneKey]);

  // Warm the cache with the other two scenes after first paint so the
  // morning/evening/night toggle swaps instantly instead of loading.
  useEffect(() => {
    const t = setTimeout(() => {
      Object.values(SCENES).forEach(({ src }) => {
        const img = new Image();
        img.src = src;
      });
    }, 1500);
    return () => clearTimeout(t);
  }, []);

  const handleEnter = useCallback(() => {
    setEntered(true);
    // Land on the About panel rather than the bare desktop / chat box.
    setApp('about');
    // This gesture (the boot sequence's "press any key or click to
    // continue") is what BackgroundMusic waits for to start playback.
    window.dispatchEvent(new Event('pixel-desk-entered'));
    // Mobile already shows the desktop UI full-screen; only desktop needs
    // the separate expanded modal.
    if (!mobile) setExpanded(true);
  }, [mobile]);

  useEffect(() => {
    const onCollapse = () => setExpanded(false);
    window.addEventListener('pixel-desk-collapse', onCollapse);
    return () => window.removeEventListener('pixel-desk-collapse', onCollapse);
  }, []);

  // User-initiated close of the expanded desk modal (toggle button or
  // Escape) — distinct from the silent auto-collapse above, which happens
  // when the professional view opens rather than when this modal is closed.
  // Triggers the logo/expand discovery hints the same way closing the
  // professional view does (only the first time either closes, not every time).
  const handleCollapseExpanded = useCallback(() => {
    setExpanded(false);
    triggerHints();
  }, []);

  useEffect(() => {
    // Dismisses the boot screen the same way ProfessionalView's logo /
    // resume-view button opens the recruiter overlay during boot — sets
    // `entered` without expanding, so the desk modal doesn't slide in behind
    // that overlay. Unmounting LoadingScreen this way also cancels its
    // auto-advance timer.
    const onSilentEnter = () => setEntered(true);
    window.addEventListener('pixel-desk-enter-silent', onSilentEnter);
    return () => window.removeEventListener('pixel-desk-enter-silent', onSilentEnter);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)');
    const sync = () => {
      setMobile(mq.matches);
      setVw(window.innerWidth);
      setVh(window.innerHeight);
    };
    sync();
    mq.addEventListener('change', sync);
    window.addEventListener('resize', sync);
    return () => {
      mq.removeEventListener('change', sync);
      window.removeEventListener('resize', sync);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (!entered) {
        if (!IGNORED_KEYS.includes(e.key)) handleEnter();
        return;
      }
      if (e.key !== 'Escape') return;
      if (app) setApp(null);
      else handleCollapseExpanded();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [app, expanded, mobile, entered, handleEnter, handleCollapseExpanded]);

  // Never shrink below native size (keeps the panel text legible), but on
  // viewports larger than the native 1440x810 scale the whole scene up to
  // fully cover the screen instead of leaving background showing around it.
  const scale = Math.max(vw / SCENE_WIDTH, vh / SCENE_HEIGHT, 1);
  const scaledW = SCENE_WIDTH * scale;
  const scaledH = SCENE_HEIGHT * scale;
  // Bias the vertical crop toward the laptop screen (SCREEN_MID) rather than
  // the geometric center, clamped so the scaled scene never reveals an edge.
  const desiredTop = vh / 2 - SCREEN_MID * scale;
  const top = Math.min(0, Math.max(vh - scaledH, desiredTop));
  const left = (vw - scaledW) / 2;

  const expandedScale = Math.min((EXPANDED_COVERAGE * vw) / EXPANDED_WIDTH, (EXPANDED_COVERAGE * vh) / EXPANDED_HEIGHT);

  const scene = SCENES[sceneKey];
  const nextSceneKey = SCENE_ORDER[(SCENE_ORDER.indexOf(sceneKey) + 1) % SCENE_ORDER.length];
  const SceneIcon = scene.icon;

  const deskTop = (onExpandOrCollapse, label, largeMode, onOpen = setApp, showToggle = true) => (
    <DeskTop app={app} large={largeMode} mobile={mobile} toggleLabel={label} onOpen={onOpen} onClose={() => setApp(null)} onToggle={onExpandOrCollapse} showToggle={showToggle} />
  );

  return (
    <AssistantProvider>
      <div
        style={{
          height: '100vh',
          background: '#060810',
          overflow: 'hidden',
          position: 'relative',
          fontFamily: "'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace",
        }}
      >
        {!mobile && (
          <div style={{ position: 'absolute', top, left, width: SCENE_WIDTH, height: SCENE_HEIGHT, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
            <img src={scene.src} alt={scene.alt} style={{ display: 'block', width: SCENE_WIDTH, height: SCENE_HEIGHT }} />

            <div
              style={{
                position: 'absolute',
                left: SCREEN_RECT.left,
                top: SCREEN_RECT.top,
                width: SCREEN_RECT.width,
                height: SCREEN_RECT.height,
                background: '#090A16',
                overflow: 'hidden',
              }}
            >
              {entered ? deskTop(() => setExpanded(true), 'expand', false) : <LoadingScreen onEnter={handleEnter} mobile={mobile} />}
            </div>
          </div>
        )}

        {!mobile && (
          <button
            onClick={() => setSceneKey(nextSceneKey)}
            className="fixed top-6 right-[84px] z-[60] w-12 h-12 flex items-center justify-center rounded-full border border-[#1E2532] bg-[#0B0F1B] text-[#8A99AE] hover:text-[#60A5FA] hover:border-[#2A3242] transition-all duration-200"
            aria-label={`Switch to ${nextSceneKey} scene`}
            title={`Switch to ${nextSceneKey} scene`}
          >
            <SceneIcon className="text-lg" />
          </button>
        )}

        {(canShowExpandHint || canShowGalleryHint) && (
          <div className="fixed z-[149] flex flex-col items-end gap-2.5" style={{ bottom: 24, right: 24 }}>
            {canShowGalleryHint && (
              <div
                onClick={() => {
                  dismissGalleryHint();
                  setApp('gallery');
                }}
                className="hint-pop cursor-pointer flex items-start gap-2.5"
                style={HINT_STYLE}
              >
                <FaCamera className="flex-none mt-0.5" style={{ color: '#60A5FA' }} />
                <span>check out my gallery for photos from my travels</span>
              </div>
            )}
            {canShowExpandHint && (
              <div onClick={dismissExpandHint} className="hint-pop cursor-pointer flex items-start gap-2.5" style={HINT_STYLE}>
                <FaLightbulb className="flex-none mt-0.5" style={{ color: '#60A5FA' }} />
                <span>click expand on the laptop for the full view</span>
              </div>
            )}
          </div>
        )}

        {mobile && (
          <div style={{ position: 'relative', width: '100%', height: '100%', background: '#090A16', overflow: 'hidden' }}>
            {entered ? deskTop(() => setExpanded(true), 'expand', false, setApp, false) : <LoadingScreen onEnter={handleEnter} mobile={mobile} />}
          </div>
        )}

        {expanded && !mobile && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(6, 8, 16, 0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
            <div style={{ width: EXPANDED_WIDTH, height: EXPANDED_HEIGHT, background: '#090A16', border: '1px solid #1A202C', overflow: 'hidden', transform: `scale(${expandedScale})`, transformOrigin: 'center center' }}>
              {deskTop(handleCollapseExpanded, 'close', true)}
            </div>
          </div>
        )}
      </div>
    </AssistantProvider>
  );
}
