"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import { AvatarDissolve } from "@/components/AvatarDissolve";
import { ContactBadges } from "@/components/ContactBadges";
import { ProjectCarousel } from "@/components/ProjectCarousel";
import { ScrambleText } from "@/components/ScrambleText";
import type { PortfolioData } from "@/data/portfolio";

export interface PortfolioShellProps {
  readonly data: PortfolioData;
}

const DEFAULT_POINTER_STYLE = {
  "--mouse-x": "68%",
  "--mouse-y": "36%",
} as CSSProperties;

export function PortfolioShell({ data }: PortfolioShellProps) {
  const { profile, projects, contacts } = data;
  const shouldReduceMotion = Boolean(useReducedMotion());
  const shellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell || shouldReduceMotion) return;

    let rafId = 0;
    let latestX = 68;
    let latestY = 36;

    const flushPointerVars = () => {
      rafId = 0;
      shell.style.setProperty("--mouse-x", `${latestX.toFixed(2)}%`);
      shell.style.setProperty("--mouse-y", `${latestY.toFixed(2)}%`);
    };

    const handlePointerMove = (event: globalThis.PointerEvent) => {
      if (event.pointerType === "touch") return;
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      latestX = Math.max(0, Math.min(100, (event.clientX / vw) * 100));
      latestY = Math.max(0, Math.min(100, (event.clientY / vh) * 100));

      if (rafId === 0) {
        rafId = window.requestAnimationFrame(flushPointerVars);
      }
    };

    const handlePointerLeave = () => {
      latestX = 68;
      latestY = 36;
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(flushPointerVars);
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.documentElement.addEventListener(
      "pointerleave",
      handlePointerLeave,
    );

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener(
        "pointerleave",
        handlePointerLeave,
      );
    };
  }, [shouldReduceMotion]);

  return (
    <div
      id="top"
      ref={shellRef}
      style={DEFAULT_POINTER_STYLE}
      className="relative z-10 flex min-h-dvh w-full flex-col px-5 pt-4 pb-6 sm:px-8 lg:h-dvh lg:overflow-hidden lg:px-10 lg:pt-5 lg:pb-5 xl:px-14"
    >
      {/* Interactive pointer-tracking crimson ambient rim glow behind avatar & center canvas */}
      <div
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(640px circle at var(--mouse-x, 68%) var(--mouse-y, 36%), rgba(255, 15, 57, 0.17), rgba(166, 22, 53, 0.08) 42%, transparent 72%)",
        }}
        className="pointer-events-none fixed inset-0 z-0 hidden lg:block"
      />

      {/* Structural desktop frame with subtle 1px translucent editorial hairlines */}
      <div className="relative z-10 flex flex-1 flex-col lg:min-h-0 lg:border lg:border-white/10">
        {/* Top Brand Header + 1px Structural Divider */}
        <motion.header
          initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: 0.34, ease: [0.22, 1, 0.36, 1] }
          }
          className="relative z-10 shrink-0 lg:border-b lg:border-white/10"
        >
          <div className="flex items-center justify-between pb-3 lg:px-10 lg:py-3.5 xl:px-16">
            <span
              tabIndex={0}
              className="inline-block cursor-default font-brand text-3xl tracking-[0.14em] text-white drop-shadow-[0_0_16px_rgba(255,15,57,0.5)] transition hover:drop-shadow-[0_0_22px_rgba(255,15,57,0.75)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] sm:text-4xl lg:text-[2.5rem]"
            >
              <ScrambleText
                text={profile.brand}
                scrambleOnHover
                durationMs={250}
              />
            </span>
            <span className="font-body text-[13px] tracking-[0.22em] text-white/60 uppercase">
              Portfolio // v2
            </span>
          </div>
          <div className="h-px w-full bg-gradient-to-r from-[#ff0f39]/75 via-white/20 to-white/10 lg:hidden" />
        </motion.header>

        {/* Main Content: Desktop 2-column 100dvh vs Mobile 2-screen vertical scroll */}
        <main className="relative z-10 flex flex-1 flex-col lg:min-h-0 lg:grid lg:grid-cols-12">
          {/* Dead-center atmospheric watermark & corner system telemetry (desktop negative space) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 hidden select-none lg:block"
          >
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.04]">
              <span className="font-brand text-[clamp(4.5rem,7.5vw,8rem)] tracking-[0.22em] text-white whitespace-nowrap">
                NSR // 01
              </span>
            </div>

            <span className="absolute top-3 left-4 font-mono text-[10px] tracking-[0.26em] text-white uppercase opacity-[0.045]">
              GRID // 12-COL · AXIS 01
            </span>
            <span className="absolute top-3 right-4 font-mono text-[10px] tracking-[0.26em] text-white uppercase opacity-[0.045]">
              12.9716° N · 77.5946° E
            </span>
            <span className="absolute bottom-3 left-[41.6667%] ml-4 font-mono text-[10px] tracking-[0.26em] text-white uppercase opacity-[0.045]">
              SYS // ACTIVE · V2.0
            </span>
          </div>
          {/* Mobile Screen 1 Avatar (hidden on desktop where avatar lives in right column) */}
          <section
            aria-label="Portrait"
            className="flex items-center justify-center pt-4 pb-2 lg:hidden"
          >
            <AvatarDissolve
              avatarPath={profile.avatarPath}
              avatarAlt={profile.avatarAlt}
            />
          </section>

          {/* Left Column (Desktop) / Bio (Mobile Screen 1) + Contact Badges (Desktop bottom) */}
          <section
            aria-label="About and contact"
            className="flex flex-col justify-between pb-8 lg:col-span-5 lg:min-h-0 lg:border-r lg:border-white/10 lg:p-0"
          >
            <div className="space-y-4 lg:mt-10 lg:px-10 lg:space-y-5 xl:mt-14 xl:px-16">
              <motion.h1
                initial={
                  shouldReduceMotion
                    ? false
                    : { clipPath: "inset(0 100% 0 0)", opacity: 0.4 }
                }
                animate={{ clipPath: "inset(0 0% 0 0)", opacity: 1 }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.42, delay: 0.06, ease: [0.22, 1, 0.36, 1] }
                }
                className="font-heading text-4xl font-bold tracking-[0.11em] text-white uppercase sm:text-5xl lg:text-[3.4rem] lg:leading-[1.04] xl:text-[4rem]"
              >
                {profile.heading}
              </motion.h1>

              <motion.p
                initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.36, delay: 0.16, ease: [0.22, 1, 0.36, 1] }
                }
                className="max-w-prose font-body text-base leading-relaxed tracking-[0.02em] text-neutral-200/95 sm:text-[17px] lg:text-[18px] lg:leading-relaxed"
              >
                {profile.bio}
              </motion.p>
            </div>

            {/* Desktop Contact Badges */}
            <div className="hidden lg:block lg:border-t lg:border-white/10 lg:px-10 lg:py-5 xl:px-16">
              <ContactBadges contacts={contacts} variant="desktop" />
            </div>
          </section>

          {/* Right Column (Desktop: Avatar + Gradient Dissolve Zone + Horizontal Carousel) / Mobile Screen 2 */}
          <section
            aria-label="Featured projects"
            className="flex flex-col justify-between gap-6 pb-6 lg:col-span-7 lg:min-h-0 lg:items-end lg:gap-0 lg:px-8 lg:py-3 xl:px-14"
          >
            <div className="flex w-full flex-col justify-between gap-6 lg:ml-auto lg:h-full lg:min-h-0 lg:max-w-[620px] lg:gap-0 xl:max-w-[660px]">
              {/* Desktop Avatar Dissolve + Foreground Rain above Carousel */}
              <div className="hidden lg:flex lg:min-h-0 lg:w-full lg:flex-1 lg:items-start lg:justify-center">
                <AvatarDissolve
                  avatarPath={profile.avatarPath}
                  avatarAlt={profile.avatarAlt}
                />
              </div>

              {/* Interactive Coverflow Project Carousel */}
              <div className="w-full shrink-0 lg:pt-1">
                <ProjectCarousel projects={projects} />
              </div>

              {/* Mobile Staggered Contact Badges (Screen 2 lower) */}
              <div className="pt-2 lg:hidden">
                <ContactBadges contacts={contacts} variant="mobile" />
              </div>
            </div>
          </section>
        </main>

        {/* Bottom 1px Structural Divider */}
        <footer className="relative z-10 shrink-0 pt-2 lg:border-t lg:border-white/10 lg:pt-0">
          <div className="h-px w-full bg-gradient-to-r from-white/15 via-[#ff0f39]/55 to-white/15 lg:hidden" />
        </footer>
      </div>
    </div>
  );
}
