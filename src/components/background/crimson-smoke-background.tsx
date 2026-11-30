"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  CRIMSON_SMOKE_A7_CONFIG,
  type ColorStopSpec,
  type CrimsonSmokeConfig,
} from "./crimson-smoke-palette";

const emptySubscribe = () => () => {};

function getTravelUnitVector(angleDeg: number): {
  readonly ux: number;
  readonly uy: number;
} {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    ux: Math.sin(rad),
    uy: -Math.cos(rad),
  };
}

function buildCrimsonLinearLayer(
  stops: readonly ColorStopSpec[],
  baseAngle: number,
): string {
  const formattedStops = stops.map((stop, index) => {
    if (index === 0) return `${stop.hex} 0%`;
    if (index === stops.length - 1) return `${stop.hex} 100%`;
    return `${stop.hex} ${stop.baseOffset.toFixed(1)}%`;
  });

  return `linear-gradient(${Math.round(baseAngle)}deg, ${formattedStops.join(", ")})`;
}

function buildCrimsonSmokeLayer(baseAngle: number): string {
  const { ux, uy } = getTravelUnitVector(baseAngle);
  const redOriginX = (50 - ux * 36).toFixed(1);
  const redOriginY = (50 - uy * 36).toFixed(1);
  const blackEndX = (50 + ux * 36).toFixed(1);
  const blackEndY = (50 + uy * 36).toFixed(1);

  return [
    `radial-gradient(ellipse 100% 75% at ${redOriginX}% ${redOriginY}%, #ff0f392c 0%, #a616351a 38%, transparent 76%)`,
    `radial-gradient(ellipse 105% 80% at ${blackEndX}% ${blackEndY}%, #00000094 0%, #14030750 44%, transparent 82%)`,
    `conic-gradient(from ${Math.round(baseAngle)}deg at 48% 48%, transparent 0deg, #6a102726 70deg, #8f0b191a 135deg, transparent 225deg)`,
  ].join(", ");
}

export interface CrimsonSmokeBackgroundProps {
  /** Override locked A7 defaults (stops, baseColor, grainOpacity). */
  readonly config?: CrimsonSmokeConfig;
  /** Static orientation angle in degrees (0=B->T, 135=TL->BR, etc.). Defaults to 0. */
  readonly initialAngle?: number;
  /** Preserved for API compatibility; background avoids per-frame JS gradient repaints. */
  readonly interactive?: boolean;
  /** When true, positions as a fixed full-viewport background behind page content. */
  readonly fixedFullscreen?: boolean;
  readonly className?: string;
}

/**
 * GPU-friendly Crimson Smoke Silk background.
 * Uses a static 11-stop gradient base, GPU-composited transform/opacity smoke breathing,
 * and a static pre-tiled PNG grain overlay (zero SVG feTurbulence or per-frame gradient repaints).
 */
export function CrimsonSmokeBackground({
  config = CRIMSON_SMOKE_A7_CONFIG,
  initialAngle = 0,
  fixedFullscreen = true,
  className = "",
}: CrimsonSmokeBackgroundProps) {
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const baseBackground = useMemo(
    () => buildCrimsonLinearLayer(config.stops, initialAngle),
    [config.stops, initialAngle],
  );

  const smokeLayer = useMemo(
    () => buildCrimsonSmokeLayer(initialAngle),
    [initialAngle],
  );

  const layoutClass = fixedFullscreen
    ? "fixed inset-0 z-0"
    : "relative h-full w-full";

  return (
    <div
      aria-hidden="true"
      style={
        isHydrated
          ? {
              backgroundColor: config.baseColor,
              backgroundImage: baseBackground,
            }
          : undefined
      }
      className={`${layoutClass} bg-[#010101] overflow-hidden select-none ${className}`.trim()}
    >
      {isHydrated && (
        <div
          style={{ backgroundImage: smokeLayer }}
          className="crimson-smoke-breathe pointer-events-none absolute inset-0"
        />
      )}

      {/* Static pre-tiled PNG grain texture (deferred post-hydration against Dark Reader mutations) */}
      {isHydrated && (
        <div
          aria-hidden="true"
          style={{
            opacity: config.grainOpacity,
            backgroundImage: 'url("/textures/grain-tile.png")',
            backgroundRepeat: "repeat",
            backgroundSize: "64px 64px",
            willChange: "auto",
          }}
          className="pointer-events-none fixed inset-0 h-full w-full"
        />
      )}
    </div>
  );
}
