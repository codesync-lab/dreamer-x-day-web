/**
 * Keep an anchor target in place while the page settles.
 *
 * Why: the home page has sections that grow after first paint (Top Earners
 * and Updates read Firestore). A jump to #contact made before they load lands
 * hundreds of pixels off once they do (measured: 943px). For a short window
 * after a jump, re-align the target whenever the page height changes, and
 * stop as soon as the visitor scrolls on their own. One ResizeObserver, no
 * polling, disconnected after 4 s at most.
 */
const HEADER_OFFSET = 80;

export function scrollToAnchor(id: string, smooth = true) {
  const el = document.getElementById(id);
  if (!el) return false;
  const align = (behavior: ScrollBehavior) =>
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET, behavior });
  align(smooth ? 'smooth' : 'auto');

  let lastH = document.documentElement.scrollHeight;
  const ro = new ResizeObserver(() => {
    const h = document.documentElement.scrollHeight;
    if (h !== lastH) { lastH = h; align('auto'); }
  });
  const stop = () => {
    ro.disconnect();
    ['wheel', 'touchstart', 'keydown'].forEach((t) => window.removeEventListener(t, stop));
  };
  ro.observe(document.body);
  ['wheel', 'touchstart', 'keydown'].forEach((t) => window.addEventListener(t, stop, { passive: true, once: true }));
  window.setTimeout(stop, 4000);
  return true;
}
