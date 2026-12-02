"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const MOTTO_SLOTS = ["TIME", "SPEED", "QUANTITY"] as const;
const REDUCED_MOTION_FALLBACK = "QUANTITY";
const HOLD_DURATION_MS = 2800;

export interface MottoReelProps {
  /** Pauses the vertical slot-machine cycle (e.g., while reading an expanded case study). */
  readonly isPaused?: boolean;
  readonly forceReducedMotion?: boolean;
  readonly className?: string;
}

/**
 * Vertical slot-machine motto reel rendered in the repo's Roguepunk display font (`font-display`).
 * Cycles the third word through `TIME`, `SPEED`, and `QUANTITY` with GPU-composited transforms,
 * pauses when `isPaused` is true, and falls back to static `QUALITY OVER QUANTITY` under reduced motion.
 */
export function MottoReel({
  isPaused = false,
  forceReducedMotion = false,
  className = "",
}: MottoReelProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const shouldReduceMotion = prefersReducedMotion || forceReducedMotion;
  const [slotIndex, setSlotIndex] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion || isPaused) return;

    const timerId = window.setInterval(() => {
      setSlotIndex((prev) => (prev + 1) % MOTTO_SLOTS.length);
    }, HOLD_DURATION_MS);

    return () => {
      window.clearInterval(timerId);
    };
  }, [shouldReduceMotion, isPaused]);

  const activeWord = shouldReduceMotion
    ? REDUCED_MOTION_FALLBACK
    : (MOTTO_SLOTS[slotIndex] ?? REDUCED_MOTION_FALLBACK);

  return (
    <div className={`inline-flex items-baseline ${className}`.trim()}>
      <span className="sr-only">Quality over time, speed, and quantity</span>

      <span
        aria-hidden="true"
        className="inline-flex flex-wrap items-baseline gap-x-[0.38em] font-display text-[1.1rem] leading-[1.15] tracking-[0.09em] whitespace-nowrap uppercase sm:text-xl lg:text-[clamp(1.05rem,1.45vw,1.6rem)]"
      >
        <span className="text-[#f5f1f2]/95 drop-shadow-[0_0_12px_rgba(255,255,255,0.12)]">
          QUALITY OVER
        </span>

        {/* Clipped vertical slot-machine window sized to the widest word (`QUANTITY`) */}
        <span className="relative inline-flex items-baseline overflow-hidden align-baseline">
          <span className="invisible select-none">QUANTITY</span>

          {shouldReduceMotion ? (
            <span className="absolute inset-0 text-[#ff0f39] drop-shadow-[0_0_16px_rgba(255,15,57,0.52)]">
              {REDUCED_MOTION_FALLBACK}
            </span>
          ) : (
            <AnimatePresence initial={false}>
              <motion.span
                key={activeWord}
                initial={{ y: "105%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={{ y: "-105%", opacity: 0 }}
                transition={{
                  type: "spring",
                  duration: 0.35,
                  bounce: 0.16,
                }}
                className="absolute inset-0 text-[#ff0f39] drop-shadow-[0_0_16px_rgba(255,15,57,0.52)] will-change-transform"
              >
                {activeWord}
              </motion.span>
            </AnimatePresence>
          )}
        </span>
      </span>
    </div>
  );
}
