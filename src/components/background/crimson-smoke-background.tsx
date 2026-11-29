"use client";

import {
  useEffect,
  useId,
  useRef,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTime,
  useTransform,
} from "motion/react";
import {
  CRIMSON_SMOKE_A7_CONFIG,
  type ColorStopSpec,
  type CrimsonSmokeConfig,
} from "./crimson-smoke-palette";

const emptySubscribe = () => () => {};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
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

function buildCrimsonLinearLayer(
  stops: readonly ColorStopSpec[],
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

function buildCrimsonSmokeLayer(baseAngle: number, x: number, y: number): string {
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

export interface CrimsonSmokeBackgroundProps {
  /** Override locked A7 defaults (orbit speed, breathing rhythm, spring, stops). */
  readonly config?: CrimsonSmokeConfig;
  /** Initial starting angle in degrees (0=B->T, 135=TL->BR, etc.). Defaults to 0. */
  readonly initialAngle?: number;
  /** Enable spring-smoothed pointer tilt and smoky reach interaction. Defaults to true. */
  readonly interactive?: boolean;
  /** When true, positions as a fixed full-viewport background behind page content. */
  readonly fixedFullscreen?: boolean;
  readonly className?: string;
}

/**
 * Locked A7 ("Single · Breathing Orbit") Crimson Smoke Silk animated background.
 * Smoothly sweeps through all 8 compass orientations with bell-weighted smoky breathing,
 * 5-layer silk depth, anti-banding grain, and optional pointer reactivity.
 */
export function CrimsonSmokeBackground({
  config = CRIMSON_SMOKE_A7_CONFIG,
  initialAngle = 0,
  interactive = true,
  fixedFullscreen = true,
  className = "",
}: CrimsonSmokeBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const noiseId = useId().replace(/:/g, "");

  // Defers inline gradient styles and SVG filter until post-hydration to avoid
  // mismatches caused by browser dark-mode extensions (e.g. Dark Reader).
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const time = useTime();
  const rawX = useMotionValue(config.restingPoint.x);
  const rawY = useMotionValue(config.restingPoint.y);
  const smoothX = useSpring(rawX, config.spring);
  const smoothY = useSpring(rawY, config.spring);

  const baseBackground = useTransform(
    [time, smoothX, smoothY],
    (latest: number[]) => {
      const t = latest[0] ?? 0;
      const x = latest[1] ?? config.restingPoint.x;
      const y = latest[2] ?? config.restingPoint.y;

      const angle = initialAngle + (t / config.orbitCycleMs) * 360;
      const breathReach =
        Math.sin((t / config.breathCycleMs) * Math.PI * 2) *
        config.breathAmplitude;

      return buildCrimsonLinearLayer(config.stops, angle, x, y, breathReach);
    },
  );

  const smokeLayer = useTransform(
    [time, smoothX, smoothY],
    (latest: number[]) => {
      const t = latest[0] ?? 0;
      const x = latest[1] ?? config.restingPoint.x;
      const y = latest[2] ?? config.restingPoint.y;
      const angle = initialAngle + (t / config.orbitCycleMs) * 360;
      return buildCrimsonSmokeLayer(angle, x, y);
    },
  );

  useEffect(() => {
    if (!interactive || !fixedFullscreen) return;

    const onWindowPointerMove = (event: globalThis.PointerEvent) => {
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      rawX.set(clamp((event.clientX / vw) * 100, 0, 100));
      rawY.set(clamp((event.clientY / vh) * 100, 0, 100));
    };

    const onWindowPointerLeave = () => {
      rawX.set(config.restingPoint.x);
      rawY.set(config.restingPoint.y);
    };

    window.addEventListener("pointermove", onWindowPointerMove, {
      passive: true,
    });
    document.documentElement.addEventListener(
      "pointerleave",
      onWindowPointerLeave,
    );

    return () => {
      window.removeEventListener("pointermove", onWindowPointerMove);
      document.documentElement.removeEventListener(
        "pointerleave",
        onWindowPointerLeave,
      );
    };
  }, [
    interactive,
    fixedFullscreen,
    rawX,
    rawY,
    config.restingPoint.x,
    config.restingPoint.y,
  ]);

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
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
    rawX.set(config.restingPoint.x);
    rawY.set(config.restingPoint.y);
  };

  const layoutClass = fixedFullscreen
    ? "fixed inset-0 z-0"
    : "relative h-full w-full";

  return (
    <motion.div
      ref={containerRef}
      aria-hidden="true"
      onPointerEnter={handlePointerMove}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        isHydrated
          ? {
              backgroundColor: config.baseColor,
              background: baseBackground,
            }
          : undefined
      }
      className={`${layoutClass} bg-[#010101] overflow-hidden select-none ${className}`.trim()}
    >
      {isHydrated && (
        <motion.div
          style={{ background: smokeLayer }}
          className="pointer-events-none absolute inset-0"
        />
      )}

      {isHydrated && (
        <svg
          aria-hidden="true"
          style={{ opacity: config.grainOpacity }}
          className="pointer-events-none fixed inset-0 h-full w-full mix-blend-soft-light"
        >
          <filter id={noiseId}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
              numOctaves="3"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#${noiseId})`} />
        </svg>
      )}
    </motion.div>
  );
}
