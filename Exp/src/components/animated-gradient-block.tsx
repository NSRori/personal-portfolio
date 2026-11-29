"use client";

import { useId, useRef, useSyncExternalStore, type PointerEvent } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTime,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  buildOrientedGradient,
  buildSilkSmokeLayer,
  clamp,
  emptySubscribe,
  FilmGrainOverlay,
} from "@/components/gradient-block";
import {
  ORIENTATION_BLOCKS,
  type AnimationDesignPreset,
  type OrientationBlockPreset,
} from "@/data/gradient-blocks";

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Maps elapsed time into a smooth [0..8) compass step progress that dwells briefly
 * on each of the 8 orientations before gliding smoothly to the next clockwise bearing.
 */
function computeCompassStepProgress(timeMs: number, cycleMs: number): number {
  const stepMs = cycleMs / 8;
  const totalSteps = timeMs / stepMs;
  const currentStep = Math.floor(totalSteps);
  const localFraction = totalSteps - currentStep;
  const dwellRatio = 0.55;

  if (localFraction <= dwellRatio) {
    return currentStep;
  }

  const glideFraction = (localFraction - dwellRatio) / (1 - dwellRatio);
  return currentStep + easeInOutCubic(glideFraction);
}

function circularDistance(a: number, b: number, period: number): number {
  const diff = Math.abs((((a - b) % period) + period) % period);
  return Math.min(diff, period - diff);
}

interface FramePose {
  readonly angle: number;
  readonly reachDelta: number;
  readonly beaconOpacity: number;
}

function computeSingleCanvasPose(
  preset: AnimationDesignPreset,
  timeMs: number,
): FramePose {
  if (preset.motionStyle === "orbit") {
    const angle = (timeMs / preset.cycleMs) * 360;
    const reachDelta = Math.sin((timeMs / 6000) * Math.PI * 2) * 2.5;
    return { angle, reachDelta, beaconOpacity: 0 };
  }

  if (preset.motionStyle === "compass-step") {
    const stepProgress = computeCompassStepProgress(timeMs, preset.cycleMs);
    const glidePulse = stepProgress - Math.floor(stepProgress);
    const angle = stepProgress * 45;
    const reachDelta = Math.sin(glidePulse * Math.PI) * 3.5;
    return { angle, reachDelta, beaconOpacity: 0 };
  }

  // breathing-wave
  const angle = (timeMs / preset.cycleMs) * 360;
  const reachDelta = Math.sin((timeMs / 4500) * Math.PI * 2) * 9.5;
  return { angle, reachDelta, beaconOpacity: 0 };
}

function computeTilePose(
  preset: AnimationDesignPreset,
  tileIndex: number,
  tile: OrientationBlockPreset,
  timeMs: number,
): FramePose {
  const col = tileIndex % 4;
  const row = Math.floor(tileIndex / 4);

  if (preset.motionStyle === "orbit") {
    const baseOrbit = (timeMs / preset.cycleMs) * 360;
    if (preset.layoutMode === "mosaic") {
      return {
        angle: tile.baseAngle + baseOrbit,
        reachDelta: Math.sin((timeMs / 6000) * Math.PI * 2) * 2.5,
        beaconOpacity: 0,
      };
    }

    // hybrid orbit: 45° staggered cascade across the 8 tiles
    const waveAngle = (timeMs / 5000) * Math.PI * 2 - tileIndex * (Math.PI / 4);
    return {
      angle: tile.baseAngle + baseOrbit + tileIndex * 45,
      reachDelta: Math.sin(waveAngle) * 6,
      beaconOpacity: (Math.sin(waveAngle) + 1) * 0.08,
    };
  }

  if (preset.motionStyle === "compass-step") {
    const stepProgress = computeCompassStepProgress(timeMs, preset.cycleMs);
    const activeSlot = ((stepProgress % 8) + 8) % 8;
    const dist = circularDistance(tile.clockwiseIndex, activeSlot, 8);
    const surge = Math.max(0, Math.cos(Math.min(dist, 1.5) * (Math.PI / 3)));

    if (preset.layoutMode === "mosaic") {
      return {
        angle: tile.baseAngle,
        reachDelta: surge * 11 - 2,
        beaconOpacity: surge * 0.28,
      };
    }

    // hybrid compass-step: all 8 orientations rotate sequentially across the 8 grid cells
    return {
      angle: tile.clockwiseIndex * 45 + stepProgress * 45,
      reachDelta: surge * 9,
      beaconOpacity: surge * 0.22,
    };
  }

  // breathing-wave
  if (preset.layoutMode === "mosaic") {
    const phase = (timeMs / preset.cycleMs) * Math.PI * 2 - (col * 0.65 + row * 0.85);
    return {
      angle: tile.baseAngle + Math.cos(phase) * 10,
      reachDelta: Math.sin(phase) * 10,
      beaconOpacity: Math.max(0, Math.sin(phase)) * 0.14,
    };
  }

  // hybrid breathing-wave: opposing diagonal (top row) vs cardinal (bottom row) sway
  const rowSign = row === 0 ? 1 : -1;
  const phase =
    (timeMs / preset.cycleMs) * Math.PI * 2 + col * 0.45 + (row === 0 ? 0 : Math.PI);
  return {
    angle: tile.baseAngle + Math.sin(phase) * 26 * rowSign,
    reachDelta: Math.cos(phase) * 9,
    beaconOpacity: Math.max(0, Math.cos(phase)) * 0.14,
  };
}

