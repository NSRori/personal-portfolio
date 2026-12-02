"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ScrambleText } from "@/components/ScrambleText";
import {
  CASE_STUDY_FALLBACKS,
  sanitizeSafeUrl,
  type ProjectItem,
  type ProjectStatus,
} from "@/data/portfolio";

export function getProjectMorphLayoutId(projectId: string): string {
  return `project-stage-panel-${projectId}`;
}

export function getStatusClasses(status: ProjectStatus): string {
  switch (status) {
    case "Live":
      return "border-emerald-400/35 bg-emerald-500/15 text-emerald-200";
    case "In Progress":
      return "border-[#ff0f39]/45 bg-[#ff0f39]/15 text-rose-200";
    case "Archived":
      return "border-white/20 bg-white/10 text-neutral-300";
  }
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

          <motion.section
            key="case-study-panel"
            layoutId={
              shouldReduceMotion ? undefined : getProjectMorphLayoutId(project.id)
            }
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-title"
            initial={shouldReduceMotion ? { opacity: 0 } : undefined}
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
            className="fixed inset-x-3 top-14 bottom-4 z-40 flex flex-col overflow-hidden rounded-2xl border border-[#ff0f39]/55 bg-gradient-to-br from-[#180409]/97 via-neutral-950/97 to-neutral-950/98 shadow-[0_24px_70px_rgba(0,0,0,0.92),0_0_36px_rgba(255,15,57,0.18)] sm:inset-x-6 sm:top-16 sm:bottom-6 lg:absolute lg:inset-y-4 lg:right-6 lg:left-[29%] xl:inset-y-6 xl:right-10 xl:left-[29%]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-rose-100/80 to-transparent"
            />

            <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5 sm:px-7 sm:py-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-[14px] tracking-[0.18em] text-[#ff4d6d] uppercase">
                  {project.badgeLabel ?? project.indexLabel}
                </span>
                <span
                  className={`rounded-md border px-3 py-0.5 font-mono text-[12px] tracking-[0.1em] uppercase ${getStatusClasses(project.status)}`}
                >
                  {project.status}
                </span>
                {totalProjects > 1 && (
                  <span className="font-mono text-[13px] tracking-[0.14em] text-neutral-300">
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
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-sm text-white/85 transition hover:border-[#ff0f39]/65 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={() => onStepProject(1)}
                      aria-label="Next case study"
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-sm text-white/85 transition hover:border-[#ff0f39]/65 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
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
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/20 bg-white/[0.05] px-4 py-1.5 font-mono text-[13.5px] tracking-[0.12em] text-white/90 uppercase transition hover:border-[#ff0f39] hover:bg-[#ff0f39]/20 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
                >
                  <span>Close</span>
                  <span className="hidden text-white/55 sm:inline">[ESC]</span>
                </button>
              </div>
            </header>

            <div className="case-study-scroll flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
              <div className="space-y-2.5">
                <h2
                  id="case-study-title"
                  className="font-sans text-2xl font-bold tracking-[0.03em] text-white uppercase sm:text-3xl lg:text-[2.1rem]"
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
                  <h3 className="mb-2 font-mono text-[13px] tracking-[0.14em] text-[#ff4d6d] uppercase">
                    Overview &amp; Problem
                  </h3>
                  <p className="font-sans text-[16px] leading-relaxed text-neutral-200 sm:text-[16.5px]">
                    {project.problem ?? CASE_STUDY_FALLBACKS.problem}
                  </p>
                </section>

                <section
                  aria-label="Architecture and trade-offs"
                  className="rounded-xl border border-white/10 bg-white/[0.025] p-4 sm:p-5"
                >
                  <h3 className="mb-2 font-mono text-[13px] tracking-[0.14em] text-[#ff4d6d] uppercase">
                    Architecture &amp; Trade-Offs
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

            <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-3.5 sm:px-7">
              <div className="flex flex-wrap items-center gap-3">
                {safeLiveUrl && (
                  <a
                    href={safeLiveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#ff0f39]/60 bg-[#ff0f39]/18 px-5 py-2 font-mono text-[14px] tracking-[0.08em] text-white uppercase transition hover:border-[#ff0f39] hover:bg-[#ff0f39]/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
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
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/[0.05] px-5 py-2 font-mono text-[14px] tracking-[0.08em] text-neutral-100 uppercase transition hover:border-white/45 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
                  >
                    <span>Source Repository</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}

                {!safeLiveUrl && !safeRepoUrl && (
                  <span className="font-sans text-[14px] text-neutral-400">
                    Private build: external links unavailable.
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
