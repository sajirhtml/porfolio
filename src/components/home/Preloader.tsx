"use client";
import { useEffect, useRef } from "react";
import { Monogram } from "@/components/site/Monogram";
import { PRELOAD_FAILSAFE_MS, PRELOAD_KEY } from "@/lib/preload-script";
import { progressToRoman } from "@/lib/roman";

const COUNT_MS = 1400;
const LIFT_MS = 520;
/** Aim to have the overlay gone by this point after navigation start. */
const DONE_BY_MS = 2000;

/**
 * First-visit overlay: the monogram stipples in while a Roman counter runs I → C, then an ink edge
 * wipes it away. It is purely visual (aria-hidden, pointer-events: none) and only shows when the
 * head script set <html data-preload="1">; the page underneath is fully rendered and usable.
 */
export function Preloader({ monogram }: { monogram: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.preload !== "1") return;
    const root = rootRef.current!;
    const count = countRef.current!;
    let done = false;
    let raf = 0;
    let liftTimer = 0;

    const finish = () => {
      if (done) return;
      done = true;
      try {
        localStorage.setItem(PRELOAD_KEY, "1");
      } catch {
        // storage blocked: the preloader simply plays again next time
      }
      delete html.dataset.preload;
      window.__academyPreloadResolve?.();
    };
    const lift = () => {
      count.textContent = progressToRoman(1);
      root.classList.add("is-lifting");
      liftTimer = window.setTimeout(finish, LIFT_MS);
    };

    const now = performance.now();
    if (now > PRELOAD_FAILSAFE_MS - LIFT_MS) {
      finish(); // scripts arrived late; the CSS failsafe has (nearly) hidden the overlay already
      return;
    }
    const countFor = Math.min(COUNT_MS, DONE_BY_MS - LIFT_MS - now);
    if (countFor < 250) {
      lift();
    } else {
      const start = now;
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / countFor);
        count.textContent = progressToRoman(1 - (1 - p) ** 2);
        if (p < 1) raf = requestAnimationFrame(tick);
        else lift();
      };
      raf = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(liftTimer);
      finish(); // leaving mid-play still counts as seen, and never strands the walk waiting
    };
  }, []);

  return (
    <div ref={rootRef} className="preloader" aria-hidden="true">
      <div className="preloader-sheet">
        <div className="preloader-mark">
          <Monogram letters={monogram} size={120} />
        </div>
        <span ref={countRef} className="preloader-count font-display">
          I
        </span>
      </div>
    </div>
  );
}
