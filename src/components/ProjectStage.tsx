"use client";

import {
  useMemo,
  type KeyboardEvent,
} from "react";
import {
  motion,
  useReducedMotion,
  type PanInfo,
} from "motion/react";
import {
  getProjectMorphLayoutId,
  getStatusClasses,
} from "@/components/CaseStudyStage";
import { ScrambleText } from "@/components/ScrambleText";
import {
  EMPTY_PROJECT_FALLBACK,
  clampProjectIndex,
  sanitizeSafeUrl,
  type FciServiceType,
  type ProjectItem,
} from "@/data/portfolio";
import { useIsDesktop } from "@/hooks/useStageInteractions";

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
        !isDesktop && isActive && !isCta && !isCaseStudyOpen && !shouldReduceMotion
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
          className={`font-sans line-clamp-1 ${
            isActive
              ? "text-[1.35rem] font-bold tracking-[0.02em] text-white sm:text-[1.5rem]"
              : "text-lg font-medium tracking-[0.01em] text-white/85 sm:text-xl"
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
  const isDesktop = useIsDesktop(true);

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
      <div className="mx-auto flex w-full max-w-[340px] items-center justify-between px-1 sm:max-w-[390px] lg:max-w-[590px] xl:max-w-[616px]">
        <div className="flex items-baseline gap-3">
          <h2 className="font-sans text-lg font-bold tracking-[0.14em] text-white uppercase sm:text-xl">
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
