"use client";

import Image from "next/image";
import { useEffect, useRef, useSyncExternalStore } from "react";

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

function createDissolveParticles(
  width: number,
  height: number,
): DissolveParticle[] {
  const count = Math.max(42, Math.min(84, Math.round(width / 9)));
  const particles: DissolveParticle[] = [];

  for (let i = 0; i < count; i += 1) {
    particles.push({
      x: width * (0.01 + Math.random() * 0.98),
      y: Math.random() * height,
      size: 4 + Math.random() * 6,
      vy: 0.7 + Math.random() * 1.15,
      vx: (Math.random() - 0.5) * 0.24,
      alpha: 0.45 + Math.random() * 0.48,
      isRed: Math.random() > 0.38,
    });
  }

  return particles;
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
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const particleZoneRef = useRef<HTMLDivElement>(null);
  const particleCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const zone = particleZoneRef.current;
    const canvas = particleCanvasRef.current;
    if (!zone || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    let width = zone.clientWidth || 460;
    let height = zone.clientHeight || 150;
    let particles = createDissolveParticles(width, height);
    let animationFrameId = 0;

    const syncSize = () => {
      const rect = zone.getBoundingClientRect();
      width = Math.max(200, Math.round(rect.width));
      height = Math.max(90, Math.round(rect.height));

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = createDissolveParticles(width, height);
    };

    const drawFrame = (advance: boolean) => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (advance) {
          p.y += p.vy;
          p.x += p.vx;
          if (p.y > height + p.size) {
            p.y = -p.size - Math.random() * 14;
            p.x = width * (0.01 + Math.random() * 0.98);
          }
        }

        const progress = Math.max(0, Math.min(1, p.y / height));
        const verticalFade =
          progress < 0.16
            ? progress / 0.16
            : progress > 0.72
              ? Math.max(0, (1 - progress) / 0.28)
              : 1;
        const alpha = p.alpha * verticalFade;
        if (alpha <= 0.02) continue;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);

        if (p.isRed) {
          ctx.fillStyle = `rgba(255, 16, 48, ${alpha.toFixed(3)})`;
          ctx.shadowColor = "rgba(255, 15, 57, 0.8)";
          ctx.shadowBlur = p.size * 1.3;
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
    <div
      className={`relative flex h-full w-full flex-col items-center justify-between overflow-visible pt-2 select-none ${className}`.trim()}
    >
      {/* Static crimson atmospheric aura behind the silhouette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-2 bottom-16 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,8,28,0.28)_0%,rgba(143,11,25,0.14)_48%,transparent_76%)] blur-3xl"
      />

      {/* Cropped Avatar Bust with baked alpha dissolve (no CSS mask-image so GPU composites sub-pixel smoothly) */}
      <div className="relative z-10 flex h-[320px] w-full items-start justify-center sm:h-[370px] lg:h-[84%] lg:min-h-0">
        <div className="avatar-breathe relative aspect-[1189/1320] h-full max-w-full">
          {isHydrated && (
            <>
              {/* Native-resolution cropped Avatar2 bust with baked downward alpha dissolve */}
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

      {/* Gradient Area: 1-3px red & black particles spanning full carousel/gradient width raining down onto the carousel */}
      <div
        ref={particleZoneRef}
        aria-hidden="true"
        className="pointer-events-none relative z-20 -mt-24 h-36 w-full shrink-0 sm:-mt-28 sm:h-40 lg:-mx-6 lg:-mt-28 lg:h-44 lg:w-[calc(100%+3rem)]"
      >
        <canvas ref={particleCanvasRef} className="h-full w-full" />
      </div>
    </div>
  );
}
