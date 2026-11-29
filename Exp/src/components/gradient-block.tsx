"use client";

import { useId, useRef, useSyncExternalStore, type PointerEvent } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import type { ColorStopSpec, OrientationBlockPreset } from "@/data/gradient-blocks";

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export const emptySubscribe = () => () => {};

export function getTravelUnitVector(angleDeg: number): {
  readonly ux: number;
  readonly uy: number;
} {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    ux: Math.sin(rad),
    uy: -Math.cos(rad),
  };
}

export function buildOrientedGradient(
  stops: readonly ColorStopSpec[],
  baseAngle: number,
  x: number,
  y: number,
  extraReach = 0,
): string {
  const { ux, uy } = getTravelUnitVector(baseAngle);
  // Perpendicular vector pivots angle subtly when moving across the gradient axis.
  const perpDot = ((x - 50) * -uy + (y - 50) * ux) / 50;
  const angle = Math.round(baseAngle + perpDot * 7);

  // Parallel projection shifts middle stops smoothly along the block's active direction.
  const parallelDot = ((x - 50) * ux + (y - 50) * uy) / 50;
  const reachShift = parallelDot * 6.5 + extraReach;

  const formattedStops = stops.map((stop, index) => {
    if (index === 0) return `${stop.hex} 0%`;
    if (index === stops.length - 1) return `${stop.hex} 100%`;
    const bellWeight = Math.sin((stop.baseOffset / 100) * Math.PI);
    const offset = clamp(stop.baseOffset + reachShift * bellWeight, 3, 97);
    return `${stop.hex} ${offset.toFixed(1)}%`;
  });

  return `linear-gradient(${angle}deg, ${formattedStops.join(", ")})`;
}

export function buildSilkSmokeLayer(
  baseAngle: number,
  x: number,
  y: number,
): string {
  const { ux, uy } = getTravelUnitVector(baseAngle);
  const xShift = (x - 50) * 0.22;
  const yShift = (y - 50) * 0.22;

  const redOriginX = clamp(50 - ux * 36 + xShift, 0, 100).toFixed(1);
  const redOriginY = clamp(50 - uy * 36 + yShift, 0, 100).toFixed(1);
  const blackEndX = clamp(50 + ux * 36 - xShift, 0, 100).toFixed(1);
  const blackEndY = clamp(50 + uy * 36 - yShift, 0, 100).toFixed(1);
  const conicAngle = Math.round(baseAngle + (x - 50) * 0.3);

  return [
    `radial-gradient(ellipse 100% 75% at ${redOriginX}% ${redOriginY}%, #ff0f392c 0%, #a616351a 38%, transparent 76%)`,
    `radial-gradient(ellipse 105% 80% at ${blackEndX}% ${blackEndY}%, #00000094 0%, #14030750 44%, transparent 82%)`,
    `conic-gradient(from ${conicAngle}deg at ${(48 + xShift * 0.45).toFixed(1)}% ${(48 + yShift * 0.45).toFixed(1)}%, transparent 0deg, #6a102726 70deg, #8f0b191a 135deg, transparent 225deg)`,
  ].join(", ");
}

/**
 * Ultra-fine smoky SVG grain that suppresses dark-red banding on 8-bit displays.
 */
