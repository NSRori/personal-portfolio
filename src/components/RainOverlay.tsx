"use client";

import { useEffect, useRef } from "react";

interface RainStreak {
  x: number;
  y: number;
  length: number;
  speed: number;
  alpha: number;
  width: number;
  crimson: boolean;
}

function createFullScreenRain(width: number, height: number): RainStreak[] {
  // Dense, atmospheric droplet count scaled smoothly to viewport area.
  const areaFactor = (width * height) / (1920 * 1080);
  const count = Math.max(85, Math.min(220, Math.round(165 * areaFactor)));
  const streaks: RainStreak[] = [];

  for (let i = 0; i < count; i += 1) {
    const isForeground = Math.random() > 0.68;
    streaks.push({
      x: Math.random() * (width + 180) - 90,
      y: Math.random() * height,
      length: isForeground ? 22 + Math.random() * 26 : 12 + Math.random() * 18,
      speed: isForeground ? 4.8 + Math.random() * 3.4 : 2.6 + Math.random() * 2.2,
      alpha: isForeground ? 0.22 + Math.random() * 0.24 : 0.1 + Math.random() * 0.16,
      width: isForeground ? 1.35 : 0.85,
      crimson: Math.random() > 0.52,
    });
  }

  return streaks;
}

export function RainOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    let width = window.innerWidth || 1280;
    let height = window.innerHeight || 720;
    let streaks = createFullScreenRain(width, height);
    let animationFrameId = 0;

    const syncSize = () => {
      width = Math.max(320, window.innerWidth);
      height = Math.max(320, window.innerHeight);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      streaks = createFullScreenRain(width, height);
    };

    const drawFrame = (advance: boolean) => {
      ctx.clearRect(0, 0, width, height);

      const angleSlope = -0.2;
      for (const drop of streaks) {
        if (advance) {
          drop.y += drop.speed;
          drop.x += drop.speed * angleSlope;

          if (drop.y - drop.length > height) {
            drop.y = -drop.length - Math.random() * 60;
            drop.x = Math.random() * (width + 200) - 40;
          }
        }

        const progress = Math.max(0, Math.min(1, drop.y / height));
        const edgeFade =
          progress < 0.06
            ? progress / 0.06
            : progress > 0.88
              ? Math.max(0, (1 - progress) / 0.12)
              : 1;

        const effectiveAlpha = drop.alpha * edgeFade;
        if (effectiveAlpha <= 0.01) continue;

        const endX = drop.x + drop.length * angleSlope;
        const endY = drop.y + drop.length;

        const gradient = ctx.createLinearGradient(drop.x, drop.y, endX, endY);
        if (drop.crimson) {
          gradient.addColorStop(0, "rgba(255, 15, 57, 0)");
          gradient.addColorStop(
            1,
            `rgba(255, 36, 78, ${effectiveAlpha.toFixed(3)})`,
          );
        } else {
          gradient.addColorStop(0, "rgba(255, 255, 255, 0)");
          gradient.addColorStop(
            1,
            `rgba(248, 226, 232, ${(effectiveAlpha * 0.72).toFixed(3)})`,
          );
        }

        ctx.strokeStyle = gradient;
        ctx.lineWidth = drop.width;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(endX, endY);
        ctx.stroke();
      }
    };

    syncSize();

    const handleResize = () => {
      syncSize();
      if (reducedMotionQuery.matches) {
        drawFrame(false);
      }
    };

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

    window.addEventListener("resize", handleResize);
    reducedMotionQuery.addEventListener("change", startOrStopLoop);
    startOrStopLoop();

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      reducedMotionQuery.removeEventListener("change", startOrStopLoop);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] h-dvh w-dvw"
    />
  );
}
