"use client";
import { gsap } from "gsap";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { SceneConfig } from "@content/scenes";
import { decodePoints, type PointSet } from "@/lib/points-format";
import { layerBudget, readEnv, type Env } from "./capabilities";
import type { LayerState } from "./layer-state";
import { StageRenderer } from "./renderer";

const INK: [number, number, number] = [0x2b / 255, 0x36 / 255, 0xc4 / 255];

export interface StageApi {
  /** Fetches and uploads every layer of a scene. Rejects if any layer's point data is unusable. */
  loadScene(scene: SceneConfig): Promise<void>;
  set(layerId: string, s: Partial<LayerState>): void;
  ready: boolean;
}

const StageContext = createContext<StageApi | null>(null);

export function useStage(): StageApi {
  const api = useContext(StageContext);
  if (!api) throw new Error("useStage must be used inside <StageProvider>");
  return api;
}

const pointCache = new Map<string, Promise<PointSet>>();
function fetchPoints(src: string): Promise<PointSet> {
  let p = pointCache.get(src);
  if (!p) {
    p = fetch(`${src}.bin`)
      .then((res) => {
        if (!res.ok) throw new Error(`${src}.bin: HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then(decodePoints);
    p.catch(() => pointCache.delete(src));
    pointCache.set(src, p);
  }
  return p;
}

/** Starts fetching a scene's point data early (e.g. while the preloader shows); failures surface later in loadScene. */
export function prefetchScene(scene: SceneConfig): void {
  for (const l of scene.layers) fetchPoints(l.src).catch(() => {});
}

/** Owns the fixed full-viewport dot canvas. Renders on GSAP's ticker, only when something changed. */
export function StageProvider({ children, onFallback }: { children: React.ReactNode; onFallback: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<StageRenderer | null>(null);
  const envRef = useRef<Env | null>(null);
  const dirty = useRef(true);
  const fallbackRef = useRef(onFallback);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    fallbackRef.current = onFallback;
  }, [onFallback]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const env = readEnv();
    let renderer: StageRenderer;
    try {
      renderer = new StageRenderer(canvas, { color: INK, pointScale: env.coarsePointer ? 1.25 : 1 });
    } catch {
      fallbackRef.current();
      return;
    }
    rendererRef.current = renderer;
    envRef.current = env;
    renderer.onContextLost(() => fallbackRef.current());

    const resize = () => {
      renderer.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio || 1);
      dirty.current = true;
    };
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("orientationchange", resize);

    let frames = 0;
    const tick = () => {
      if (!dirty.current) return;
      dirty.current = false;
      renderer.render();
      frames++;
      canvas.dataset.frames = String(frames);
      canvas.dataset.pointsDrawn = String(renderer.pointsDrawn);
    };
    gsap.ticker.add(tick);
    // Signal readiness from a frame callback rather than synchronously inside the effect.
    const raf = requestAnimationFrame(() => setReady(true));

    return () => {
      cancelAnimationFrame(raf);
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", resize);
      window.removeEventListener("orientationchange", resize);
      renderer.destroy();
      rendererRef.current = null;
    };
  }, []);

  const loadScene = useCallback(async (scene: SceneConfig) => {
    const renderer = rendererRef.current;
    const env = envRef.current;
    if (!renderer || !env) return;
    try {
      const sets = await Promise.all(scene.layers.map((l) => fetchPoints(l.src)));
      if (rendererRef.current !== renderer) return; // unmounted meanwhile
      scene.layers.forEach((l, i) => {
        if (renderer.hasLayer(l.id)) return;
        renderer.addLayer(l.id, sets[i], { anchor: l.anchor, height: l.height, maxWidth: l.maxWidth, aspect: sets[i].aspect }, layerBudget(l, env));
      });
      dirty.current = true;
    } catch (err) {
      console.warn("[stage] falling back to static scenes:", err);
      fallbackRef.current();
      throw err;
    }
  }, []);

  const set = useCallback((layerId: string, s: Partial<LayerState>) => {
    rendererRef.current?.setLayerState(layerId, s);
    dirty.current = true;
  }, []);

  const api = useMemo<StageApi>(() => ({ loadScene, set, ready }), [loadScene, set, ready]);

  return (
    <StageContext.Provider value={api}>
      <canvas
        ref={canvasRef}
        data-stage
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />
      {children}
    </StageContext.Provider>
  );
}
