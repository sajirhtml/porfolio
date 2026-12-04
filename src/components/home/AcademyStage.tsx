"use client";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useEffect } from "react";
import { scenes } from "@content/scenes";
import { motionMode, readEnv, type Env } from "@/components/stage/capabilities";
import type { LayerState } from "@/components/stage/layer-state";
import { prefetchScene, StageProvider, useStage } from "@/components/stage/StageProvider";
import { placeAt, recallPlace, rememberPlace, scrollFor, type Place } from "@/lib/place";
import { SmoothScroll, useLenis } from "./SmoothScroll";
import { sceneTrigger, type SceneTrigger } from "./timelines";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

let envCache: Env | null = null;
const getEnv = () => (envCache ??= readEnv());

const HERO_ENTRANCE_S = 1.6;
const HERO_STAGGER_S = 0.4; // per unit of depth: the vault inks in first, the near columns last

/**
 * Lets the browser paint and take input between boot steps. Each ScrollTrigger and SplitText forces a
 * layout; run back to back they block a mid-range phone's main thread for seconds.
 */
function nextTask(): Promise<void> {
  const scheduler = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  return scheduler?.yield ? scheduler.yield() : new Promise((r) => setTimeout(r, 0));
}

/** Warms the first two scenes' point data, so mounting the stage later does not wait on the network. */
export function prefetchOpeningScenes(): void {
  prefetchScene(scenes[0]);
  prefetchScene(scenes[1]);
}

/**
 * Everything heavy about the walk (GSAP, Lenis, WebGL), loaded on demand by <Academy> only when
 * motion is allowed, so other pages' prefetches and reduced-motion visitors never download it.
 */
export function AcademyStage({ onFallback }: { onFallback: () => void }) {
  const mode = motionMode(getEnv());
  useEffect(() => {
    if (mode === "static") onFallback(); // no WebGL2
  }, [mode, onFallback]);
  if (mode === "static") return null;
  return (
    <SmoothScroll>
      <StageProvider onFallback={onFallback}>
        <Walk />
      </StageProvider>
    </SmoothScroll>
  );
}

