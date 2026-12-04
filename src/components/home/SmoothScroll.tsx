"use client";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { createContext, useContext, useEffect, useState } from "react";

const LenisContext = createContext<Lenis | null>(null);

/** The page's Lenis instance, or null until it is running. */
export function useLenis(): Lenis | null {
  return useContext(LenisContext);
}

/**
 * Smooth wheel scrolling on the window, driven by GSAP's ticker so ScrollTrigger and Lenis agree on
 * every frame. Touch scrolling stays native. Destroying it removes Lenis's classes from <html>.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    const l = new Lenis({ autoRaf: false, stopInertiaOnNavigate: true });
    l.on("scroll", () => ScrollTrigger.update());
    // Pins change the page height; Lenis must clamp to the new limit at once, not after its debounce.
    const resize = () => l.resize();
    ScrollTrigger.addEventListener("refresh", resize);
    const tick = (time: number) => l.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // Publish from a frame callback rather than synchronously inside the effect.
    const raf = requestAnimationFrame(() => setLenis(l));
    return () => {
      cancelAnimationFrame(raf);
      ScrollTrigger.removeEventListener("refresh", resize);
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      l.destroy();
    };
  }, []);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