export function FilmGrainOverlay({ noiseId }: { readonly noiseId: string }) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.035] mix-blend-overlay"
    >
      <filter id={noiseId}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.72"
          numOctaves="2"
          stitchTiles="stitch"
        />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${noiseId})`} />
    </svg>
  );
}

export interface SilkSmokeBackgroundProps {
  readonly preset: OrientationBlockPreset;
  readonly isFullscreen?: boolean;
  readonly hideChrome?: boolean;
  readonly onSelect?: (preset: OrientationBlockPreset) => void;
}

/**
 * Reusable smoky, silky linear background block supporting any directional orientation.
 * Tracks pointer movement via MotionValues for 60fps hover motion without React re-renders.
 */
export function SilkSmokeBackground({
  preset,
  isFullscreen = false,
  hideChrome = false,
  onSelect,
}: SilkSmokeBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const noiseId = useId().replace(/:/g, "");

  // Defer dynamic inline gradient styles & SVG filter until after hydration so browser
  // extensions (e.g. Dark Reader) cannot trigger React hydration mismatches.
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const rawX = useMotionValue(preset.restingPoint.x);
  const rawY = useMotionValue(preset.restingPoint.y);

  const smoothX = useSpring(rawX, preset.spring);
  const smoothY = useSpring(rawY, preset.spring);

  const baseBackground = useTransform([smoothX, smoothY], (latest: number[]) => {
    const x = latest[0] ?? preset.restingPoint.x;
    const y = latest[1] ?? preset.restingPoint.y;
    return buildOrientedGradient(preset.stops, preset.baseAngle, x, y);
  });

  // Anchors smoky red glow near the red origin and shadow veil near Jet Black for any angle.
  const silkSmokeLayer = useTransform([smoothX, smoothY], (latest: number[]) => {
    const x = latest[0] ?? preset.restingPoint.x;
    const y = latest[1] ?? preset.restingPoint.y;
    return buildSilkSmokeLayer(preset.baseAngle, x, y);
  });

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const nextX = ((event.clientX - rect.left) / rect.width) * 100;
    const nextY = ((event.clientY - rect.top) / rect.height) * 100;

    rawX.set(clamp(nextX, 0, 100));
    rawY.set(clamp(nextY, 0, 100));
  };

  const handlePointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    handlePointerMove(event);
  };

  const handlePointerLeave = () => {
    rawX.set(preset.restingPoint.x);
    rawY.set(preset.restingPoint.y);
  };

  const isInteractiveTrigger = Boolean(onSelect) && !isFullscreen;

  return (
    <motion.div
      ref={containerRef}
      role={isInteractiveTrigger ? "button" : undefined}
      tabIndex={isInteractiveTrigger ? 0 : undefined}
      aria-label={
        isInteractiveTrigger
          ? `Open ${preset.id} ${preset.name} (${preset.orientationLabel}) in fullscreen preview`
          : undefined
      }
      onClick={isInteractiveTrigger ? () => onSelect?.(preset) : undefined}
      onKeyDown={
        isInteractiveTrigger
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onSelect?.(preset);
              }
            }
          : undefined
      }
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={isHydrated ? { background: baseBackground } : undefined}
      className={[
        "group relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#010101] select-none",
        isInteractiveTrigger
          ? "cursor-pointer focus-visible:outline-2 focus-visible:outline-red-500"
          : "",
      ].join(" ")}
    >
      {/* Silky smoky atmospheric fold layer */}
      {isHydrated && (
        <motion.div
          aria-hidden="true"
          style={{ background: silkSmokeLayer }}
          className="pointer-events-none absolute inset-0"
        />
      )}

      {/* Ultra-fine smoky grain suppresses dark-red banding on 8-bit displays */}
      {isHydrated && <FilmGrainOverlay noiseId={noiseId} />}

      {!hideChrome && !isFullscreen && (
        <>
          {/* Top badges */}
          <div className="pointer-events-none relative z-10 flex items-center justify-between p-3.5">
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-white/15 bg-black/55 px-2.5 py-0.5 font-mono text-xs font-medium tracking-wider text-white/90 backdrop-blur-sm">
                {preset.id}
              </span>
              <span className="rounded-full border border-red-500/25 bg-black/50 px-2.5 py-0.5 text-[11px] font-medium text-red-200/90 backdrop-blur-sm">
                {preset.orientationLabel}
              </span>
            </div>
            <span className="rounded-full border border-white/10 bg-black/45 px-2.5 py-0.5 text-[11px] text-white/75 opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100">
              Fullscreen
            </span>
          </div>

          {/* Bottom details */}
          <div className="pointer-events-none relative z-10 p-3.5">
            <div className="rounded-xl border border-white/10 bg-black/50 p-3 backdrop-blur-md transition-colors duration-200 group-hover:border-red-500/35 group-hover:bg-black/65">
              <h2 className="text-sm font-semibold tracking-tight text-white">
                {preset.name}
              </h2>
              <p className="mt-1 text-[11px] leading-relaxed text-neutral-300/80">
                {preset.description}
              </p>
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
}
