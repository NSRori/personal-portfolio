"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type PanInfo,
} from "motion/react";
import { ScrambleText } from "@/components/ScrambleText";
import {
  CASE_STUDY_FALLBACKS,
  EMPTY_PROJECT_FALLBACK,
  clampProjectIndex,
  sanitizeSafeUrl,
  type FciServiceType,
  type ProjectItem,
  type ProjectStatus,
} from "@/data/portfolio";

const DESKTOP_QUERY = "(min-width: 1024px)";

function getProjectMorphLayoutId(projectId: string): string {
  return `project-stage-panel-${projectId}`;
}

function subscribeDesktop(callback: () => void): () => void {
  const media = window.matchMedia(DESKTOP_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getDesktopSnapshot(): boolean {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

function getDesktopServerSnapshot(): boolean {
  return true;
}

function getStatusClasses(status: ProjectStatus): string {
  switch (status) {
    case "Live":
      return "border-emerald-400/35 bg-emerald-500/15 text-emerald-200";
    case "In Progress":
      return "border-[#ff0f39]/45 bg-[#ff0f39]/15 text-rose-200";
    case "Archived":
      return "border-white/20 bg-white/10 text-neutral-300";
  }
}

function getCircularOffset(
  index: number,
  activeIndex: number,
  total: number,
): number {
  if (total <= 1) return 0;
  let delta = index - activeIndex;
  const half = total / 2;
  if (delta > half) delta -= total;
  if (delta < -half) delta += total;
  return delta;
}

interface ProjectCardProps {
  readonly project: ProjectItem;
  readonly activeIndex: number;
  readonly offset: number;
  readonly isDesktop: boolean;
  readonly total: number;
  readonly isCaseStudyOpen: boolean;
  readonly shouldReduceMotion: boolean;
  readonly onSelect: (id: string) => void;
  readonly onInspect: (id: string) => void;
  readonly onOpenInquiry: (service: FciServiceType) => void;
  readonly onDragEnd: (
    event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => void;
}

function ProjectCard({
  project,
  activeIndex,
  offset,
  isDesktop,
  total,
  isCaseStudyOpen,
  shouldReduceMotion,
  onSelect,
  onInspect,
  onOpenInquiry,
  onDragEnd,
}: ProjectCardProps) {
  const absOffset = Math.abs(offset);
  const isActive = offset === 0;
  const isVisible = absOffset <= 1;
  const isCta = project.kind === "cta";

  const safeLiveUrl = sanitizeSafeUrl(project.liveUrl);
  const safeRepoUrl = sanitizeSafeUrl(project.repoUrl);

  const xShift = isDesktop ? offset * 144 : 0;
  const yShift = isDesktop ? 0 : offset * 98;
  const scale = isActive ? 1 : isVisible ? 0.77 : 0.64;
  const opacity = isActive ? 1 : isVisible ? 0.56 : 0;
  const zIndex = isActive ? 30 : isVisible ? 20 - absOffset : 0;

  const badgeText =
    project.badgeLabel ??
    (isCta ? project.indexLabel : `Project ${project.indexLabel}`);

  const handleCardActivate = () => {
    if (isCta) {
      onSelect(project.id);
      onOpenInquiry(project.ctaService ?? "Custom Website");
      return;
    }

    if (!isActive) {
      onSelect(project.id);
    } else {
      onInspect(project.id);
    }
  };

  return (
    <motion.article
      layoutId={
        isActive && !isCta && !isCaseStudyOpen && !shouldReduceMotion
          ? getProjectMorphLayoutId(project.id)
          : undefined
      }
      aria-hidden={!isActive}
      onClick={handleCardActivate}
      drag={
        isActive && !isCaseStudyOpen && total > 1
          ? isDesktop
            ? "x"
            : "y"
          : false
      }
      dragConstraints={
        isDesktop ? { left: 0, right: 0 } : { top: 0, bottom: 0 }
      }
      dragElastic={0.18}
      onDragEnd={isActive ? onDragEnd : undefined}
      initial={false}
      animate={{
        x: xShift,
        y: yShift,
        scale,
        opacity,
      }}
      transition={
        shouldReduceMotion
          ? { duration: 0.01 }
          : { type: "spring", stiffness: 280, damping: 28, mass: 0.9 }
      }
      style={{ zIndex }}
      className={`absolute top-1/2 left-1/2 flex h-[252px] w-[min(92%,340px)] -translate-x-1/2 -translate-y-1/2 flex-col justify-between overflow-hidden rounded-2xl border p-4 select-none sm:w-[390px] lg:h-[258px] lg:w-[386px] lg:p-5 xl:w-[418px] ${
        isActive
          ? "cursor-pointer border-[#ff0f39]/60 bg-gradient-to-br from-[#190409]/96 via-neutral-950/95 to-neutral-950/96 shadow-[0_18px_46px_rgba(0,0,0,0.85),0_0_24px_rgba(255,15,57,0.16)]"
          : "cursor-pointer border-white/10 bg-neutral-950/92 transition-colors duration-200 hover:border-[#ff0f39]/40"
      } ${!isVisible ? "pointer-events-none" : ""}`}
    >
      {/* 1px top-edge specular gradient highlight on active foreground card */}
      {isActive && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-rose-100/75 to-transparent"
        />
      )}

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[13px] tracking-[0.14em] text-[#ff4d6d] uppercase">
            {badgeText}
          </span>
          <span
            className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[11.5px] tracking-[0.08em] uppercase ${
              isCta
                ? "border-[#ff0f39]/45 bg-[#ff0f39]/14 text-rose-100"
                : getStatusClasses(project.status)
            }`}
          >
            {isCta ? "Direct Brief" : project.status}
          </span>
        </div>

        <h3
          className={`font-heading line-clamp-1 ${
            isActive
              ? "text-[1.4rem] font-bold tracking-[0.07em] text-white sm:text-[1.6rem]"
              : "text-lg font-medium tracking-[0.04em] text-white/80 sm:text-xl"
          }`}
        >
          {isActive ? (
            <ScrambleText
              text={project.title}
              triggerKey={activeIndex}
              durationMs={250}
            />
          ) : (
            project.title
          )}
        </h3>

        <p
          className={`font-sans line-clamp-2 text-[14.5px] leading-snug sm:text-[15px] ${
            isActive ? "text-neutral-200" : "text-neutral-300/80"
          }`}
        >
          {project.summary}
        </p>
      </div>

      <div className="space-y-2">
        {project.tags.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
            {project.tags.slice(0, 4).map((tag) => (
              <li
                key={tag}
                className="rounded-md border border-white/14 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11.5px] tracking-[0.04em] text-neutral-200 sm:text-[12px]"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}

        {isActive && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 font-sans text-[14.5px]">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                if (isCta) {
                  onOpenInquiry(project.ctaService ?? "Custom Website");
                } else {
                  onInspect(project.id);
                }
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#ff0f39]/60 bg-[#ff0f39]/18 px-3.5 py-1.5 font-mono text-[12.5px] font-medium tracking-[0.08em] text-white uppercase transition hover:border-[#ff0f39] hover:bg-[#ff0f39]/32 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
            >
              <span>{isCta ? "Start Project Brief" : "Inspect Case Study"}</span>
              <span aria-hidden="true">→</span>
            </button>

            <div className="flex items-center gap-3">
              {safeLiveUrl && (
                <a
                  href={safeLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => event.stopPropagation()}
                  className="inline-flex items-center gap-1 text-[#ff4d6d] transition hover:text-white focus:outline-none focus-visible:underline"
                >
                  Live ↗
                </a>
              )}
              {safeRepoUrl && (
                <a
                  href={safeRepoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => event.stopPropagation()}
                  className="inline-flex items-center gap-1 text-neutral-300 transition hover:text-white focus:outline-none focus-visible:underline"
                >
                  Source ↗
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </motion.article>
  );
}

export interface ProjectStageProps {
  readonly projects: readonly ProjectItem[];
  readonly activeIndex: number;
  readonly isCaseStudyOpen: boolean;
  readonly forceReducedMotion?: boolean;
  readonly onSelectProject: (id: string) => void;
  readonly onStepProject: (delta: number) => void;
  readonly onInspectProject: (id: string) => void;
  readonly onOpenInquiry: (service: FciServiceType) => void;
}

export function ProjectStage({
  projects,
  activeIndex,
  isCaseStudyOpen,
  forceReducedMotion = false,
  onSelectProject,
  onStepProject,
  onInspectProject,
  onOpenInquiry,
}: ProjectStageProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const shouldReduceMotion = prefersReducedMotion || forceReducedMotion;
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getDesktopServerSnapshot,
  );

  const hasProjects = projects.length > 0;
  const displayProjects = useMemo(
    () => (hasProjects ? projects : [EMPTY_PROJECT_FALLBACK]),
    [hasProjects, projects],
  );

  const total = displayProjects.length;
  const clampedActiveIndex = clampProjectIndex(activeIndex, total);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (total <= 1 || isCaseStudyOpen) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      onStepProject(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      onStepProject(-1);
    }
  };

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    if (total <= 1 || isCaseStudyOpen) return;
    const axisOffset = isDesktop ? info.offset.x : info.offset.y;
    const axisVelocity = isDesktop ? info.velocity.x : info.velocity.y;
    if (axisOffset < -42 || axisVelocity < -300) {
      onStepProject(1);
    } else if (axisOffset > 42 || axisVelocity > 300) {
      onStepProject(-1);
    }
  };

  return (
    <motion.div
      role="region"
      aria-roledescription="carousel"
      aria-label="Projects showcase"
      aria-hidden={isCaseStudyOpen}
      tabIndex={isCaseStudyOpen ? -1 : 0}
      onKeyDown={handleKeyDown}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
      animate={{
        opacity: isCaseStudyOpen ? 0 : 1,
        y: 0,
      }}
      transition={
        shouldReduceMotion
          ? { duration: 0.01 }
          : {
              type: "spring",
              stiffness: 320,
              damping: 28,
              mass: 0.85,
              delay: isCaseStudyOpen ? 0 : 0.14,
            }
      }
      className={`group/carousel relative flex w-full flex-col gap-3 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]/70 ${
        isCaseStudyOpen ? "pointer-events-none" : ""
      }`}
    >
      {/* Carousel Header Controls (aligned with full 3-card deck width) */}
      <div className="mx-auto flex w-full max-w-[340px] items-center justify-between px-1 sm:max-w-[390px] lg:max-w-[590px] xl:max-w-[616px]">
        <div className="flex items-baseline gap-3">
          <h2 className="font-body text-lg font-bold tracking-[0.22em] text-white uppercase sm:text-xl">
            Projects
          </h2>
          {hasProjects && (
            <span className="font-mono text-xs tracking-[0.14em] text-white/65">
              {String(clampedActiveIndex + 1).padStart(2, "0")} /{" "}
              {String(total).padStart(2, "0")}
            </span>
          )}
        </div>

        {total > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onStepProject(-1)}
              aria-label="Previous project"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-neutral-950/90 text-sm text-white/85 transition hover:border-[#ff0f39]/70 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
            >
              {isDesktop ? "←" : "↑"}
            </button>
            <button
              type="button"
              onClick={() => onStepProject(1)}
              aria-label="Next project"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-neutral-950/90 text-sm text-white/85 transition hover:border-[#ff0f39]/70 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
            >
              {isDesktop ? "→" : "↓"}
            </button>
          </div>
        )}
      </div>

      {/* Coverflow Deck Stage (Horizontal on Desktop, Vertical Stack on Mobile) */}
      <div className="relative h-[402px] w-full overflow-hidden lg:h-[272px]">
        {!isCaseStudyOpen &&
          displayProjects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              activeIndex={clampedActiveIndex}
              offset={getCircularOffset(index, clampedActiveIndex, total)}
              isDesktop={isDesktop}
              total={total}
              isCaseStudyOpen={isCaseStudyOpen}
              shouldReduceMotion={shouldReduceMotion}
              onSelect={onSelectProject}
              onInspect={onInspectProject}
              onOpenInquiry={onOpenInquiry}
              onDragEnd={handleDragEnd}
            />
          ))}
      </div>

      {/* Direct O(1) Selection Indicators */}
      {total > 1 && (
        <div
          className="flex items-center justify-center gap-2 pt-0.5"
          role="tablist"
          aria-label="Select project"
        >
          {displayProjects.map((project, index) => {
            const active = index === clampedActiveIndex;
            return (
              <button
                key={project.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Show ${project.title}`}
                onClick={() => onSelectProject(project.id)}
                className={`h-1.5 cursor-pointer rounded-full transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] ${
                  active
                    ? "w-7 bg-[#ff0f39]"
                    : "w-2 bg-white/25 hover:bg-white/50"
                }`}
              />
            );
          })}
        </div>
      )}
    </motion.div>
  );
}

