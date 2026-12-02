"use client";

import { motion } from "motion/react";
import {
  sanitizeSafeUrl,
  type FciServiceType,
  type ProjectItem,
} from "@/data/portfolio";

export interface DesktopProjectStackProps {
  readonly projects: readonly ProjectItem[];
  readonly isCaseStudyOpen: boolean;
  readonly isDesktop: boolean;
  readonly shouldReduceMotion: boolean;
  readonly onInspectProject: (id: string) => void;
  readonly onOpenInquiry: (service: FciServiceType) => void;
  readonly onOpenStageLab: () => void;
}

/**
 * Desktop v5 (`>= 1024px`) right-column 3-plate vertical editorial stack:
 * Top Plate: Real Project #1
 * Center Plate: CTA 1 (Custom build / FCI inquiry)
 * Bottom Plate: CTA 2 (Availability / Performance & security audit + Stage Lab)
 */
export function DesktopProjectStack({
  projects,
  isCaseStudyOpen,
  isDesktop,
  shouldReduceMotion,
  onInspectProject,
  onOpenInquiry,
  onOpenStageLab,
}: DesktopProjectStackProps) {
  const primaryProject =
    projects.find((item) => item.kind === "project") ?? projects[0];
  const ctaItems = projects.filter((item) => item.kind === "cta");
  const primaryCta = ctaItems[0];
  const secondaryCta = ctaItems[1];

  const safeLiveUrl = primaryProject
    ? sanitizeSafeUrl(primaryProject.liveUrl)
    : undefined;
  const safeRepoUrl = primaryProject
    ? sanitizeSafeUrl(primaryProject.repoUrl)
    : undefined;

  return (
    <motion.div
      aria-label="Featured work and project inquiry"
      aria-hidden={isCaseStudyOpen}
      initial={shouldReduceMotion ? false : { opacity: 0, x: 14 }}
      animate={{
        opacity: isCaseStudyOpen ? 0 : 1,
        x: 0,
      }}
      transition={
        shouldReduceMotion
          ? { duration: 0.01 }
          : { duration: 0.34, ease: [0.22, 1, 0.36, 1] }
      }
      className={`flex h-full min-h-0 w-full flex-col justify-between gap-3 ${
        isCaseStudyOpen ? "pointer-events-none" : ""
      }`}
    >
      {/* Top Plate: Real Project #1 */}
      {primaryProject && (
        <motion.article
          layoutId={
            isDesktop && !isCaseStudyOpen && !shouldReduceMotion
              ? `project-stage-panel-${primaryProject.id}`
              : undefined
          }
          onClick={() => onInspectProject(primaryProject.id)}
          className="group relative flex min-h-0 flex-[1.2] cursor-pointer flex-col justify-between border border-white/18 border-l-2 border-l-[#ff0f39] bg-neutral-950/88 p-4 transition-colors duration-200 hover:border-white/35 hover:border-l-[#ff4d6d] hover:bg-neutral-950/96 xl:p-5"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11.5px] tracking-[0.14em] text-[#ff4d6d] uppercase">
                {primaryProject.badgeLabel ?? primaryProject.indexLabel}
              </span>
              <span className="font-mono text-[11.5px] tracking-[0.1em] text-emerald-300 uppercase">
                {primaryProject.status}
              </span>
            </div>

            <h2 className="font-sans text-lg font-semibold tracking-tight text-white xl:text-xl">
              {primaryProject.title}
            </h2>

            <p className="line-clamp-3 font-sans text-[13.5px] leading-relaxed text-neutral-200 xl:text-[14.5px]">
              {primaryProject.summary}
            </p>
          </div>

          <div className="mt-3 space-y-2 border-t border-white/10 pt-2.5">
            {primaryProject.tags.length > 0 && (
              <p className="truncate font-mono text-[11.5px] tracking-[0.04em] text-neutral-300">
                {primaryProject.tags.slice(0, 4).join(" · ")}
              </p>
            )}

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onInspectProject(primaryProject.id);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[12px] font-medium tracking-[0.1em] text-white uppercase transition group-hover:text-[#ff4d6d] focus:outline-none focus-visible:underline"
              >
                <span>Inspect Case Study</span>
                <span aria-hidden="true">→</span>
              </button>

              <div className="flex items-center gap-3 font-mono text-[11.5px]">
                {safeLiveUrl && (
                  <a
                    href={safeLiveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => event.stopPropagation()}
                    className="text-[#ff4d6d] transition hover:text-white focus:outline-none focus-visible:underline"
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
                    className="text-neutral-300 transition hover:text-white focus:outline-none focus-visible:underline"
                  >
                    Source ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        </motion.article>
      )}

      {/* Center Plate: CTA 1 — Commission a Build / Project Inquiry */}
      <article className="group flex min-h-0 flex-1 flex-col justify-between border border-white/14 bg-neutral-950/82 p-4 transition-colors duration-200 hover:border-[#ff0f39]/55 hover:bg-neutral-950/92 xl:p-5">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11.5px] tracking-[0.14em] text-[#ff4d6d] uppercase">
              {primaryCta?.badgeLabel ?? "Available for Work"}
            </span>
            <span className="font-mono text-[11.5px] tracking-[0.08em] text-neutral-300 uppercase">
              Build Scope
            </span>
          </div>

          <h2 className="font-sans text-[17px] font-semibold tracking-tight text-white xl:text-lg">
            {primaryCta?.title ?? "Custom Websites & UI"}
          </h2>

          <p className="line-clamp-2 font-sans text-[13.5px] leading-relaxed text-neutral-200 xl:text-[14px]">
            {primaryCta?.summary ??
              "Need a sharp landing page, interactive showcase, or custom web interface built without template bloat?"}
          </p>
        </div>

        <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2.5">
          <button
            type="button"
            onClick={() =>
              onOpenInquiry(primaryCta?.ctaService ?? "Custom Website")
            }
            className="inline-flex cursor-pointer items-center gap-2 font-mono text-[12px] font-medium tracking-[0.1em] text-white uppercase transition hover:text-[#ff4d6d] focus:outline-none focus-visible:underline"
          >
            <span>Start Project Brief</span>
            <span aria-hidden="true">→</span>
          </button>

          <span className="font-mono text-[11.5px] text-neutral-300">
            Next.js · TypeScript
          </span>
        </div>
      </article>

      {/* Bottom Plate: CTA 2 — Distinct Availability / Security & Performance Audit */}
      <article className="flex min-h-0 flex-1 flex-col justify-between border border-white/14 bg-[#0d0306]/85 p-4 transition-colors duration-200 hover:border-white/30 xl:p-5">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11.5px] tracking-[0.14em] text-[#ff4d6d] uppercase">
              {secondaryCta?.badgeLabel ?? "Audit & Availability"}
            </span>
            <span className="font-mono text-[11.5px] tracking-[0.08em] text-neutral-300 uppercase">
              Bengaluru / Remote
            </span>
          </div>

          <h2 className="font-sans text-[17px] font-semibold tracking-tight text-white xl:text-lg">
            {secondaryCta?.title ?? "Full-Stack Apps & Audits"}
          </h2>

          <p className="line-clamp-2 font-sans text-[13.5px] leading-relaxed text-neutral-200 xl:text-[14px]">
            {secondaryCta?.summary ??
              "Slow renders, layout bugs, or unhardened endpoints on an existing codebase? Request an audit or build slot."}
          </p>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-white/10 pt-2.5">
          <button
            type="button"
            onClick={() =>
              onOpenInquiry(secondaryCta?.ctaService ?? "Audit & Polish")
            }
            className="inline-flex cursor-pointer items-center gap-2 font-mono text-[12px] font-medium tracking-[0.1em] text-white uppercase transition hover:text-[#ff4d6d] focus:outline-none focus-visible:underline"
          >
            <span>Request Audit / Slot</span>
            <span aria-hidden="true">→</span>
          </button>

          <button
            type="button"
            onClick={onOpenStageLab}
            className="cursor-pointer font-mono text-[11.5px] tracking-[0.08em] text-neutral-300 uppercase transition hover:text-white focus:outline-none focus-visible:underline"
          >
            Stage Lab
          </button>
        </div>
      </article>
    </motion.div>
  );
}
