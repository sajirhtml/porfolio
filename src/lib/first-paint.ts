/** Last resort: never hold the art back longer than this, whatever the browser reports. */
const PAINT_TIMEOUT_MS = 3000;

/** Resolves once the browser has painted content (first-contentful-paint), at once if it already has. */
export function firstContentfulPaint(): Promise<void> {
  if (performance.getEntriesByName("first-contentful-paint").length > 0) return Promise.resolve();
  return new Promise((resolve) => {
    let observer: PerformanceObserver | undefined;
    const done = () => {
      clearTimeout(timer);
      observer?.disconnect();
      resolve();
    };
    const timer = setTimeout(done, PAINT_TIMEOUT_MS);
    try {
      observer = new PerformanceObserver((list) => {
        if (list.getEntries().some((e) => e.name === "first-contentful-paint")) done();
      });
      observer.observe({ type: "paint", buffered: true });
    } catch {
      done(); // no paint timing here: do not wait
    }
  });
}
