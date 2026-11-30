"use client";

import Image from "next/image";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";
import type {
  RainDensityLevel,
  RimGlowLevel,
} from "@/components/StageLabControls";

const emptySubscribe = () => () => {};
const LED_OVERLAY_PATH = "/avatar/avatar2-bust-leds-v2.png";
const MAX_DPR = 1.5;

function getCountsForDensity(density: RainDensityLevel): {
  readonly embers: number;
  readonly rain: number;
} {
  switch (density) {
    case "low":
      return { embers: 9, rain: 7 };
    case "medium":
      return { embers: 16, rain: 13 };
    case "high":
      return { embers: 20, rain: 15 }; // Strictly <= 35 total cap
  }
}

interface DissolveParticle {
  x: number;
  y: number;
  size: number; // 4..9px
  vy: number;
  vx: number;
  alpha: number;
  isRed: boolean;
}

interface CoatRainStreak {
  x: number;
  y: number;
  length: number;
  speed: number;
  alpha: number;
  width: number;
  crimson: boolean;
}

function createDissolveParticles(
  width: number,
  height: number,
  count: number,
): DissolveParticle[] {
  const particles: DissolveParticle[] = [];

  for (let i = 0; i < count; i += 1) {
    particles.push({
      x: width * (0.08 + Math.random() * 0.84),
      y: height * (0.34 + Math.random() * 0.64),
      size: 4 + Math.random() * 5,
      vy: 0.72 + Math.random() * 1.1,
      vx: (Math.random() - 0.5) * 0.22,
      alpha: 0.42 + Math.random() * 0.44,
      isRed: Math.random() > 0.36,
    });
  }

  return particles;
}

function createCoatForegroundRain(
  width: number,
  height: number,
  count: number,
): CoatRainStreak[] {
  const streaks: CoatRainStreak[] = [];

  for (let i = 0; i < count; i += 1) {
    streaks.push({
      x: width * (0.06 + Math.random() * 0.88),
      y: Math.random() * height,
      length: 16 + Math.random() * 22,
      speed: 3.4 + Math.random() * 2.6,
      alpha: 0.16 + Math.random() * 0.16,
      width: 0.9 + Math.random() * 0.5,
      crimson: Math.random() > 0.45,
    });
  }

  return streaks;
}

export interface AvatarDissolveProps {
  readonly avatarSrc: string;
  readonly avatarAlt: string;
  readonly isDimmed?: boolean;
  readonly rainDensity?: RainDensityLevel;
  readonly rimIntensity?: RimGlowLevel;
  readonly forceReducedMotion?: boolean;
  readonly className?: string;
}

