import type { PointSet } from "@/lib/points-format";
import { mulberry32 } from "@/lib/random";

export interface LayerLayout {
  anchor: [number, number];
  height: number;
  aspect: number;
  maxWidth?: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Pixel rectangle for a layer: sized by viewport height, capped by maxWidth, centred on its anchor. */
export function layerRect(l: LayerLayout, vp: { width: number; height: number }): Rect {
  let h = l.height * vp.height;
  let w = h * l.aspect;
  if (l.maxWidth !== undefined && w > l.maxWidth * vp.width) {
    w = l.maxWidth * vp.width;
    h = w / l.aspect;
  }
  return { x: l.anchor[0] * vp.width - w / 2, y: l.anchor[1] * vp.height - h / 2, w, h };
}

/** Deterministically keeps `budget` points (partial Fisher–Yates). Returns the input when under budget. */
export function subsample(set: PointSet, budget: number, seed: number): PointSet {
  if (set.count <= budget) return set;
  const rand = mulberry32(seed);
  const idx = Uint32Array.from({ length: set.count }, (_, i) => i);
  for (let i = 0; i < budget; i++) {
    const j = i + Math.floor(rand() * (set.count - i));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  const data = new Float32Array(budget * 3);
  for (let i = 0; i < budget; i++) data.set(set.data.subarray(idx[i] * 3, idx[i] * 3 + 3), i * 3);
  return { count: budget, aspect: set.aspect, data };
}

/** Start positions for the "ink in" animation, in layer space, spread around the layer box. */
export function scatterPositions(count: number, seed: number): Float32Array {
  const rand = mulberry32(seed);
  return Float32Array.from({ length: count * 2 }, () => -0.5 + 2 * rand());
}
