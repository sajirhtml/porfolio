"use client";
import { useEffect, useRef } from "react";
import { useMediaQuery } from "@/lib/use-media-query";

const QUERY = "(pointer: fine) and (prefers-reduced-motion: no-preference)";

/** A cobalt ink dot that trails the pointer and swells over links and buttons. Plain rAF, no GSAP. */
export function InkCursor() {
  const enabled = useMediaQuery(QUERY);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const el = dot.current!;
    const root = document.documentElement;
    root.classList.add("has-ink-cursor");
    const target = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    let frame = 0;
    const tick = () => {
      pos.x += (target.x - pos.x) * 0.22;
      pos.y += (target.y - pos.y) * 0.22;
      el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      // Sleep once the dot has caught up; the next pointermove wakes it.
      frame = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.1 ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      const interactive = (e.target as Element | null)?.closest?.("a, button, [role='button']");
      el.dataset.active = interactive ? "true" : "false";
      wake();
    };
    const onLeave = () => {
      target.x = -100;
      target.y = -100;
      wake();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      root.classList.remove("has-ink-cursor");
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div
      ref={dot}
      data-ink-cursor
      aria-hidden="true"
      className="ink-cursor"
      style={{ transform: "translate3d(-100px, -100px, 0)" }}
    />
  );
}
