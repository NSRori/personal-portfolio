"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useSyncExternalStore,
} from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { AvatarDissolve } from "@/components/AvatarDissolve";
import { ContactBadges } from "@/components/ContactBadges";
import { MottoReel } from "@/components/MottoReel";
import { CaseStudyStage, ProjectStage } from "@/components/ProjectStage";
import { ScrambleText } from "@/components/ScrambleText";
import {
  EMPTY_PROJECT_FALLBACK,
  buildProjectIndexMap,
  clampProjectIndex,
  type PortfolioData,
  type ProjectItem,
} from "@/data/portfolio";

export interface StageOrchestratorProps {
  readonly data: PortfolioData;
}

const emptySubscribe = () => () => {};

interface StageState {
  readonly activeIndex: number;
  readonly expandedProjectId: string | null;
}

type StageAction =
  | { readonly type: "SELECT"; readonly index: number }
  | {
      readonly type: "STEP";
      readonly delta: number;
      readonly projects: readonly ProjectItem[];
    }
  | { readonly type: "INSPECT"; readonly index: number; readonly id: string }
  | { readonly type: "CLOSE" };

function stageReducer(state: StageState, action: StageAction): StageState {
  switch (action.type) {
    case "SELECT":
      return {
        ...state,
        activeIndex: action.index,
      };
    case "STEP": {
      const total = action.projects.length;
      if (total <= 1) return state;
      const nextIndex =
        (clampProjectIndex(state.activeIndex, total) + action.delta + total) %
        total;
      const nextProject = action.projects[nextIndex];
      return {
        activeIndex: nextIndex,
        expandedProjectId:
          state.expandedProjectId !== null && nextProject
            ? nextProject.id
            : state.expandedProjectId,
      };
    }
    case "INSPECT":
      return {
        activeIndex: action.index,
        expandedProjectId: action.id,
      };
    case "CLOSE":
      return state.expandedProjectId === null
        ? state
        : { ...state, expandedProjectId: null };
  }
}