export interface CaseStudyStageProps {
  readonly project: ProjectItem | null;
  readonly totalProjects: number;
  readonly activeIndex: number;
  readonly forceReducedMotion?: boolean;
  readonly architectureSlot?: ReactNode;
  readonly onStepProject: (delta: number) => void;
  readonly onClose: () => void;
}

export function CaseStudyStage({
  project,
  totalProjects,
  activeIndex,
  forceReducedMotion = false,
  architectureSlot,
  onStepProject,
  onClose,
}: CaseStudyStageProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const shouldReduceMotion = prefersReducedMotion || forceReducedMotion;
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const isOpen = project !== null;

  useEffect(() => {
    if (!isOpen) return;
    const frame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen]);

  const safeLiveUrl = project ? sanitizeSafeUrl(project.liveUrl) : undefined;
  const safeRepoUrl = project ? sanitizeSafeUrl(project.repoUrl) : undefined;

  return (
    <AnimatePresence>
      {project && (
        <>
          {/* Mobile & subtle desktop dismiss backdrop (no blur thrashing) */}
          <motion.div
            key="case-study-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.22 }}
            onClick={onClose}
            className="fixed inset-0 z-30 bg-black/80 lg:absolute lg:bg-black/45"
          />

          {/* Option A Stage-Morph Expanded Case-Study Panel */}
          <motion.section
            key="case-study-panel"
            layoutId={
              shouldReduceMotion ? undefined : getProjectMorphLayoutId(project.id)
            }
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-title"
            initial={
              shouldReduceMotion ? { opacity: 0 } : undefined
            }
            animate={{ opacity: 1 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, transition: { duration: 0.16 } }
            }
            transition={
              shouldReduceMotion
                ? { duration: 0.01 }
                : { type: "spring", stiffness: 290, damping: 30, mass: 0.9 }
            }
            className="fixed inset-x-3 top-14 bottom-4 z-40 flex flex-col overflow-hidden rounded-2xl border border-[#ff0f39]/55 bg-gradient-to-br from-[#180409]/97 via-neutral-950/97 to-neutral-950/98 shadow-[0_24px_70px_rgba(0,0,0,0.92),0_0_36px_rgba(255,15,57,0.18)] sm:inset-x-6 sm:top-16 sm:bottom-6 lg:absolute lg:inset-y-4 lg:right-6 lg:left-[41.6667%] xl:inset-y-6 xl:right-10 xl:left-[41.6667%]"
          >
            {/* 1px top specular highlight */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-rose-100/80 to-transparent"
            />

            {/* Top Bar: Index + Status + Stepper + Close */}
            <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5 sm:px-7 sm:py-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-[14px] tracking-[0.18em] text-[#ff4d6d] uppercase">
                  {project.badgeLabel ?? project.indexLabel}
                </span>
                <span
                  className={`rounded-full border px-3 py-0.5 font-mono text-[12px] tracking-[0.1em] uppercase ${getStatusClasses(project.status)}`}
                >
                  {project.status}
                </span>
                {totalProjects > 1 && (
                  <span className="font-mono text-[13px] tracking-[0.14em] text-white/55">
                    {String(activeIndex + 1).padStart(2, "0")} /{" "}
                    {String(totalProjects).padStart(2, "0")}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {totalProjects > 1 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onStepProject(-1)}
                      aria-label="Previous case study"
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-sm text-white/85 transition hover:border-[#ff0f39]/65 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={() => onStepProject(1)}
                      aria-label="Next case study"
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-sm text-white/85 transition hover:border-[#ff0f39]/65 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
                    >
                      →
                    </button>
                  </div>
                )}

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close case study"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-4 py-1.5 font-mono text-[13.5px] tracking-[0.12em] text-white/90 uppercase transition hover:border-[#ff0f39] hover:bg-[#ff0f39]/20 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
                >
                  <span>Close</span>
                  <span className="hidden text-white/55 sm:inline">[ESC]</span>
                </button>
              </div>
            </header>

            {/* Scrollable Case Study Content */}
            <div className="case-study-scroll flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
              <div className="space-y-2.5">
                <h2
                  id="case-study-title"
                  className="font-heading text-2xl font-bold tracking-[0.07em] text-white uppercase sm:text-3xl lg:text-[2.1rem]"
                >
                  <ScrambleText
                    text={project.title}
                    triggerKey={project.id}
                    durationMs={220}
                  />
                </h2>
                <p className="max-w-prose font-sans text-[17px] leading-relaxed text-neutral-200 sm:text-[18px]">
                  {project.summary}
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <section
                  aria-label="Overview and problem"
                  className="rounded-xl border border-white/10 bg-white/[0.025] p-4 sm:p-5"
                >
                  <h3 className="mb-2 font-mono text-[14px] tracking-[0.16em] text-[#ff4d6d] uppercase">
                    01 // Overview &amp; Problem
                  </h3>
                  <p className="font-sans text-[16px] leading-relaxed text-neutral-200 sm:text-[16.5px]">
                    {project.problem ?? CASE_STUDY_FALLBACKS.problem}
                  </p>
                </section>

                <section
                  aria-label="Architecture and trade-offs"
                  className="rounded-xl border border-white/10 bg-white/[0.025] p-4 sm:p-5"
                >
                  <h3 className="mb-2 font-mono text-[14px] tracking-[0.16em] text-[#ff4d6d] uppercase">
                    02 // Architecture &amp; Trade-Offs
                  </h3>
                  <p className="font-sans text-[16px] leading-relaxed text-neutral-200 sm:text-[16.5px]">
                    {project.architecture ?? CASE_STUDY_FALLBACKS.architecture}
                  </p>
                </section>
              </div>

              {architectureSlot}

              <section aria-label="Stack tags" className="space-y-2.5">
                <h3 className="font-mono text-[14px] tracking-[0.16em] text-neutral-300 uppercase">
                  Stack &amp; Capabilities
                </h3>
                {project.tags.length > 0 ? (
                  <ul className="flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-md border border-white/15 bg-white/[0.05] px-3.5 py-1.5 font-mono text-[14.5px] tracking-[0.04em] text-neutral-100"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="font-sans text-[15px] text-neutral-400">
                    Stack metadata not yet listed.
                  </p>
                )}
              </section>
            </div>

            {/* Footer Action Links */}
            <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-3.5 sm:px-7">
              <div className="flex flex-wrap items-center gap-3">
                {safeLiveUrl && (
                  <a
                    href={safeLiveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#ff0f39]/60 bg-[#ff0f39]/18 px-5 py-2 font-mono text-[14px] tracking-[0.08em] text-white uppercase transition hover:border-[#ff0f39] hover:bg-[#ff0f39]/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
                  >
                    <span>Live Deployment</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}

                {safeRepoUrl && (
                  <a
                    href={safeRepoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.05] px-5 py-2 font-mono text-[14px] tracking-[0.08em] text-neutral-100 uppercase transition hover:border-white/45 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
                  >
                    <span>Source Repository</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}

                {!safeLiveUrl && !safeRepoUrl && (
                  <span className="font-sans text-[14px] text-neutral-400">
                    Private build — external links unavailable.
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer font-mono text-[13.5px] tracking-[0.14em] text-white/65 uppercase transition hover:text-white focus:outline-none focus-visible:underline"
              >
                ← Return to Stage
              </button>
            </footer>
          </motion.section>
        </>
      )}
    </AnimatePresence>
  );
}
