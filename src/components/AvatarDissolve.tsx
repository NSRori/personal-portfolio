"use client";

import Image from "next/image";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";

const emptySubscribe = () => () => {};
const LED_OVERLAY_PATH = "/avatar/avatar2-bust-leds-v2.png";

interface DissolveParticle {
  x: number;
  y: number;
  size: number; // 4..10px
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
): DissolveParticle[] {
  const count = Math.max(38, Math.min(76, Math.round(width / 10)));
  const particles: DissolveParticle[] = [];

  for (let i = 0; i < count; i += 1) {
    particles.push({
      x: width * (0.06 + Math.random() * 0.88),
      y: height * (0.34 + Math.random() * 0.66),
      size: 4 + Math.random() * 6,
      vy: 0.72 + Math.random() * 1.15,
      vx: (Math.random() - 0.5) * 0.24,
      alpha: 0.42 + Math.random() * 0.46,
      isRed: Math.random() > 0.38,
    });
  }

  return particles;
}

function createCoatForegroundRain(
  width: number,
  height: number,
): CoatRainStreak[] {
  const count = Math.max(22, Math.min(44, Math.round(width / 16)));
  const streaks: CoatRainStreak[] = [];

  for (let i = 0; i < count; i += 1) {
    streaks.push({
      x: width * (0.04 + Math.random() * 0.92),
      y: Math.random() * height,
      length: 16 + Math.random() * 24,
      speed: 3.4 + Math.random() * 2.8,
      alpha: 0.14 + Math.random() * 0.16,
      width: 0.85 + Math.random() * 0.55,
      crimson: Math.random() > 0.48,
    });
  }

  return streaks;
}

export interface AvatarDissolveProps {
  readonly avatarPath: string;
  readonly avatarAlt: string;
  readonly className?: string;
}

export function AvatarDissolve({
  avatarPath,
  avatarAlt,
  className = "",
}: AvatarDissolveProps) {
  const shouldReduceMotion = useReducedMotion();
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const foregroundZoneRef = useRef<HTMLDivElement>(null);
  const foregroundCanvasRef = useRef<HTMLCanvasElement>(null);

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
    let particles = createDissolveParticles(width, height);
    let coatRain = createCoatForegroundRain(width, height);
    let animationFrameId = 0;

    const syncSize = () => {
      const rect = zone.getBoundingClientRect();
      width = Math.max(220, Math.round(rect.width));
      height = Math.max(120, Math.round(rect.height));

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = createDissolveParticles(width, height);
      coatRain = createCoatForegroundRain(width, height);
    };

    const drawFrame = (advance: boolean) => {
      ctx.clearRect(0, 0, width, height);

      // Layer 1: Faint foreground rain streaks passing over the lower edge of the coat.
      const angleSlope = -0.2;
      ctx.lineCap = "round";
      for (const drop of coatRain) {
        if (advance) {
          drop.y += drop.speed;
          drop.x += drop.speed * angleSlope;
          if (drop.y - drop.length > height) {
            drop.y = -drop.length - Math.random() * 24;
            drop.x = width * (0.04 + Math.random() * 0.94);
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
        const streakGrad = ctx.createLinearGradient(
          drop.x,
          drop.y,
          endX,
          endY,
        );
        if (drop.crimson) {
          streakGrad.addColorStop(0, "rgba(255, 15, 57, 0)");
          streakGrad.addColorStop(
            1,
            `rgba(255, 48, 86, ${effectiveAlpha.toFixed(3)})`,
          );
        } else {
          streakGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
          streakGrad.addColorStop(
            1,
            `rgba(248, 226, 232, ${(effectiveAlpha * 0.68).toFixed(3)})`,
          );
        }

        ctx.strokeStyle = streakGrad;
        ctx.lineWidth = drop.width;
        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(endX, endY);
        ctx.stroke();
      }

      // Layer 2: Crimson & obsidian dissolve particles drifting off the coat base.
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

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);

        if (p.isRed) {
          ctx.fillStyle = `rgba(255, 16, 48, ${alpha.toFixed(3)})`;
          ctx.shadowColor = "rgba(255, 15, 57, 0.8)";
          ctx.shadowBlur = p.size * 1.25;
          ctx.fill();
        } else {
          ctx.shadowBlur = 0;
          ctx.fillStyle = `rgba(5, 1, 2, ${Math.min(0.95, alpha + 0.18).toFixed(3)})`;
          ctx.fill();
          ctx.lineWidth = 0.75;
          ctx.strokeStyle = `rgba(180, 12, 36, ${(alpha * 0.42).toFixed(3)})`;
          ctx.stroke();
        }
      }
      ctx.shadowBlur = 0;
    };

    syncSize();

    const resizeObserver = new ResizeObserver(() => {
      syncSize();
      if (reducedMotionQuery.matches) {
        drawFrame(false);
      }
    });
    resizeObserver.observe(zone);

    const startOrStopLoop = () => {
      window.cancelAnimationFrame(animationFrameId);
      if (reducedMotionQuery.matches) {
        drawFrame(false);
        return;
      }

      const tick = () => {
        drawFrame(true);
        animationFrameId = window.requestAnimationFrame(tick);
      };
      animationFrameId = window.requestAnimationFrame(tick);
    };

    startOrStopLoop();
    reducedMotionQuery.addEventListener("change", startOrStopLoop);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      reducedMotionQuery.removeEventListener("change", startOrStopLoop);
    };
  }, []);

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : { duration: 0.46, delay: 0.08, ease: [0.22, 1, 0.36, 1] }
      }
      className={`relative flex h-full w-full flex-col items-center justify-start overflow-visible pt-1 select-none ${className}`.trim()}
    >
      {/* Static crimson atmospheric aura behind the silhouette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-2 bottom-14 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,8,28,0.28)_0%,rgba(143,11,25,0.14)_48%,transparent_76%)] blur-3xl"
      />

      {/* Stationary CSS mask wrapper isolates bottom fade from GPU subpixel float */}
      <div className="avatar-dissolve-mask relative z-10 flex h-[310px] w-full items-start justify-center sm:h-[360px] lg:h-[90%] lg:min-h-0">
        <div className="avatar-breathe relative aspect-[1189/1320] h-full max-w-full">
          {isHydrated && (
            <>
              {/* Native-resolution cropped Avatar2 bust */}
              <Image
                src={avatarPath}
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
                <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(255,6,28,0.94)_0%,rgba(217,0,24,0.44)_44%,transparent_74%)] blur-[3px]" />
                <div className="absolute top-1/2 left-1/2 h-[32%] w-[32%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#fff0f2_0%,#ff0820_55%,transparent_100%)]" />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Foreground rain streaks passing over the lower coat edge + dissolve embers */}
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
