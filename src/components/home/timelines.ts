import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SceneConfig } from "@content/scenes";
import { layerStateAt, type LayerState } from "@/components/stage/layer-state";

export interface SceneTrigger {
  /** The scene's scroll progress: 0 as its section enters from below, 1 at the end of its pin. */
  state: ScrollTrigger;
  /** Re-applies every layer's state for the current scroll position (e.g. once its dots have loaded). */
  apply(): void;
  kill(): void;
}

/** How long a scene stays pinned, as extra scroll distance. Phones get a shorter walk. */
export function pinLength(coarse: boolean): string {
  return coarse ? "+=80%" : "+=150%";
}

/** Progress from the live scroll position, so it is right even inside onRefresh. */
function progressOf(st: ScrollTrigger): number {
  const span = st.end - st.start;
  if (span <= 0) return st.scroll() >= st.end ? 1 : 0;
  return Math.min(1, Math.max(0, (st.scroll() - st.start) / span));
}

/**
 * Pins a scene's section and drives its layers from scroll. The layers' state runs from the moment
 * the section enters the viewport, so the art is already inking in as the section arrives, and holds
 * until the pin ends. The hero, already on screen at load, therefore starts mid-hold.
 */
export function sceneTrigger(args: {
  scene: SceneConfig;
  el: HTMLElement;
  set: (id: string, s: Partial<LayerState>) => void;
  coarse: boolean;
  onEnterAhead: () => void;
}): SceneTrigger {
  const { scene, el, set, coarse, onEnterAhead } = args;
  const applyAt = (t: number) => {
    for (const layer of scene.layers) set(layer.id, layerStateAt(layer, t, scene.enterOn));
  };

  const pin = ScrollTrigger.create({
    trigger: el,
    // A section taller than the screen pins once its bottom arrives, so none of it is skipped.
    start: () => (el.offsetHeight > window.innerHeight ? "bottom bottom" : "top top"),
    end: pinLength(coarse),
    pin: true,
    anticipatePin: 1,
    invalidateOnRefresh: true,
  });

  const state = ScrollTrigger.create({
    trigger: el,
    start: "top bottom",
    end: () => pin.end,
    invalidateOnRefresh: true,
    onUpdate: (self) => applyAt(self.progress),
    onRefresh: (self) => applyAt(progressOf(self)),
  });

  // Fetch the next scene's dots while this one is still a screen or two away.
  const ahead = ScrollTrigger.create({
    trigger: el,
    start: "top bottom+=100%",
    end: "max",
    onEnter: onEnterAhead,
    onRefresh: (self) => {
      if (self.scroll() >= self.start) onEnterAhead();
    },
  });

  return {
    state,
    apply: () => applyAt(progressOf(state)),
    kill() {
      ahead.kill();
      state.kill();
      pin.kill(true);
    },
  };
}
