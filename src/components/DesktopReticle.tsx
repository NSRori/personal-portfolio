"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

export interface DesktopReticleProps {
  readonly forceReducedMotion?: boolean;
}

/**
 * C3 Desktop Precision Reticle: GPU-composited (`translate3d`) cursor ring
 * active only on fine-pointer desktops when reduced motion is disabled.
 */
export function DesktopReticle({
  forceReducedMotion = false,
}: DesktopReticleProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const shouldDisable = prefersReducedMotion || forceReducedMotion;
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ring = ringRef.current;
    if (!ring || shouldDisable) return;

    const finePointer = window.matchMedia("(pointer: fine)");
    if (!finePointer.matches) return;

    let rafId = 0;
    let latestX = -100;
    let latestY = -100;
    let visible = false;

    const flush = () => {
      rafId = 0;
      ring.style.opacity = visible ? "1" : "0";
      ring.style.transform = `translate3d(${(latestX - 16).toFixed(1)}px, ${(latestY - 16).toFixed(1)}px, 0)`;
    };

    const handleMove = (event: globalThis.PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      latestX = event.clientX;
      latestY = event.clientY;
      visible = true;
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(flush);
      }
    };

    const handleLeave = () => {
      visible = false;
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(flush);
      }
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", handleLeave);

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("pointermove", handleMove);
      document.documentElement.removeEventListener("pointerleave", handleLeave);
    };
  }, [shouldDisable]);

  if (shouldDisable) return null;

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      style={{ opacity: 0, transform: "translate3d(-100px, -100px, 0)" }}
      className="pointer-events-none fixed top-0 left-0 z-50 hidden h-8 w-8 rounded-full border border-[#ff0f39]/55 shadow-[0_0_12px_rgba(255,15,57,0.22)] transition-opacity duration-150 will-change-transform lg:block"
    >
      <span className="absolute top-1/2 left-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ff4d6d]/80" />
    </div>
  );
}