interface AnimatedMosaicTileProps {
  readonly preset: AnimationDesignPreset;
  readonly tile: OrientationBlockPreset;
  readonly tileIndex: number;
  readonly time: MotionValue<number>;
  readonly smoothX: MotionValue<number>;
  readonly smoothY: MotionValue<number>;
  readonly showTileLabel: boolean;
}

function AnimatedMosaicTile({
  preset,
  tile,
  tileIndex,
  time,
  smoothX,
  smoothY,
  showTileLabel,
}: AnimatedMosaicTileProps) {
  const baseBackground = useTransform(
    [time, smoothX, smoothY],
    (latest: number[]) => {
      const t = latest[0] ?? 0;
      const x = latest[1] ?? 50;
      const y = latest[2] ?? 50;
      const pose = computeTilePose(preset, tileIndex, tile, t);
      return buildOrientedGradient(
        preset.stops,
        pose.angle,
        x,
        y,
        pose.reachDelta,
      );
    },
  );

  const silkSmokeLayer = useTransform(
    [time, smoothX, smoothY],
    (latest: number[]) => {
      const t = latest[0] ?? 0;
      const x = latest[1] ?? 50;
      const y = latest[2] ?? 50;
      const pose = computeTilePose(preset, tileIndex, tile, t);
      return buildSilkSmokeLayer(pose.angle, x, y);
    },
  );

  const beaconGlow = useTransform(time, (t: number) => {
    const pose = computeTilePose(preset, tileIndex, tile, t);
    return pose.beaconOpacity;
  });

  return (
    <motion.div
      style={{ background: baseBackground }}
      className="relative h-full w-full overflow-hidden bg-[#010101]"
    >
      <motion.div
        aria-hidden="true"
        style={{ background: silkSmokeLayer }}
        className="pointer-events-none absolute inset-0"
      />
      <motion.div
        aria-hidden="true"
        style={{ opacity: beaconGlow }}
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#ff0f39]/35 via-[#a61635]/15 to-transparent"
      />
      {showTileLabel && (
        <span className="pointer-events-none absolute top-2 left-2 rounded-full border border-white/15 bg-black/45 px-2 py-0.5 font-mono text-[10px] font-medium text-white/75 backdrop-blur-sm">
          {tile.id} · {tile.baseAngle}°
        </span>
      )}
    </motion.div>
  );
}

export interface AnimatedOrientationBackgroundProps {
  readonly preset: AnimationDesignPreset;
  readonly isFullscreen?: boolean;
  readonly hideChrome?: boolean;
  readonly onSelect?: (preset: AnimationDesignPreset) => void;
}

/**
 * Reusable 8-orientation Crimson Smoke Silk background supporting single-canvas,
 * 4x2 mosaic, and hybrid animated designs with 60fps MotionValue updates.
 */
