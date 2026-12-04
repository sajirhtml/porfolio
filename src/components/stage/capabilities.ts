import type { LayerConfig } from "@content/scenes";

export type MotionMode = "full" | "static";

export interface Env {
  reducedMotion: boolean;
  webgl2: boolean;
  coarsePointer: boolean;
}

export const MAX_DPR = 2;
const DESKTOP_BUDGET = 120_000;
const COARSE_BUDGET = 45_000;

/** Browser only. */
export function readEnv(): Env {
  let webgl2 = false;
  try {
    webgl2 = Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    webgl2 = false;
  }
  return {
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    webgl2,
    coarsePointer: window.matchMedia("(pointer: coarse)").matches,
  };
}

export function motionMode(env: Env): MotionMode {
  return env.reducedMotion || !env.webgl2 ? "static" : "full";
}

export function pointBudget(env: Env): number {
  return env.coarsePointer ? COARSE_BUDGET : DESKTOP_BUDGET;
}

export function layerBudget(layer: LayerConfig, env: Env): number {
  return env.coarsePointer ? Math.round((layer.points * COARSE_BUDGET) / DESKTOP_BUDGET) : layer.points;
}
