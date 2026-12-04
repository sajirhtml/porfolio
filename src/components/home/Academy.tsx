"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ComponentType } from "react";
import { sectionAtCentre } from "@/lib/section-at-centre";
import { firstContentfulPaint } from "@/lib/first-paint";
import { preloaderDone } from "@/lib/preload-script";

const noSubscribe = () => () => {};
const wantsMotion = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isCoarse = () => window.matchMedia("(pointer: coarse)").matches;
const unknown = () => null;

type StageComponent = ComponentType<{ onFallback: () => void }>;

/**
 * The homepage walk. The sections (server-rendered, always complete) are `children`. When motion is
 * allowed this loads the dot stage, smooth scroll, pins and reveals on top; otherwise, or if the stage
 * fails or cannot load, it leaves the page as it is and marks <html> so the static stipple art shows.
 * This shell stays tiny: the heavy part is a separate chunk, fetched only when it will run.
 */
export function Academy({ children }: { children: React.ReactNode }) {
  const motion = useSyncExternalStore(noSubscribe, wantsMotion, unknown);
  const coarse = useSyncExternalStore(noSubscribe, isCoarse, unknown);
  const [failed, setFailed] = useState(false);
  const [Stage, setStage] = useState<StageComponent | null>(null);
  const [preloaded, setPreloaded] = useState(false);
  const full = motion === true && !failed;
  // A walk that fails half way through must not throw the visitor elsewhere: note where they are while
  // the pins still hold the page's shape. (A failure during boot leaves the scroll alone.)
  const keepPlace = useRef<Element | null>(null);
  const onFallback = useCallback(() => {
    if (document.documentElement.classList.contains("stage-active")) keepPlace.current = sectionAtCentre();
    setFailed(true);
  }, []);

  // Fetch the walk's code and opening dots as soon as the page has painted (they must not compete with
  // what the visitor reads first), but mount it (WebGL setup, shader compiles, pins: long main-thread
  // tasks) only once any first-visit preloader has lifted, so that stays smooth.
  useEffect(() => {
    if (!full) return;
    let live = true;
    firstContentfulPaint()
      .then(() => import("./AcademyStage"))
      .then(
        (m) => {
          if (!live) return;
          m.prefetchOpeningScenes();
          setStage(() => m.AcademyStage);
        },
        () => live && setFailed(true),
      );
    preloaderDone().then(() => live && setPreloaded(true));
    return () => {
      live = false;
    };
  }, [full]);

  useEffect(() => {
    if (motion === null || full) return;
    const html = document.documentElement;
    html.classList.add("stage-fallback"); // the static art shows, and the page takes its new height
    keepPlace.current?.scrollIntoView({ behavior: "instant" });
    keepPlace.current = null;
    return () => html.classList.remove("stage-fallback");
  }, [motion, full]);

  useTouchReveal(coarse === true);

  return (
    <>
      {full && Stage && preloaded && <Stage onFallback={onFallback} />}
      {children}
    </>
  );
}

/** On touch screens there is no hover: a tablet dissolves into its screenshot while it is centred. */
function useTouchReveal(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.target.classList.toggle("is-revealed", e.isIntersecting);
      },
      { rootMargin: "-40% 0px" },
    );
    document.querySelectorAll("[data-tablet].has-cover").forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [enabled]);
}
