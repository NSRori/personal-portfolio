"use client";

import Link from "next/link";
import { motion } from "motion/react";
import type { EditorialTab } from "@/components/EditorialViews";
import { ScrambleText } from "@/components/ScrambleText";

const DESKTOP_HEADER_TABS: readonly {
  readonly id: EditorialTab;
  readonly label: string;
}[] = [
  { id: "overview", label: "Overview" },
  { id: "services", label: "Services" },
  { id: "qa", label: "Q&A" },
] as const;

export interface StageTopBarProps {
  readonly brand: string;
  readonly editorialTab: EditorialTab;
  readonly isLabOpen: boolean;
  readonly headerMetaText: string;
  readonly shouldReduceMotion: boolean;
  readonly onSelectTab: (tab: EditorialTab) => void;
  readonly onToggleLab: () => void;
  readonly onOpenPalette: () => void;
}

export function StageTopBar({
  brand,
  editorialTab,
  isLabOpen,
  headerMetaText,
  shouldReduceMotion,
  onSelectTab,
  onToggleLab,
  onOpenPalette,
}: StageTopBarProps) {
  return (
    <motion.header
      initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : { duration: 0.34, ease: [0.22, 1, 0.36, 1] }
      }
      className="relative z-20 shrink-0 lg:border-b lg:border-white/10"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 lg:px-8 lg:py-3 xl:px-10">
        <Link
          href="/"
          className="inline-block font-display text-3xl tracking-[0.14em] text-white drop-shadow-[0_0_16px_rgba(255,15,57,0.5)] transition hover:drop-shadow-[0_0_22px_rgba(255,15,57,0.75)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] sm:text-4xl lg:text-[2.2rem]"
        >
          <ScrambleText text={brand} scrambleOnHover durationMs={250} />
        </Link>

        <div
          role="tablist"
          aria-label="Portfolio sections"
          className="hidden items-center gap-1 border border-white/14 bg-neutral-950/90 p-1 lg:inline-flex"
        >
          {DESKTOP_HEADER_TABS.map((tab) => {
            const isSelected = editorialTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectTab(tab.id)}
                className={`cursor-pointer px-3.5 py-1 font-mono text-[12px] tracking-[0.12em] uppercase transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] ${
                  isSelected
                    ? "bg-[#ff0f39]/25 text-white"
                    : "text-neutral-300 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 sm:gap-3 lg:hidden">
          <button
            type="button"
            onClick={onToggleLab}
            aria-expanded={isLabOpen}
            className={`cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-[12.5px] tracking-[0.14em] uppercase transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] ${
              isLabOpen
                ? "border-[#ff0f39] bg-[#ff0f39]/22 text-white"
                : "border-white/15 bg-neutral-950/85 text-neutral-300 hover:border-[#ff0f39]/60 hover:text-white"
            }`}
          >
            Stage Lab
          </button>

          <button
            type="button"
            onClick={onOpenPalette}
            aria-label="Open command palette"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-neutral-950/85 px-3.5 py-1.5 font-mono text-[12.5px] tracking-[0.14em] text-neutral-300 uppercase transition hover:border-[#ff0f39]/60 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
          >
            <span>Cmd</span>
            <span className="text-[#ff4d6d]">⌘K</span>
          </button>

          <span className="hidden font-mono text-[13px] tracking-[0.18em] text-neutral-300 uppercase sm:inline">
            {headerMetaText}
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenPalette}
          aria-label="Open command palette"
          className="hidden cursor-pointer items-center gap-2 border border-white/18 bg-neutral-950/90 px-3.5 py-1.5 font-mono text-[12px] tracking-[0.14em] text-neutral-200 uppercase transition hover:border-[#ff0f39]/70 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] lg:inline-flex"
        >
          <span>CMD K</span>
        </button>
      </div>
      <div className="h-px w-full bg-gradient-to-r from-[#ff0f39]/75 via-white/20 to-white/10 lg:hidden" />
    </motion.header>
  );
}