export function AvatarDissolve({
  avatarSrc,
  avatarAlt,
  isDimmed = false,
  rainDensity = "medium",
  rimIntensity = "balanced",
  forceReducedMotion = false,
  className = "",
}: AvatarDissolveProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const shouldReduceMotion = prefersReducedMotion || forceReducedMotion;
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const foregroundZoneRef = useRef<HTMLDivElement>(null);
  const foregroundCanvasRef = useRef<HTMLCanvasElement>(null);
  const isDimmedRef = useRef(isDimmed);
  const forceReducedRef = useRef(forceReducedMotion);
  const densityRef = useRef(rainDensity);
  const syncPlaybackRef = useRef<(() => void) | null>(null);
  const reseedParticlesRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    isDimmedRef.current = isDimmed;
    forceReducedRef.current = forceReducedMotion;
    syncPlaybackRef.current?.();
  }, [isDimmed, forceReducedMotion]);

  useEffect(() => {
    densityRef.current = rainDensity;
    reseedParticlesRef.current?.();
  }, [rainDensity]);

  useEffect(() => {
    const zone = foregroundZoneRef.current;
    const canvas = foregroundCanvasRef.current;
    if (!zone || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    let width = zone.clientWidth || 460;
    let height = zone.clientHeight || 220;
    const initialCounts = getCountsForDensity(densityRef.current);
    let particles = createDissolveParticles(width, height, initialCounts.embers);
    let coatRain = createCoatForegroundRain(width, height, initialCounts.rain);
    let animationFrameId = 0;

    const reseedParticles = () => {
      const counts = getCountsForDensity(densityRef.current);
      particles = createDissolveParticles(width, height, counts.embers);
      coatRain = createCoatForegroundRain(width, height, counts.rain);
    };

    const syncSize = () => {
      const rect = zone.getBoundingClientRect();
      width = Math.max(220, Math.round(rect.width));
      height = Math.max(120, Math.round(rect.height));

      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      reseedParticles();
    };

    const drawFrame = (advance: boolean) => {
      ctx.clearRect(0, 0, width, height);

      // Layer 1: Scoped rain streaks along the coat dissolve edge (no per-frame gradient objects).
      const angleSlope = -0.2;
      ctx.lineCap = "round";
      for (const drop of coatRain) {
        if (advance) {
          drop.y += drop.speed;
          drop.x += drop.speed * angleSlope;
          if (drop.y - drop.length > height) {
            drop.y = -drop.length - Math.random() * 24;
            drop.x = width * (0.06 + Math.random() * 0.88);
          }
        }

        const progress = Math.max(0, Math.min(1, drop.y / height));
        const edgeFade =
          progress < 0.2
            ? progress / 0.2
            : progress > 0.74
              ? Math.max(0, (1 - progress) / 0.26)
              : 1;
        const effectiveAlpha = drop.alpha * edgeFade;
        if (effectiveAlpha <= 0.01) continue;

        const endX = drop.x + drop.length * angleSlope;
        const endY = drop.y + drop.length;

        ctx.strokeStyle = drop.crimson
          ? `rgba(255, 48, 86, ${effectiveAlpha.toFixed(3)})`
          : `rgba(248, 226, 232, ${(effectiveAlpha * 0.65).toFixed(3)})`;
        ctx.lineWidth = drop.width;
        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(endX, endY);
        ctx.stroke();
      }

      // Layer 2: Crimson & obsidian dissolve embers (simulated glow via double-circle fill, zero shadowBlur).
      for (const p of particles) {
        if (advance) {
          p.y += p.vy;
          p.x += p.vx;
          if (p.y > height + p.size) {
            p.y = height * (0.34 + Math.random() * 0.14);
            p.x = width * (0.08 + Math.random() * 0.84);
          }
        }

        const progress = Math.max(0, Math.min(1, p.y / height));
        if (progress < 0.3) continue;
        const normalized = (progress - 0.3) / 0.7;
        const verticalFade =
          normalized < 0.18
            ? normalized / 0.18
            : normalized > 0.72
              ? Math.max(0, (1 - normalized) / 0.28)
              : 1;
        const alpha = p.alpha * verticalFade;
        if (alpha <= 0.02) continue;

        const radius = p.size / 2;
        if (p.isRed) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius * 1.85, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 15, 57, ${(alpha * 0.24).toFixed(3)})`;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 22, 56, ${alpha.toFixed(3)})`;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(5, 1, 2, ${Math.min(0.95, alpha + 0.18).toFixed(3)})`;
          ctx.fill();
          ctx.lineWidth = 0.75;
          ctx.strokeStyle = `rgba(180, 12, 36, ${(alpha * 0.42).toFixed(3)})`;
          ctx.stroke();
        }
      }
    };

    const stopLoop = () => {
      if (animationFrameId !== 0) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
      }
    };

    const startOrStopLoop = () => {
      stopLoop();
      if (reducedMotionQuery.matches || forceReducedRef.current) {
        drawFrame(false);
        return;
      }
      if (document.hidden || isDimmedRef.current) {
        return;
      }

      const tick = () => {
        if (
          document.hidden ||
          isDimmedRef.current ||
          reducedMotionQuery.matches ||
          forceReducedRef.current
        ) {
          animationFrameId = 0;
          return;
        }
        drawFrame(true);
        animationFrameId = window.requestAnimationFrame(tick);
      };
      animationFrameId = window.requestAnimationFrame(tick);
    };

    syncPlaybackRef.current = startOrStopLoop;
    reseedParticlesRef.current = () => {
      reseedParticles();
      if (
        reducedMotionQuery.matches ||
        forceReducedRef.current ||
        document.hidden ||
        isDimmedRef.current
      ) {
        drawFrame(false);
      }
    };
    syncSize();
    drawFrame(false);

    const resizeObserver = new ResizeObserver(() => {
      syncSize();
      if (
        reducedMotionQuery.matches ||
        forceReducedRef.current ||
        document.hidden ||
        isDimmedRef.current
      ) {
        drawFrame(false);
      }
    });
    resizeObserver.observe(zone);

    startOrStopLoop();
    document.addEventListener("visibilitychange", startOrStopLoop);
    reducedMotionQuery.addEventListener("change", startOrStopLoop);

    return () => {
      syncPlaybackRef.current = null;
      reseedParticlesRef.current = null;
      stopLoop();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", startOrStopLoop);
      reducedMotionQuery.removeEventListener("change", startOrStopLoop);
    };
  }, []);

  const auraOpacityClass =
    rimIntensity === "subtle"
      ? "opacity-45"
      : rimIntensity === "vivid"
        ? "opacity-100"
        : "opacity-75";

  const animateState = shouldReduceMotion
    ? { opacity: isDimmed ? 0.22 : 1, scale: 1, x: 0 }
    : isDimmed
      ? { opacity: 0.22, scale: 0.92, x: 28 }
      : { opacity: 1, scale: 1, x: 0 };

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96, x: 0 }}
      animate={animateState}
      transition={
        shouldReduceMotion
          ? { duration: 0.01 }
          : { duration: 0.38, ease: [0.22, 1, 0.36, 1] }
      }
      className={`relative flex h-full w-full flex-col items-center justify-start overflow-visible pt-1 select-none ${
        isDimmed ? "pointer-events-none" : ""
      } ${className}`.trim()}
    >
      {/* Static smooth radial crimson aura behind silhouette (no CSS blur filter pass) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-4 top-0 bottom-10 bg-[radial-gradient(ellipse_62%_56%_at_50%_46%,rgba(255,8,28,0.26)_0%,rgba(143,11,25,0.12)_46%,transparent_76%)] transition-opacity duration-200 ${auraOpacityClass}`}
      />

      {/* Stationary CSS mask wrapper isolates bottom fade + GPU pointer parallax from float */}
      <div
        style={
          shouldReduceMotion || isDimmed
            ? undefined
            : {
                transform:
                  "translate3d(var(--parallax-x, 0px), var(--parallax-y, 0px), 0)",
                transition: "transform 120ms ease-out",
              }
        }
        className="avatar-dissolve-mask relative z-10 flex h-[310px] w-full items-start justify-center sm:h-[360px] lg:h-[90%] lg:min-h-0"
      >
        <div className="avatar-breathe relative aspect-[1189/1320] h-full max-w-full">
          {isHydrated && (
            <>
              {/* Native-resolution cropped Avatar2 bust */}
              <Image
                src={avatarSrc}
                alt={avatarAlt}
                fill
                priority
                sizes="(min-width: 1024px) 46vw, 400px"
                className="object-contain object-top"
              />

              {/* Ambient neon-crimson LED glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-45 mix-blend-screen"
              >
                <Image
                  src={LED_OVERLAY_PATH}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 46vw, 400px"
                  className="object-contain object-top saturate-150"
                />
              </div>

              {/* Smooth GPU-composited neon-crimson LED pulse wave */}
              <div
                aria-hidden="true"
                className="avatar-led-wave pointer-events-none absolute inset-0 mix-blend-screen"
              >
                <Image
                  src={LED_OVERLAY_PATH}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 46vw, 400px"
                  className="object-contain object-top brightness-125 saturate-200"
                />
              </div>

              {/* Breathing neon-crimson eye LED flare (424.3/1189, 265.4/1320) */}
              <div
                aria-hidden="true"
                style={{ left: "35.69%", top: "20.11%" }}
                className="avatar-eye-breathe pointer-events-none absolute h-[11%] w-[12%] mix-blend-screen"
              >
                <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(255,6,28,0.88)_0%,rgba(217,0,24,0.36)_46%,transparent_76%)]" />
                <div className="absolute top-1/2 left-1/2 h-[32%] w-[32%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#fff0f2_0%,#ff0820_55%,transparent_100%)]" />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Scoped right-side avatar dissolve rain/ember canvas */}
      <div
        ref={foregroundZoneRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[40%] bottom-0 z-20 lg:-mx-6 lg:w-[calc(100%+3rem)]"
      >
        <canvas ref={foregroundCanvasRef} className="h-full w-full" />
      </div>
    </motion.div>
  );
}
