"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { MottoReel } from "@/components/MottoReel";
import { useDecryptReveal } from "@/hooks/useDecryptReveal";
import { useIsDesktop } from "@/hooks/useStageInteractions";
import type {
  FaqItem,
  FciServiceType,
  ProfileData,
  ProjectItem,
  ServiceOffering,
} from "@/data/portfolio";

export type EditorialTab = "overview" | "services" | "qa";

export interface EditorialViewsProps {
  readonly activeTab: EditorialTab;
  readonly onChangeTab: (tab: EditorialTab) => void;
  readonly profile: ProfileData;
  readonly services: readonly ServiceOffering[];
  readonly faqs: readonly FaqItem[];
  readonly projects: readonly ProjectItem[];
  readonly activeIndex: number;
  readonly expandedProjectId: string | null;
  readonly isReelPaused: boolean;
  readonly shouldReduceMotion: boolean;
  readonly onInspectProject: (id: string) => void;
  readonly onOpenInquiry: (service: FciServiceType) => void;
}

const TAB_ITEMS: readonly { readonly id: EditorialTab; readonly label: string }[] =
  [
    { id: "overview", label: "Overview" },
    { id: "services", label: "Services" },
    { id: "qa", label: "Q&A" },
  ] as const;

function DecryptParagraph({
  text,
  enabled,
  reducedMotion,
  durationMs,
}: {
  readonly text: string;
  readonly enabled: boolean;
  readonly reducedMotion: boolean;
  readonly durationMs: number;
}) {
  const { text: revealedText, isRevealing } = useDecryptReveal(text, {
    enabled,
    reducedMotion,
    durationMs,
  });

  if (!enabled || reducedMotion) {
    return <p>{text}</p>;
  }

  return (
    <p className="relative">
      <span className="sr-only">{text}</span>
      {/* Invisible settled text locks exact line-wrap height to prevent layout shift */}
      <span aria-hidden="true" className="invisible select-none">
        {text}
      </span>
      <span
        aria-hidden="true"
        className={`absolute inset-0 font-sans ${
          isRevealing ? "tabular-nums text-neutral-100" : ""
        }`}
      >
        {revealedText}
      </span>
    </p>
  );
}

/**
 * Left editorial stage views: Overview (About Me + Stage Index),
 * Services (3 offerings), and Client Q&A (4 FAQs) with WCAG AA body contrast.
 * On mobile (`< 1024px`), renders the inline tab switcher and MottoReel per v4.
 */