export function StageOrchestrator({ data }: StageOrchestratorProps) {
  const { profile, projects, contacts } = data;
  const shouldReduceMotion = Boolean(useReducedMotion());
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const shellRef = useRef<HTMLDivElement>(null);

  const hasProjects = projects.length > 0;
  const displayProjects = useMemo(
    () => (hasProjects ? projects : [EMPTY_PROJECT_FALLBACK]),
    [hasProjects, projects],
  );
  const projectIndexById = useMemo(
    () => buildProjectIndexMap(displayProjects),
    [displayProjects],
  );

  const total = displayProjects.length;
  const [stageState, dispatch] = useReducer(stageReducer, {
    activeIndex: 0,
    expandedProjectId: null,
  });

  const activeIndex = clampProjectIndex(stageState.activeIndex, total);

  const expandedProject: ProjectItem | null = useMemo(() => {
    if (!stageState.expandedProjectId) return null;
    const idx = projectIndexById.get(stageState.expandedProjectId);
    if (idx === undefined) return null;
    return displayProjects[idx] ?? null;
  }, [displayProjects, projectIndexById, stageState.expandedProjectId]);

  const handleSelectProject = useCallback(
    (id: string) => {
      const targetIndex = projectIndexById.get(id);
      if (targetIndex === undefined) return;
      dispatch({
        type: "SELECT",
        index: clampProjectIndex(targetIndex, total),
      });
    },
    [projectIndexById, total],
  );

  const handleStepProject = useCallback(
    (delta: number) => {
      dispatch({ type: "STEP", delta, projects: displayProjects });
    },
    [displayProjects],
  );

  const handleInspectProject = useCallback(
    (id: string) => {
      const targetIndex = projectIndexById.get(id);
      if (targetIndex === undefined) return;
      dispatch({
        type: "INSPECT",
        index: clampProjectIndex(targetIndex, total),
        id,
      });
    },
    [projectIndexById, total],
  );

  const handleCloseCaseStudy = useCallback(() => {
    dispatch({ type: "CLOSE" });
  }, []);

  // Global keyboard controls: Left/Right arrows move project cards in overview & case study; Escape closes case study.
  useEffect(() => {
    const handleWindowKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return;
      }

      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "Escape") {
        if (expandedProject) {
          event.preventDefault();
          dispatch({ type: "CLOSE" });
        }
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        dispatch({ type: "STEP", delta: 1, projects: displayProjects });
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        dispatch({ type: "STEP", delta: -1, projects: displayProjects });
      }
    };

    window.addEventListener("keydown", handleWindowKeyDown);
    return () => window.removeEventListener("keydown", handleWindowKeyDown);
  }, [displayProjects, expandedProject]);

  // Throttled GPU-composited spotlight + portrait parallax (zero React state, zero gradient recalculation).
  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    if (shouldReduceMotion || expandedProject !== null) {
      shell.style.setProperty("--parallax-x", "0px");
      shell.style.setProperty("--parallax-y", "0px");
      if (shouldReduceMotion) {
        shell.style.setProperty("--glow-x", "calc(68vw - 320px)");
        shell.style.setProperty("--glow-y", "calc(36vh - 320px)");
      }
      return;
    }

    let vw = window.innerWidth || 1280;
    let vh = window.innerHeight || 720;
    let rafId = 0;
    let latestGlowX = vw * 0.68 - 320;
    let latestGlowY = vh * 0.36 - 320;
    let latestParallaxX = 0;
    let latestParallaxY = 0;

    const handleResize = () => {
      vw = window.innerWidth || 1280;
      vh = window.innerHeight || 720;
    };

    const flushPointerVars = () => {
      rafId = 0;
      shell.style.setProperty("--glow-x", `${latestGlowX.toFixed(1)}px`);
      shell.style.setProperty("--glow-y", `${latestGlowY.toFixed(1)}px`);
      shell.style.setProperty("--parallax-x", `${latestParallaxX.toFixed(2)}px`);
      shell.style.setProperty("--parallax-y", `${latestParallaxY.toFixed(2)}px`);
    };

    const handlePointerMove = (event: globalThis.PointerEvent) => {
      if (event.pointerType === "touch") return;
      const normX = Math.max(0, Math.min(1, event.clientX / vw));
      const normY = Math.max(0, Math.min(1, event.clientY / vh));

      latestGlowX = event.clientX - 320;
      latestGlowY = event.clientY - 320;
      latestParallaxX = (normX - 0.5) * -16;
      latestParallaxY = (normY - 0.5) * -10;

      if (rafId === 0) {
        rafId = window.requestAnimationFrame(flushPointerVars);
      }
    };

    const handlePointerLeave = () => {
      latestGlowX = vw * 0.68 - 320;
      latestGlowY = vh * 0.36 - 320;
      latestParallaxX = 0;
      latestParallaxY = 0;
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(flushPointerVars);
      }
    };

    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.documentElement.addEventListener(
      "pointerleave",
      handlePointerLeave,
    );

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener(
        "pointerleave",
        handlePointerLeave,
      );
    };
  }, [shouldReduceMotion, expandedProject]);

  const headerMetaText = expandedProject
    ? `Case Study // ${expandedProject.indexLabel}`
    : `Stage // v3 · ${String(activeIndex + 1).padStart(2, "0")}/${String(total).padStart(2, "0")}`;

  return (
    <div
      id="top"
      ref={shellRef}
      className="relative z-10 flex min-h-dvh w-full flex-col px-5 pt-4 pb-6 sm:px-8 lg:h-dvh lg:overflow-hidden lg:px-10 lg:pt-5 lg:pb-5 xl:px-14"
    >
      {/* Fixed-size GPU-composited radial glow layer (post-hydration to avoid Dark Reader style mismatches) */}
      {isHydrated && (
        <div
          aria-hidden="true"
          style={{
            transform:
              "translate3d(var(--glow-x, calc(68vw - 320px)), var(--glow-y, calc(36vh - 320px)), 0)",
          }}
          className="pointer-events-none fixed top-0 left-0 z-0 hidden h-[640px] w-[640px] rounded-full bg-[radial-gradient(circle,rgba(255,15,57,0.16)_0%,rgba(166,22,53,0.08)_42%,transparent_72%)] will-change-transform lg:block"
        />
      )}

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
          <div className="flex items-center justify-between pb-3 lg:px-10 lg:py-3.5 xl:px-14">
            <span
              tabIndex={0}
              className="inline-block cursor-default font-brand text-3xl tracking-[0.14em] text-white drop-shadow-[0_0_16px_rgba(255,15,57,0.5)] transition hover:drop-shadow-[0_0_22px_rgba(255,15,57,0.75)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] sm:text-4xl lg:text-[2.4rem]"
            >
              <ScrambleText
                text={profile.brand}
                scrambleOnHover
                durationMs={250}
              />
            </span>
            <span className="font-mono text-[11px] tracking-[0.22em] text-white/65 uppercase sm:text-xs">
              {headerMetaText}
            </span>
          </div>
          <div className="h-px w-full bg-gradient-to-r from-[#ff0f39]/75 via-white/20 to-white/10 lg:hidden" />
        </motion.header>

        {/* Main Content: Balanced 3-zone Desktop 100dvh vs Mobile vertical scroll */}
        <LayoutGroup>
          <main className="relative z-10 flex flex-1 flex-col lg:min-h-0 lg:grid lg:grid-cols-12">
            {/* Center atmospheric watermark & system telemetry (desktop negative space) */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 z-0 hidden select-none transition-opacity duration-300 lg:block ${
                expandedProject ? "opacity-35" : "opacity-100"
              }`}
            >
              <div className="absolute inset-0 flex items-center justify-start pl-[46%] opacity-[0.024] xl:pl-[49%]">
                <span className="font-brand text-[clamp(4rem,6.8vw,7.25rem)] tracking-[0.22em] text-white whitespace-nowrap">
                  NSR // 01
                </span>
              </div>

              <span className="absolute top-3 left-4 font-mono text-[10px] tracking-[0.26em] text-white uppercase opacity-[0.05]">
                GRID // 12-COL · STAGE 03
              </span>
              <span className="absolute top-3 right-4 font-mono text-[10px] tracking-[0.26em] text-white uppercase opacity-[0.05]">
                12.9716° N · 77.5946° E
              </span>
              <span className="absolute bottom-3 left-[41.6667%] ml-4 font-mono text-[10px] tracking-[0.26em] text-white uppercase opacity-[0.05]">
                SYS // ACTIVE · V3.0
              </span>
            </div>

            {/* Mobile Screen 1 Avatar (hidden on desktop where avatar lives in right column) */}
            <section
              aria-label="Portrait"
              className="flex items-center justify-center pt-4 pb-2 lg:hidden"
            >
              <AvatarDissolve
                avatarSrc={profile.avatarSrc}
                avatarAlt={profile.avatarAlt}
              />
            </section>

            {/* Left Column (Desktop: Identity + Center-Left Stage Index Anchor + Contact Badges) */}
            <section
              aria-label="About and stage index"
              className="flex flex-col justify-between pb-6 lg:col-span-5 lg:min-h-0 lg:border-r lg:border-white/10 lg:p-0"
            >
              {/* Zone 1: Identity & Bio */}
              <div className="space-y-3 lg:px-10 lg:pt-6 xl:px-14 xl:pt-10">
                {profile.tagline && (
                  <p className="font-mono text-[11px] tracking-[0.2em] text-[#ff4d6d]/90 uppercase">
                    {profile.tagline}
                  </p>
                )}

                <motion.h1
                  initial={
                    shouldReduceMotion ? false : { opacity: 0, x: -12 }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { duration: 0.38, delay: 0.06, ease: [0.22, 1, 0.36, 1] }
                  }
                  className="font-heading text-4xl font-bold tracking-[0.11em] text-white uppercase sm:text-5xl lg:text-[3rem] lg:leading-[1.04] xl:text-[3.75rem]"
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
                  className="max-w-prose font-body text-[15px] leading-relaxed tracking-[0.02em] text-neutral-200/95 sm:text-base lg:text-[15.5px] xl:text-[17px]"
                >
                  {profile.bio}
                </motion.p>

                {/* Slot-Machine Motto Reel: above the fold on mobile, center-left editorial anchor on desktop */}
                <div className="pt-2 lg:pt-4">
                  <div className="inline-flex items-center border-l-2 border-[#ff0f39]/75 pl-3.5">
                    <MottoReel isPaused={expandedProject !== null} />
                  </div>
                </div>
              </div>

              {/* Zone 2 (Desktop Center-Left Anchor): Interactive Stage Index */}
              {hasProjects && (
                <nav
                  aria-label="Project stage index"
                  className="hidden lg:flex lg:flex-col lg:gap-2 lg:px-10 lg:py-3 xl:px-14"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                    <span className="font-mono text-[10px] tracking-[0.24em] text-white/45 uppercase">
                      Stage Index // Inspect
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.2em] text-white/35 uppercase">
                      {String(activeIndex + 1).padStart(2, "0")} /{" "}
                      {String(total).padStart(2, "0")}
                    </span>
                  </div>

                  <ul className="space-y-1">
                    {displayProjects.map((project, index) => {
                      const isCurrent = index === activeIndex;
                      const isExpanded = expandedProject?.id === project.id;
                      return (
                        <li key={project.id}>
                          <button
                            type="button"
                            onClick={() => handleInspectProject(project.id)}
                            className={`group/idx flex w-full cursor-pointer items-center justify-between rounded-lg border px-3 py-1.5 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] ${
                              isExpanded || isCurrent
                                ? "border-[#ff0f39]/40 bg-[#ff0f39]/10 text-white"
                                : "border-transparent bg-transparent text-neutral-300/75 hover:border-white/12 hover:bg-white/[0.03] hover:text-white"
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <span
                                className={`font-mono text-[11px] tracking-[0.14em] ${
                                  isExpanded || isCurrent
                                    ? "text-[#ff4d6d]"
                                    : "text-white/40 group-hover/idx:text-white/75"
                                }`}
                              >
                                {project.indexLabel}
                              </span>
                              <span className="truncate font-body text-[13px] tracking-[0.03em]">
                                {project.title}
                              </span>
                            </span>

                            <span className="ml-2 shrink-0 font-mono text-[10px] tracking-[0.14em] text-white/45 uppercase transition group-hover/idx:text-[#ff4d6d]">
                              {isExpanded ? "Open" : "Inspect →"}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              )}

              {/* Zone 3: Desktop Contact Badges */}
              <div className="hidden lg:block lg:border-t lg:border-white/10 lg:px-10 lg:py-4 xl:px-14 xl:py-5">
                <ContactBadges contacts={contacts} variant="desktop" />
              </div>
            </section>

            {/* Right Column (Desktop: Avatar + Dissolve Zone + Horizontal Coverflow) / Mobile Screen 2 */}
            <section
              aria-label="Featured projects"
              className="flex flex-col justify-between gap-6 pb-6 lg:col-span-7 lg:min-h-0 lg:items-end lg:gap-0 lg:px-8 lg:py-3 xl:px-14"
            >
              <div className="flex w-full flex-col justify-between gap-6 lg:ml-auto lg:h-full lg:min-h-0 lg:max-w-[620px] lg:gap-0 xl:max-w-[660px]">
                {/* Desktop Avatar Dissolve + Foreground Rain (dims & shifts subtly when case study opens) */}
                <div className="hidden lg:flex lg:min-h-0 lg:w-full lg:flex-1 lg:items-start lg:justify-center">
                  <AvatarDissolve
                    avatarSrc={profile.avatarSrc}
                    avatarAlt={profile.avatarAlt}
                    isDimmed={expandedProject !== null}
                  />
                </div>

                {/* Interactive Coverflow Project Selector */}
                <div className="w-full shrink-0 lg:pt-1">
                  <ProjectStage
                    projects={projects}
                    activeIndex={activeIndex}
                    isCaseStudyOpen={expandedProject !== null}
                    onSelectProject={handleSelectProject}
                    onStepProject={handleStepProject}
                    onInspectProject={handleInspectProject}
                  />
                </div>

                {/* Mobile Staggered Contact Badges */}
                <div className="pt-2 lg:hidden">
                  <ContactBadges contacts={contacts} variant="mobile" />
                </div>
              </div>
            </section>

            {/* Option A Stage-Morph Expanded Case-Study View */}
            <CaseStudyStage
              project={expandedProject}
              totalProjects={total}
              activeIndex={activeIndex}
              onStepProject={handleStepProject}
              onClose={handleCloseCaseStudy}
            />
          </main>
        </LayoutGroup>

        {/* Bottom 1px Structural Divider */}
        <footer className="relative z-10 shrink-0 pt-2 lg:border-t lg:border-white/10 lg:pt-0">
          <div className="h-px w-full bg-gradient-to-r from-white/15 via-[#ff0f39]/55 to-white/15 lg:hidden" />
        </footer>
      </div>
    </div>
  );
}
