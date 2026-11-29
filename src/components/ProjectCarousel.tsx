"use client";

import { useCallback, useMemo, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { motion, useReducedMotion, type PanInfo } from "motion/react";
import {
  EMPTY_PROJECT_FALLBACK,
  buildProjectIndexMap,
  clampProjectIndex,
  sanitizeSafeUrl,
  type ProjectItem,
  type ProjectStatus,
} from "@/data/portfolio";

export interface ProjectCarouselProps {
  readonly projects: readonly ProjectItem[];
}

const DESKTOP_QUERY = "(min-width: 1024px)";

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

export function ProjectCarousel({ projects }: ProjectCarouselProps) {
  const shouldReduceMotion = useReducedMotion();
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

  const projectIndexById = useMemo(
    () => buildProjectIndexMap(displayProjects),
    [displayProjects],
  );

  const [rawActiveIndex, setRawActiveIndex] = useState(0);
  const total = displayProjects.length;
  const activeIndex = clampProjectIndex(rawActiveIndex, total);

  const stepBy = useCallback(
    (delta: number) => {
      if (total <= 1) return;
      setRawActiveIndex((prev) => (clampProjectIndex(prev, total) + delta + total) % total);
    },
    [total],
  );

  const selectById = useCallback(
    (id: string) => {
      const targetIndex = projectIndexById.get(id);
      if (targetIndex === undefined) return;
      setRawActiveIndex(clampProjectIndex(targetIndex, total));
    },
    [projectIndexById, total],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (total <= 1) return;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      stepBy(1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      stepBy(-1);
    }
  };

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    if (total <= 1) return;
    const axisOffset = isDesktop ? info.offset.x : info.offset.y;
    const axisVelocity = isDesktop ? info.velocity.x : info.velocity.y;
    if (axisOffset < -42 || axisVelocity < -300) {
      stepBy(1);
    } else if (axisOffset > 42 || axisVelocity > 300) {
      stepBy(-1);
    }
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Projects showcase"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="group/carousel relative flex w-full flex-col gap-3 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]/70"
    >
      {/* Carousel Header Controls (aligned with full 3-card deck width) */}
      <div className="mx-auto flex w-full max-w-[340px] items-center justify-between px-1 sm:max-w-[390px] lg:max-w-[590px] xl:max-w-[616px]">
        <div className="flex items-baseline gap-3">
          <h2 className="font-heading text-xl tracking-[0.08em] text-white sm:text-2xl">
            Projects
          </h2>
          {hasProjects && (
            <span className="font-body text-[13px] tracking-[0.14em] text-white/60">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(total).padStart(2, "0")}
            </span>
          )}
        </div>

        {total > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => stepBy(-1)}
              aria-label="Previous project"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/55 text-sm text-white/85 backdrop-blur-sm transition hover:border-[#ff0f39]/70 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
            >
              {isDesktop ? "←" : "↑"}
            </button>
            <button
              type="button"
              onClick={() => stepBy(1)}
              aria-label="Next project"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/55 text-sm text-white/85 backdrop-blur-sm transition hover:border-[#ff0f39]/70 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
            >
              {isDesktop ? "→" : "↓"}
            </button>
          </div>
        )}
      </div>

      {/* Coverflow Deck Stage (Horizontal on Desktop with unchopped side cards, Vertical Stack on Mobile) */}
      <div className="relative h-[375px] w-full overflow-hidden lg:h-[250px]">
        {displayProjects.map((project, index) => {
          const offset = getCircularOffset(index, activeIndex, total);
          const absOffset = Math.abs(offset);
          const isActive = offset === 0;
          const isVisible = absOffset <= 1;

          const safeLiveUrl = sanitizeSafeUrl(project.liveUrl);
          const safeRepoUrl = sanitizeSafeUrl(project.repoUrl);

          const xShift = isDesktop ? offset * 142 : 0;
          const yShift = isDesktop ? 0 : offset * 98;
          const scale = isActive ? 1 : isVisible ? 0.82 : 0.68;
          const opacity = isActive ? 1 : isVisible ? 0.56 : 0;
          const zIndex = isActive ? 30 : isVisible ? 20 - absOffset : 0;

          return (
            <motion.article
              key={project.id}
              aria-hidden={!isActive}
              onClick={() => {
                if (!isActive) selectById(project.id);
              }}
              drag={isActive && total > 1 ? (isDesktop ? "x" : "y") : false}
              dragConstraints={
                isDesktop ? { left: 0, right: 0 } : { top: 0, bottom: 0 }
              }
              dragElastic={0.18}
              onDragEnd={isActive ? handleDragEnd : undefined}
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
              className={`absolute top-1/2 left-1/2 flex h-[225px] w-[min(92%,340px)] -translate-x-1/2 -translate-y-1/2 flex-col justify-between rounded-2xl border p-4 backdrop-blur-md select-none sm:w-[390px] lg:h-[234px] lg:w-[370px] lg:p-5 xl:w-[400px] ${
                isActive
                  ? "border-[#ff0f39]/55 bg-gradient-to-br from-[#190409]/92 via-[#0c0204]/92 to-black/95 shadow-[0_18px_48px_rgba(0,0,0,0.75),0_0_24px_rgba(255,15,57,0.16)]"
                  : "cursor-pointer border-white/15 bg-black/75 hover:border-[#ff0f39]/40"
              } ${!isVisible ? "pointer-events-none" : ""}`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-heading line-clamp-1 text-xl tracking-[0.04em] text-white sm:text-2xl">
                    {project.title}
                  </h3>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 font-body text-[11px] tracking-[0.1em] uppercase ${getStatusClasses(project.status)}`}
                  >
                    {project.status}
                  </span>
                </div>

                <p className="font-body line-clamp-3 text-[13px] leading-relaxed text-neutral-300/95 sm:text-[15px]">
                  {project.summary}
                </p>
              </div>

              <div className="space-y-2.5">
                {project.tags.length > 0 && (
                  <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
                    {project.tags.slice(0, 4).map((tag) => (
                      <li
                        key={tag}
                        className="rounded-md border border-white/12 bg-white/[0.04] px-2.5 py-0.5 font-body text-xs tracking-[0.06em] text-neutral-200/90"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                )}

                {isActive && (safeLiveUrl || safeRepoUrl) && (
                  <div className="flex items-center gap-3.5 pt-0.5 font-body text-[13px]">
                    {safeLiveUrl && (
                      <a
                        href={safeLiveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#ff4d6d] transition hover:text-white focus:outline-none focus-visible:underline"
                      >
                        Live Preview ↗
                      </a>
                    )}
                    {safeRepoUrl && (
                      <a
                        href={safeRepoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-neutral-300 transition hover:text-white focus:outline-none focus-visible:underline"
                      >
                        Source Code ↗
                      </a>
                    )}
                  </div>
                )}
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Direct O(1) Selection Indicators */}
      {total > 1 && (
        <div
          className="flex items-center justify-center gap-2 pt-0.5"
          role="tablist"
          aria-label="Select project"
        >
          {displayProjects.map((project, index) => {
            const active = index === activeIndex;
            return (
              <button
                key={project.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Show ${project.title}`}
                onClick={() => selectById(project.id)}
                className={`h-1.5 rounded-full transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] ${
                  active
                    ? "w-7 bg-[#ff0f39]"
                    : "w-2 bg-white/25 hover:bg-white/50"
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