export function EditorialViews({
  activeTab,
  onChangeTab,
  profile,
  services,
  faqs,
  projects,
  activeIndex,
  expandedProjectId,
  isReelPaused,
  shouldReduceMotion,
  onInspectProject,
  onOpenInquiry,
}: EditorialViewsProps) {
  const [openFaqId, setOpenFaqId] = useState<string>(faqs[0]?.id ?? "");
  const isDesktop = useIsDesktop(false);

  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between gap-4 lg:px-6 lg:py-5 xl:px-8 xl:py-6">
      {/* Mobile-only Stage Mode Switcher (Desktop v5 places this in Top Chrome) */}
      <div className="flex shrink-0 items-center justify-between gap-3 lg:hidden">
        <div
          role="tablist"
          aria-label="Portfolio information views"
          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-neutral-950/90 p-1"
        >
          {TAB_ITEMS.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onChangeTab(tab.id)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-[13px] tracking-[0.1em] uppercase transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] ${
                  isSelected
                    ? "bg-[#ff0f39]/25 text-white shadow-[0_0_12px_rgba(255,15,57,0.28)]"
                    : "text-neutral-300 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <span className="hidden font-mono text-[12px] tracking-[0.14em] text-neutral-300 uppercase sm:inline">
          {activeTab === "overview"
            ? "Profile"
            : activeTab === "services"
              ? `${services.length} Offerings`
              : `${faqs.length} Answers`}
        </span>
      </div>

      {/* Active Editorial Panel */}
      {activeTab === "overview" && (
        <div className="case-study-scroll flex min-h-0 flex-1 flex-col justify-between gap-4 lg:overflow-y-auto lg:pr-1">
          <div className="space-y-3">
            {profile.tagline && (
              <p className="font-mono text-[11.5px] tracking-[0.12em] text-[#ff4d6d] uppercase sm:text-[12.5px]">
                {profile.tagline}
              </p>
            )}

            <motion.h1
              initial={shouldReduceMotion ? false : { opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.36, delay: 0.05, ease: [0.22, 1, 0.36, 1] }
              }
              className="font-sans text-3xl font-bold tracking-[0.02em] text-white sm:text-4xl lg:text-[2.1rem] lg:leading-[1.08] xl:text-[2.5rem]"
            >
              {profile.heading}
            </motion.h1>

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.34, delay: 0.14, ease: [0.22, 1, 0.36, 1] }
              }
              className="max-w-prose space-y-2.5 font-sans text-[15.5px] leading-relaxed text-neutral-200 sm:text-[16.5px] lg:text-[15px] xl:text-[16px]"
            >
              {profile.bioParagraphs.map((paragraph, idx) => (
                <DecryptParagraph
                  key={idx}
                  text={paragraph}
                  enabled={isDesktop}
                  reducedMotion={shouldReduceMotion}
                  durationMs={1350 + idx * 120}
                />
              ))}
            </motion.div>

            {/* Mobile-only Rougepunk Slot-Machine Motto Reel (Desktop places this on Avatar chest) */}
            <div className="pt-1.5 lg:hidden">
              <div className="inline-flex items-center border-l-2 border-[#ff0f39]/80 pl-3.5">
                <MottoReel
                  isPaused={isReelPaused}
                  forceReducedMotion={shouldReduceMotion}
                />
              </div>
            </div>
          </div>

          {/* Desktop Left Column Stage Index Anchor */}
          {projects.length > 0 && (
            <nav aria-label="Project stage index" className="hidden lg:block">
              <div className="mb-1.5 flex items-center justify-between border-b border-white/12 pb-1.5">
                <span className="font-mono text-[11.5px] tracking-[0.16em] text-neutral-300 uppercase">
                  Stage Index
                </span>
              </div>

              <ul className="space-y-1">
                {projects.map((item, index) => {
                  const isCurrent = index === activeIndex;
                  const isExpanded = expandedProjectId === item.id;
                  const isCta = item.kind === "cta";
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          if (isCta) {
                            onOpenInquiry(item.ctaService ?? "Custom Website");
                          } else {
                            onInspectProject(item.id);
                          }
                        }}
                        className={`group/idx flex w-full cursor-pointer items-center justify-between rounded-md border px-2.5 py-1.5 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] ${
                          isExpanded
                            ? "border-[#ff0f39]/55 bg-[#ff0f39]/14 text-white"
                            : isCurrent
                              ? "border-white/18 bg-white/[0.04] text-white"
                              : "border-transparent bg-transparent text-neutral-200 hover:border-white/15 hover:bg-white/[0.04] hover:text-white"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span
                            className={`shrink-0 font-mono text-[11.5px] tracking-[0.1em] uppercase ${
                              isExpanded || isCurrent
                                ? "text-[#ff4d6d]"
                                : "text-neutral-300 group-hover/idx:text-white"
                            }`}
                          >
                            {item.indexLabel}
                          </span>
                          <span className="truncate font-sans text-[14px] font-medium">
                            {item.title}
                          </span>
                        </span>

                        <span className="ml-2 shrink-0 font-mono text-[11.5px] tracking-[0.1em] text-neutral-300 uppercase transition group-hover/idx:text-[#ff4d6d]">
                          {isCta
                            ? "Inquire →"
                            : isExpanded
                              ? "Open"
                              : "Inspect →"}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
        </div>
      )}

      {activeTab === "services" && (
        <div className="case-study-scroll flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-1">
          <div className="space-y-1">
            <h2 className="font-sans text-2xl font-bold tracking-[0.02em] text-white sm:text-3xl lg:text-2xl">
              Services
            </h2>
            <p className="font-sans text-[15px] text-neutral-300">
              Select any offering to start a scoped project brief.
            </p>
          </div>

          <ul className="space-y-2.5">
            {services.map((service) => (
              <li
                key={service.id}
                className="rounded-lg border border-white/14 bg-neutral-950/90 p-3.5 transition-colors hover:border-[#ff0f39]/45"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="font-mono text-[11.5px] tracking-[0.14em] text-[#ff4d6d] uppercase">
                      Service {service.indexLabel}
                    </span>
                    <h3 className="font-sans text-[16.5px] font-semibold text-white">
                      {service.title}
                    </h3>
                    <p className="font-mono text-[12.5px] text-neutral-300">
                      {service.tagline}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenInquiry(service.fciService)}
                    className="shrink-0 cursor-pointer rounded-lg border border-[#ff0f39]/55 bg-[#ff0f39]/15 px-3 py-1 font-mono text-[12px] tracking-[0.1em] text-white uppercase transition hover:border-[#ff0f39] hover:bg-[#ff0f39]/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
                  >
                    Scope →
                  </button>
                </div>

                <p className="mt-2 font-sans text-[14.5px] leading-relaxed text-neutral-200">
                  {service.description}
                </p>

                <ul
                  aria-label={`${service.title} deliverables`}
                  className="mt-2.5 flex flex-wrap gap-1.5"
                >
                  {service.deliverables.map((deliverable) => (
                    <li
                      key={deliverable}
                      className="rounded border border-white/14 bg-white/[0.04] px-2 py-0.5 font-mono text-[11.5px] tracking-[0.03em] text-neutral-200"
                    >
                      {deliverable}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      )}

      {activeTab === "qa" && (
        <div className="case-study-scroll flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-1">
          <div className="space-y-1">
            <h2 className="font-sans text-2xl font-bold tracking-[0.02em] text-white sm:text-3xl lg:text-2xl">
              Client Q&amp;A
            </h2>
            <p className="font-sans text-[15px] text-neutral-300">
              Clear answers on process, custom builds, hardware performance, and onboarding.
            </p>
          </div>

          <ul className="space-y-2.5">
            {faqs.map((item) => {
              const isExpanded = openFaqId === item.id;
              return (
                <li
                  key={item.id}
                  className={`rounded-lg border transition-colors ${
                    isExpanded
                      ? "border-[#ff0f39]/50 bg-[#ff0f39]/[0.07]"
                      : "border-white/14 bg-neutral-950/90 hover:border-white/25"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() =>
                      setOpenFaqId((prev) => (prev === item.id ? "" : item.id))
                    }
                    className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
                  >
                    <span className="flex items-baseline gap-2.5">
                      <span className="shrink-0 font-mono text-[12px] tracking-[0.12em] text-[#ff4d6d] uppercase">
                        {item.indexLabel}
                      </span>
                      <span className="font-sans text-[15.5px] font-semibold text-white">
                        {item.question}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="shrink-0 font-mono text-sm text-neutral-300"
                    >
                      {isExpanded ? "−" : "+"}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-white/10 px-4 py-3 font-sans text-[15px] leading-relaxed text-neutral-200">
                      {item.answer}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="pt-1">
            <button
              type="button"
              onClick={() => onOpenInquiry("Other")}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#ff0f39]/55 bg-[#ff0f39]/15 px-4 py-2 font-mono text-[12.5px] tracking-[0.1em] text-white uppercase transition hover:border-[#ff0f39] hover:bg-[#ff0f39]/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
            >
              <span>Still have a question? Send a brief</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
