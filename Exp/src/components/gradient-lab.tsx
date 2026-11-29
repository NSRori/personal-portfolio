"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AnimatedOrientationBackground } from "@/components/animated-gradient-block";
import type { AnimationDesignPreset } from "@/data/gradient-blocks";

export interface GradientLabProps {
  readonly presets: readonly AnimationDesignPreset[];
}

function getGridClass(count: number): string {
  if (count <= 1) return "grid-cols-1";
  if (count === 2) return "grid-cols-1 md:grid-cols-2";
  if (count === 3) return "grid-cols-1 md:grid-cols-3";
  if (count === 4) return "grid-cols-1 sm:grid-cols-2";
  if (count <= 6) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
  if (count <= 9) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 lg:grid-rows-3";
  return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";
}

/**
 * 3x3 animated background matrix combining all 8 Crimson Smoke Silk orientations
 * across 3 layout columns (Single, 4x2 Mosaic, Hybrid) x 3 motion rows.
 */
export function GradientLab({ presets }: GradientLabProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hideHud, setHideHud] = useState(false);

  const activeIndex = selectedId
    ? presets.findIndex((preset) => preset.id === selectedId)
    : -1;
  const activePreset = activeIndex >= 0 ? presets[activeIndex] : undefined;

  const closeFullscreen = useCallback(() => {
    setSelectedId(null);
    setHideHud(false);
  }, []);

  const stepFullscreen = useCallback(
    (delta: number) => {
      if (activeIndex < 0 || presets.length === 0) return;
      const nextIndex = (activeIndex + delta + presets.length) % presets.length;
      const nextPreset = presets[nextIndex];
      if (nextPreset) {
        setSelectedId(nextPreset.id);
      }
    },
    [activeIndex, presets],
  );

  useEffect(() => {
    if (!activePreset) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeFullscreen();
      } else if (event.key === "ArrowRight") {
        stepFullscreen(1);
      } else if (event.key === "ArrowLeft") {
        stepFullscreen(-1);
      } else if (event.key === "h" || event.key === "H") {
        setHideHud((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activePreset, closeFullscreen, stepFullscreen]);

  const gridClass = getGridClass(presets.length);

  return (
    <main className="relative min-h-screen w-screen bg-[#010101] lg:h-screen lg:overflow-hidden">
      {/* 3x3 matrix: 3 layout columns x 3 animation rows */}
      <div
        className={`grid h-full min-h-screen w-full gap-px bg-white/10 lg:min-h-0 ${gridClass}`}
      >
        {presets.map((preset) => (
          <div key={preset.id} className="min-h-[220px] lg:min-h-0">
            <AnimatedOrientationBackground
              preset={preset}
              onSelect={(chosen) => setSelectedId(chosen.id)}
            />
          </div>
        ))}
      </div>

      {/* Fullscreen preview */}
      <AnimatePresence>
        {activePreset && (
          <motion.div
            key={activePreset.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed inset-0 z-50"
          >
            <AnimatedOrientationBackground
              preset={activePreset}
              isFullscreen
              hideChrome={hideHud}
            />

            <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
              {hideHud ? (
                <button
                  type="button"
                  onClick={() => setHideHud(false)}
                  className="pointer-events-auto rounded-full border border-white/15 bg-black/55 px-3.5 py-1.5 text-xs text-white/80 backdrop-blur-md transition hover:border-red-500/40 hover:text-white"
                >
                  Show Controls (H)
                </button>
              ) : (
                <div className="pointer-events-auto flex flex-wrap items-center gap-3 rounded-2xl border border-white/15 bg-black/65 px-4 py-2.5 text-xs text-neutral-200 shadow-2xl backdrop-blur-xl">
                  <div className="flex flex-wrap items-center gap-2 pr-1">
                    <span className="rounded-md border border-white/15 bg-white/5 px-2 py-0.5 font-mono font-semibold text-white">
                      {activePreset.id}
                    </span>
                    <span className="font-semibold text-white">
                      {activePreset.name}
                    </span>
                    <span className="rounded-md border border-red-500/25 bg-red-500/10 px-2 py-0.5 text-[11px] text-red-200">
                      {activePreset.layoutLabel}
                    </span>
                    <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-neutral-300">
                      {activePreset.motionLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 border-l border-white/10 pl-3">
                    <button
                      type="button"
                      onClick={() => stepFullscreen(-1)}
                      aria-label="Previous animation design"
                      className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-neutral-200 transition hover:border-red-500/40 hover:bg-white/10"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={() => stepFullscreen(1)}
                      aria-label="Next animation design"
                      className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-neutral-200 transition hover:border-red-500/40 hover:bg-white/10"
                    >
                      →
                    </button>
                    <button
                      type="button"
                      onClick={() => setHideHud(true)}
                      className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-neutral-200 transition hover:border-red-500/40 hover:bg-white/10"
                    >
                      Hide UI (H)
                    </button>
                    <button
                      type="button"
                      onClick={closeFullscreen}
                      className="rounded-lg border border-red-500/40 bg-red-600/20 px-3 py-1 font-medium text-red-100 transition hover:bg-red-600/35"
                    >
                      Exit (Esc)
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
