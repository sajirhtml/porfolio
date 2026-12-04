/**
 * The Academy walk: five scenes, each a stack of stippled layers at different depths.
 * Layer art lives in public/<src>.bin (dots for WebGL) and public/<src>.webp (static fallback).
 * To swap art, regenerate a layer's files under the same id.
 */
export type SceneId = "hero" | "about" | "work" | "writing" | "contact";

export interface LayerConfig {
  /** Unique across all scenes, e.g. "hero-arch". */
  id: string;
  /** Path under public/ without extension. */
  src: string;
  /** 0 = far background … 1 = nearest foreground. Drives parallax and entry order. */
  depth: number;
  /** Layer centre as a fraction of the viewport [x, y]. */
  anchor: [number, number];
  /** Layer height as a fraction of viewport height. */
  height: number;
  /** Optional cap on layer width as a fraction of viewport width (keeps figures whole on phones). */
  maxWidth?: number;
  /** Desktop point budget for this layer. */
  points: number;
  enter: "assemble" | "fade";
  leave: "scatter" | "pass" | "none";
}

export interface SceneConfig {
  id: SceneId;
  label: string;
  numeral: string;
  enterOn: "load" | "scroll";
  layers: LayerConfig[];
}

export const PARALLAX_PX = 120;

export const scenes: SceneConfig[] = [
  {
    id: "hero",
    label: "The Academy",
    numeral: "",
    enterOn: "load",
    layers: [
      { id: "hero-vault", src: "/scenes/hero/vault", depth: 0.1, anchor: [0.5, 0.45], height: 1.15, points: 12_000, enter: "assemble", leave: "scatter" },
      { id: "hero-arch", src: "/scenes/hero/arch", depth: 0.5, anchor: [0.5, 0.56], height: 0.95, maxWidth: 1.4, points: 24_000, enter: "assemble", leave: "pass" },
      { id: "hero-column-l", src: "/scenes/hero/column-l", depth: 0.9, anchor: [0.08, 0.56], height: 1.1, maxWidth: 0.3, points: 7_000, enter: "assemble", leave: "pass" },
      { id: "hero-column-r", src: "/scenes/hero/column-r", depth: 0.9, anchor: [0.92, 0.56], height: 1.1, maxWidth: 0.3, points: 7_000, enter: "assemble", leave: "pass" },
    ],
  },
  {
    id: "about",
    label: "About",
    numeral: "I",
    enterOn: "scroll",
    layers: [
      { id: "about-hall", src: "/scenes/about/hall", depth: 0.2, anchor: [0.5, 0.42], height: 1.0, points: 17_000, enter: "assemble", leave: "scatter" },
      { id: "about-plato", src: "/scenes/about/plato", depth: 0.6, anchor: [0.2, 0.62], height: 0.78, maxWidth: 0.38, points: 14_000, enter: "assemble", leave: "scatter" },
      { id: "about-aristotle", src: "/scenes/about/aristotle", depth: 0.6, anchor: [0.8, 0.62], height: 0.78, maxWidth: 0.38, points: 14_000, enter: "assemble", leave: "scatter" },
    ],
  },
  {
    id: "work",
    label: "Work",
    numeral: "II",
    enterOn: "scroll",
    layers: [
      { id: "work-colonnade", src: "/scenes/work/colonnade", depth: 0.2, anchor: [0.5, 0.35], height: 0.8, points: 20_000, enter: "assemble", leave: "scatter" },
      { id: "work-euclid", src: "/scenes/work/euclid", depth: 0.7, anchor: [0.86, 0.72], height: 0.6, maxWidth: 0.32, points: 18_000, enter: "assemble", leave: "scatter" },
    ],
  },
  {
    id: "writing",
    label: "Writing",
    numeral: "III",
    enterOn: "scroll",
    layers: [
      { id: "writing-hall", src: "/scenes/writing/hall", depth: 0.2, anchor: [0.5, 0.35], height: 0.8, points: 20_000, enter: "assemble", leave: "scatter" },
      { id: "writing-pythagoras", src: "/scenes/writing/pythagoras", depth: 0.7, anchor: [0.12, 0.7], height: 0.6, maxWidth: 0.32, points: 18_000, enter: "assemble", leave: "scatter" },
    ],
  },
  {
    id: "contact",
    label: "Contact",
    numeral: "IV",
    enterOn: "scroll",
    layers: [
      { id: "contact-sky", src: "/scenes/contact/sky", depth: 0.1, anchor: [0.5, 0.2], height: 0.6, points: 6_000, enter: "fade", leave: "none" },
      { id: "contact-dome", src: "/scenes/contact/dome", depth: 0.4, anchor: [0.5, 0.42], height: 0.95, points: 30_000, enter: "assemble", leave: "none" },
    ],
  },
];