/** Wires scroll to the stage. Renders nothing; everything it creates is reverted on unmount. */
function Walk() {
  const { loadScene, set, ready } = useStage();
  const lenis = useLenis();

  useGSAP(
    (_ctx, contextSafe) => {
      if (!ready || !lenis || !contextSafe) return;
      const env = getEnv();
      const html = document.documentElement;
      let alive = true;
      const triggers: (SceneTrigger | undefined)[] = [];

      const load = (i: number) => {
        const scene = scenes[i];
        if (!scene) return;
        loadScene(scene).then(
          () => alive && triggers[i]?.apply(),
          () => {}, // the stage has already fallen back to static art
        );
      };

      // The hero's dots fly in once on load; that entrance multiplies whatever scroll says.
      const hero = scenes[0];
      const entrance: Record<string, number> = Object.fromEntries(hero.layers.map((l) => [l.id, 0]));
      const heroSet = (id: string, s: Partial<LayerState>) => set(id, { ...s, progress: (s.progress ?? 1) * (entrance[id] ?? 1) });
      // Fetch the hero's dots first: everything below is main-thread work that would only delay them.
      const heroLoaded = loadScene(hero);

      const addTrigger = contextSafe((i: number) => {
        const scene = scenes[i];
        const el = document.getElementById(scene.id);
        if (!el) return;
        triggers[i] = sceneTrigger({
          scene,
          el,
          set: i === 0 ? heroSet : set,
          coarse: env.coarsePointer,
          onEnterAhead: () => load(i + 1),
        });
      });
      // The hero's trigger now, so its entrance can apply as soon as the dots arrive; then one scene per
      // task, top to bottom (each pin must be measured after the ones above it).
      addTrigger(0);
      const built = (async () => {
        for (let i = 1; i < scenes.length; i++) {
          await nextTask();
          if (!alive) return;
          addTrigger(i);
        }
      })();

      // Section headings rise line by line out of a mask. The hero name is never split: it is the LCP.
      const splitHeading = contextSafe((h: HTMLElement) => {
        SplitText.create(h, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (split: SplitText) =>
            gsap.from(split.lines, {
              yPercent: 100,
              duration: 0.9,
              ease: "power3.out",
              stagger: 0.08,
              scrollTrigger: {
                trigger: h,
                start: "top 85%",
                pinnedContainer: h.closest("section") ?? undefined,
              },
            }),
        });
      });
      const splitHeadings = async () => {
        for (const h of document.querySelectorAll<HTMLElement>("main [data-split]")) {
          await nextTask();
          if (!alive) return;
          splitHeading(h);
        }
      };

      heroLoaded.then(
        contextSafe(() => {
          if (!alive) return;
          triggers[0]?.apply();
          for (const l of hero.layers) {
            gsap.to(entrance, {
              [l.id]: 1,
              duration: HERO_ENTRANCE_S,
              ease: "power2.out",
              delay: l.depth * HERO_STAGGER_S,
              onUpdate: () => triggers[0]?.apply(),
            });
          }
          built.then(() =>
            requestAnimationFrame(() => {
              if (!alive) return;
              html.classList.add("stage-active");
              // The headings are below the fold: split them once the hero is drawing.
              splitHeadings();
            }),
          );
        }),
        () => {},
      );
      load(1);

      // The browser restores scroll before the pins exist, so it lands short. Positions are kept in
      // scene terms instead: for Back, Forward and reload, and across a change of window.
      const starts = () => triggers.flatMap((t) => (t ? [t.state.start] : []));
      const furthest = () => ScrollTrigger.maxScroll(window);
      const goTo = (place: Place) => {
        lenis.resize();
        lenis.scrollTo(scrollFor(place, starts(), furthest()), { immediate: true, force: true });
        ScrollTrigger.update();
      };
      // Read now, before anything scrolls and overwrites it.
      const returningTo = recallPlace();
      const remember = () => rememberPlace(placeAt(window.scrollY, starts(), furthest()));

      // After the first layout with pins in place: go back to where this visitor was, or else honour a
      // #hash, then sync every scene to the scroll.
      let settle = 0;
      const sync = contextSafe(() => {
        ScrollTrigger.refresh();
        const id = decodeURIComponent(location.hash.slice(1));
        const target = id ? document.getElementById(id) : null;
        if (returningTo) goTo(returningTo);
        else if (target) {
          lenis.resize(); // the pins just made the page taller
          lenis.scrollTo(target, { immediate: true, force: true });
        }
        ScrollTrigger.update();
      });

      // Rotating or resizing moves every pin. Note the place in scene terms as the window changes, while
      // the old positions still hold (on rotation ScrollTrigger drops its pins before "refreshInit"),
      // and go back to it once the new ones are measured.
      let held: Place | null = null;
      let width = window.innerWidth;
      const hold = () => {
        const widthChanged = window.innerWidth !== width;
        width = window.innerWidth;
        // A phone's address bar changes only the height, mid-scroll, and ScrollTrigger ignores that.
        if (!widthChanged && env.coarsePointer) return;
        held ??= placeAt(window.scrollY, starts(), furthest());
      };
      const restore = () => {
        if (held) goTo(held);
        held = null;
      };

      built.then(() => {
        if (!alive) return;
        settle = requestAnimationFrame(() => {
          sync();
          // Only from here on, so the boot's own scrolling cannot overwrite or undo what was just restored.
          window.addEventListener("scroll", remember, { passive: true });
          window.addEventListener("resize", hold);
          ScrollTrigger.addEventListener("refresh", restore);
        });
      });
      // Late web fonts move the pins. If they are already in, the sync above covers it.
      if (document.fonts && document.fonts.status !== "loaded") {
        document.fonts.ready.then(contextSafe(() => alive && ScrollTrigger.refresh()));
      }

      return () => {
        alive = false;
        cancelAnimationFrame(settle);
        window.removeEventListener("scroll", remember); // before the pins go and the page changes shape
        window.removeEventListener("resize", hold);
        ScrollTrigger.removeEventListener("refresh", restore);
        for (const t of triggers) t?.kill();
        html.classList.remove("stage-active");
      };
    },
    { dependencies: [ready, lenis, loadScene, set], revertOnUpdate: true },
  );

  return null;
}
