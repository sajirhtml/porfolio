import { PARALLAX_PX, type LayerConfig } from "@content/scenes";

export interface LayerState {
  /** 0 = dots scattered, 1 = dots assembled into the picture. */
  progress: number;
  offsetY: number;
  scale: number;
  opacity: number;
}

const ENTER_END = 0.35;
const LEAVE_START = 0.7;
const MAX_STAGGER = 0.08;
const PASS_SCALE = 1.6;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** GSAP's power2.inOut. */
const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);

/** A layer's state at scene scroll progress t (0 → 1): enter, hold, then leave. */
export function layerStateAt(layer: LayerConfig, t: number, enterOn: "load" | "scroll"): LayerState {
  const tt = clamp01(t);
  let progress = 1;
  let opacity = 1;
  let scale = 1;

  if (enterOn === "scroll") {
    // Near layers wait a little so the background inks in first.
    const delay = layer.depth * MAX_STAGGER;
    const e = ease(clamp01((tt - delay) / (ENTER_END - MAX_STAGGER)));
    if (layer.enter === "assemble") progress = e;
    else opacity = e;
  }

  const u = ease(clamp01((tt - LEAVE_START) / (1 - LEAVE_START)));
  if (layer.leave === "scatter") progress *= 1 - u;
  if (layer.leave === "pass") {
    scale = 1 + PASS_SCALE * u;
    opacity *= 1 - u;
  }

  const offsetY = -tt * (layer.depth - 0.5) * PARALLAX_PX;
  return { progress, offsetY: offsetY === 0 ? 0 : offsetY, scale, opacity };
}
