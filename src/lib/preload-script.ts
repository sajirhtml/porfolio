/** Set once the first-visit preloader has played, so returning visitors go straight in. */
export const PRELOAD_KEY = "academy:visited";
/** The overlay never shows longer than this: CSS hides it at this point even if no script runs. */
export const PRELOAD_FAILSAFE_MS = 2500;

declare global {
  interface Window {
    /** Resolves when the first-visit preloader has lifted. Absent when none ran. */
    __academyPreloadDone?: Promise<void>;
    __academyPreloadResolve?: () => void;
  }
}

/**
 * Inline <head> script, run before first paint. Marks <html class="js">, and on a first visit to the
 * homepage (no reduced motion) sets <html data-preload="1"> plus the promise the walk waits on.
 */
export const headScript =
  "(function(){var d=document.documentElement;d.classList.add('js');try{" +
  `if(location.pathname==='/'&&!localStorage.getItem(${JSON.stringify(PRELOAD_KEY)})` +
  "&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.dataset.preload='1';" +
  "window.__academyPreloadDone=new Promise(function(r){window.__academyPreloadResolve=r})}" +
  "}catch(e){}})();";

/**
 * Last resort if the preloader script never reports back. Later than its CSS failsafe plus a late lift:
 * the walk mounts WebGL (long tasks) when this fires, and must not freeze an overlay mid-wipe.
 */
const HANDOFF_FAILSAFE_MS = 3500;

/** Resolves when the first-visit preloader has lifted (at once if none ran), at worst by its failsafe. */
export function preloaderDone(): Promise<void> {
  const done = window.__academyPreloadDone;
  if (!done) return Promise.resolve();
  const failsafe = new Promise<void>((r) => setTimeout(r, Math.max(0, HANDOFF_FAILSAFE_MS - performance.now())));
  return Promise.race([done, failsafe]);
}
