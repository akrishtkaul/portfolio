import { useEffect, useRef } from 'react';

const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// Scroll-linked effects for a scroll container. Every element inside it with a
// `data-fx` attribute gets a CSS variable `--p` (0..1) written straight to the
// DOM each frame, so the animation is pure CSS and React never re-renders:
//   pin    progress through a tall section whose child is position: sticky
//   pass   0 when the element's top hits the bottom of the screen, 1 when its bottom leaves the top
//   center how far the middle of the screen has travelled down the element
//   focus  1 when the element is centred on screen, falling to 0 away from it
//   focus-end  like focus, but stays at 1 once it has passed the centre (the last item of a list)
//   read   for word-by-word text: 0 when the top is 85% down the screen, 1 when the bottom reaches the middle
//   cover  for stacked sticky cards: 0 until the next sibling rises into view, 1 once it fully covers this one
// The scroller itself gets `--sp`, overall scroll progress.
export default function useScrollFx(scrollerRef, enabled, onFrame) {
  const frameRef = useRef(onFrame);
  useEffect(() => { frameRef.current = onFrame; });

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!enabled || !scroller) return undefined;
    let raf = 0;

    const update = () => {
      raf = 0;
      const vh = scroller.clientHeight;
      const max = scroller.scrollHeight - vh;
      scroller.style.setProperty('--sp', max > 0 ? clamp(scroller.scrollTop / max).toFixed(4) : '0');
      scroller.querySelectorAll('[data-fx]').forEach((el) => {
        const r = el.getBoundingClientRect();
        let p;
        switch (el.dataset.fx) {
          case 'pin': {
            const total = r.height - vh;
            p = total > 0 ? clamp(-r.top / total) : 0;
            break;
          }
          case 'center':
            p = clamp((vh / 2 - r.top) / r.height);
            break;
          case 'focus':
          case 'focus-end': {
            const c = r.top + r.height / 2;
            p = el.dataset.fx === 'focus-end' && c < vh / 2 ? 1 : 1 - Math.min(1, Math.abs(c - vh / 2) / (vh * 0.55));
            break;
          }
          case 'read':
            p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35));
            break;
          case 'cover': {
            const next = el.nextElementSibling;
            if (!next) { p = 0; break; }
            const span = vh - r.top;
            p = span > 0 ? clamp((vh - next.getBoundingClientRect().top) / span) : 0;
            break;
          }
          default:
            p = clamp((vh - r.top) / (vh + r.height));
        }
        el.style.setProperty('--p', p.toFixed(4));
      });
      frameRef.current?.(vh);
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };

    update();
    scroller.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const ro = new ResizeObserver(schedule);
    ro.observe(scroller.firstElementChild || scroller);
    return () => {
      cancelAnimationFrame(raf);
      scroller.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      ro.disconnect();
    };
  }, [scrollerRef, enabled]);
}
