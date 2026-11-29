"use client";

import { useId, useRef, useSyncExternalStore, type PointerEvent } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTime,
  useTransform,
} from "motion/react";
import {
  NEUTRAL_TEMPLATE_THEME,
  type ColorStopSlot,
  type GradientThemePalette,
} from "./gradient-template-palette";

const emptySubscribe = () => () => {};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function hexWithAlpha(hex: string, alpha: number): string {
  const clean = hex.trim().replace("#", "");
  const normalized =
    clean.length === 3
      ? clean
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : clean.slice(0, 6);

  if (normalized.length !== 6) {
    return hex;
  }

  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1).toFixed(3)})`;
}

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

function buildTemplateLinearLayer(
  stops: readonly ColorStopSlot[],
  baseAngle: number,
  x: number,
  y: number,
  breathReach: number,
): string {
  const { ux, uy } = getTravelUnitVector(baseAngle);
  const perpDot = ((x - 50) * -uy + (y - 50) * ux) / 50;
  const angle = Math.round(baseAngle + perpDot * 7);

  const parallelDot = ((x - 50) * ux + (y - 50) * uy) / 50;
  const reachShift = parallelDot * 6.5 + breathReach;

  const formattedStops = stops.map((stop, index) => {
    if (index === 0) return `${stop.hex} 0%`;
    if (index === stops.length - 1) return `${stop.hex} 100%`;
    const bellWeight = Math.sin((stop.baseOffset / 100) * Math.PI);
    const offset = clamp(stop.baseOffset + reachShift * bellWeight, 3, 97);
    return `${stop.hex} ${offset.toFixed(1)}%`;
  });

  return `linear-gradient(${angle}deg, ${formattedStops.join(", ")})`;
}

function buildTemplateSmokeLayer(
  theme: GradientThemePalette,
  baseAngle: number,
  x: number,
  y: number,
): string {
  const { ux, uy } = getTravelUnitVector(baseAngle);
  const xShift = (x - 50) * 0.22;
  const yShift = (y - 50) * 0.22;

  const originX = clamp(50 - ux * 36 + xShift, 0, 100).toFixed(1);
  const originY = clamp(50 - uy * 36 + yShift, 0, 100).toFixed(1);
  const endX = clamp(50 + ux * 36 - xShift, 0, 100).toFixed(1);
  const endY = clamp(50 + uy * 36 - yShift, 0, 100).toFixed(1);
  const conicAngle = Math.round(baseAngle + (x - 50) * 0.3);

  const originGlow1 = hexWithAlpha(theme.layers.originGlowPrimaryHex, 0.173);
  const originGlow2 = hexWithAlpha(theme.layers.originGlowSecondaryHex, 0.102);
  const endShadow1 = hexWithAlpha(theme.layers.endShadowPrimaryHex, 0.58);
  const endShadow2 = hexWithAlpha(theme.layers.endShadowSecondaryHex, 0.314);
  const fold1 = hexWithAlpha(theme.layers.silkFoldPrimaryHex, 0.149);
  const fold2 = hexWithAlpha(theme.layers.silkFoldSecondaryHex, 0.102);

  return [
    `radial-gradient(ellipse 100% 75% at ${originX}% ${originY}%, ${originGlow1} 0%, ${originGlow2} 38%, transparent 76%)`,
    `radial-gradient(ellipse 105% 80% at ${endX}% ${endY}%, ${endShadow1} 0%, ${endShadow2} 44%, transparent 82%)`,
    `conic-gradient(from ${conicAngle}deg at ${(48 + xShift * 0.45).toFixed(1)}% ${(48 + yShift * 0.45).toFixed(1)}%, transparent 0deg, ${fold1} 70deg, ${fold2} 135deg, transparent 225deg)`,
  ].join(", ");
}

export interface GradientTemplateBackgroundProps {
  /** Supply any custom GradientThemePalette to apply your own colors. */
  readonly theme?: GradientThemePalette;
  /** Initial starting angle in degrees (0=B->T, 135=TL->BR, etc.). Defaults to 0. */
  readonly initialAngle?: number;
  /** Enable spring-smoothed pointer tilt and smoky reach interaction. Defaults to true. */
  readonly interactive?: boolean;
  /** When true, positions as a fixed full-viewport background behind page content. */
  readonly fixedFullscreen?: boolean;
  readonly className?: string;
}

/**
 * Color-agnostic smoky breathing orbit background template (A7 engine).
 * All linear stops, smoke glow ellipses, shadow veils, and conic silk folds
 * derive dynamically from the supplied `theme` palette with zero hardcoded colors.
 */
export function GradientTemplateBackground({
  theme = NEUTRAL_TEMPLATE_THEME,
  initialAngle = 0,
  interactive = true,
  fixedFullscreen = true,
  className = "",
}: GradientTemplateBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const noiseId = useId().replace(/:/g, "");

  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const time = useTime();
  const rawX = useMotionValue(theme.restingPoint.x);
  const rawY = useMotionValue(theme.restingPoint.y);
  const smoothX = useSpring(rawX, theme.spring);
  const smoothY = useSpring(rawY, theme.spring);

  const baseBackground = useTransform(
    [time, smoothX, smoothY],
    (latest: number[]) => {
      const t = latest[0] ?? 0;
      const x = latest[1] ?? theme.restingPoint.x;
      const y = latest[2] ?? theme.restingPoint.y;

      const angle = initialAngle + (t / theme.orbitCycleMs) * 360;
      const breathReach =
        Math.sin((t / theme.breathCycleMs) * Math.PI * 2) *
        theme.breathAmplitude;

      return buildTemplateLinearLayer(theme.stops, angle, x, y, breathReach);
    },
  );

  const smokeLayer = useTransform(
    [time, smoothX, smoothY],
    (latest: number[]) => {
      const t = latest[0] ?? 0;
      const x = latest[1] ?? theme.restingPoint.x;
      const y = latest[2] ?? theme.restingPoint.y;
      const angle = initialAngle + (t / theme.orbitCycleMs) * 360;
      return buildTemplateSmokeLayer(theme, angle, x, y);
    },
  );

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!interactive) return;
    const el = containerRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const nextX = ((event.clientX - rect.left) / rect.width) * 100;
    const nextY = ((event.clientY - rect.top) / rect.height) * 100;
    rawX.set(clamp(nextX, 0, 100));
    rawY.set(clamp(nextY, 0, 100));
  };

  const handlePointerLeave = () => {
    if (!interactive) return;
    rawX.set(theme.restingPoint.x);
    rawY.set(theme.restingPoint.y);
  };

  const layoutClass = fixedFullscreen
    ? "fixed inset-0 -z-10"
    : "relative h-full w-full";

  return (
    <motion.div
      ref={containerRef}
      aria-hidden="true"
      onPointerEnter={handlePointerMove}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        backgroundColor: theme.baseColor,
        ...(isHydrated ? { background: baseBackground } : undefined),
      }}
      className={`${layoutClass} overflow-hidden select-none ${className}`.trim()}
    >
      {isHydrated && (
        <motion.div
          style={{ background: smokeLayer }}
          className="pointer-events-none absolute inset-0"
        />
      )}

      {isHydrated && (
        <svg
          style={{ opacity: theme.grainOpacity }}
          className="pointer-events-none absolute inset-0 h-full w-full mix-blend-overlay"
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
      )}
    </motion.div>
  );
}