export function AnimatedOrientationBackground({
  preset,
  isFullscreen = false,
  hideChrome = false,
  onSelect,
}: AnimatedOrientationBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const noiseId = useId().replace(/:/g, "");

  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const time = useTime();
  const rawX = useMotionValue(50);
  const rawY = useMotionValue(50);
  const smoothX = useSpring(rawX, preset.spring);
  const smoothY = useSpring(rawY, preset.spring);

  const singleBaseBackground = useTransform(
    [time, smoothX, smoothY],
    (latest: number[]) => {
      const t = latest[0] ?? 0;
      const x = latest[1] ?? 50;
      const y = latest[2] ?? 50;
      const pose = computeSingleCanvasPose(preset, t);
      return buildOrientedGradient(
        preset.stops,
        pose.angle,
        x,
        y,
        pose.reachDelta,
      );
    },
  );

  const singleSmokeLayer = useTransform(
    [time, smoothX, smoothY],
    (latest: number[]) => {
      const t = latest[0] ?? 0;
      const x = latest[1] ?? 50;
      const y = latest[2] ?? 50;
      const pose = computeSingleCanvasPose(preset, t);
      return buildSilkSmokeLayer(pose.angle, x, y);
    },
  );

  const hybridMistLayer = useTransform(
    [time, smoothX, smoothY],
    (latest: number[]) => {
      const t = latest[0] ?? 0;
      const x = latest[1] ?? 50;
      const y = latest[2] ?? 50;
      const driftAngle = (t / preset.cycleMs) * 360;
      return buildSilkSmokeLayer(driftAngle, x, y);
    },
  );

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
    rawX.set(50);
    rawY.set(50);
  };

  const isInteractiveTrigger = Boolean(onSelect) && !isFullscreen;

  return (
    <motion.div
      ref={containerRef}
      role={isInteractiveTrigger ? "button" : undefined}
      tabIndex={isInteractiveTrigger ? 0 : undefined}
      aria-label={
        isInteractiveTrigger
          ? `Open ${preset.id} ${preset.name} in fullscreen preview`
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
      style={
        isHydrated && preset.layoutMode === "single"
          ? { background: singleBaseBackground }
          : undefined
      }
      className={[
        "group relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#010101] select-none",
        isInteractiveTrigger
          ? "cursor-pointer focus-visible:outline-2 focus-visible:outline-red-500"
          : "",
      ].join(" ")}
    >
      {/* Animated gradient layer(s) deferred until hydration for Dark Reader safety */}
      {isHydrated && preset.layoutMode === "single" && (
        <motion.div
          aria-hidden="true"
          style={{ background: singleSmokeLayer }}
          className="pointer-events-none absolute inset-0"
        />
      )}

      {isHydrated && preset.layoutMode !== "single" && (
        <>
          <div className="pointer-events-none absolute inset-0 grid grid-cols-4 grid-rows-2 gap-px bg-white/[0.06]">
            {ORIENTATION_BLOCKS.map((tile, index) => (
              <AnimatedMosaicTile
                key={tile.id}
                preset={preset}
                tile={tile}
                tileIndex={index}
                time={time}
                smoothX={smoothX}
                smoothY={smoothY}
                showTileLabel={isFullscreen && !hideChrome}
              />
            ))}
          </div>

          {preset.layoutMode === "hybrid" && (
            <motion.div
              aria-hidden="true"
              style={{ background: hybridMistLayer }}
              className="pointer-events-none absolute inset-0 opacity-85"
            />
          )}
        </>
      )}

      {/* Single shared SVG noise overlay per card suppresses banding smoothly */}
      {isHydrated && <FilmGrainOverlay noiseId={noiseId} />}

      {!hideChrome && !isFullscreen && (
        <>
          <div className="pointer-events-none relative z-10 flex items-center justify-between gap-2 p-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full border border-white/15 bg-black/60 px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-white/95 backdrop-blur-sm">
                {preset.id}
              </span>
              <span className="rounded-full border border-red-500/25 bg-black/55 px-2 py-0.5 text-[10px] font-medium text-red-200/90 backdrop-blur-sm">
                {preset.layoutLabel}
              </span>
              <span className="rounded-full border border-white/10 bg-black/50 px-2 py-0.5 text-[10px] text-neutral-300/90 backdrop-blur-sm">
                {preset.motionLabel}
              </span>
            </div>
            <span className="rounded-full border border-white/10 bg-black/45 px-2.5 py-0.5 text-[10px] text-white/75 opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100">
              Fullscreen
            </span>
          </div>

          <div className="pointer-events-none relative z-10 p-3">
            <div className="rounded-xl border border-white/10 bg-black/55 p-2.5 backdrop-blur-md transition-colors duration-200 group-hover:border-red-500/35 group-hover:bg-black/70">
              <h2 className="text-xs font-semibold tracking-tight text-white sm:text-sm">
                {preset.name}
              </h2>
              <p className="mt-0.5 text-[10px] leading-relaxed text-neutral-300/80 sm:text-[11px]">
                {preset.description}
              </p>
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
}
