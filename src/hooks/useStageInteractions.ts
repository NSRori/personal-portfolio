"use client";

import { useEffect, useSyncExternalStore, type RefObject } from "react";
import type { ProjectItem } from "@/data/portfolio";

const DESKTOP_QUERY = "(min-width: 1024px)";

function subscribeDesktop(callback: () => void): () => void {
  const media = window.matchMedia(DESKTOP_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getDesktopSnapshot(): boolean {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

export function useIsDesktop(serverFallback = true): boolean {
  return useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    () => serverFallback,
  );
}

export interface UseStageKeyboardOptions {
  readonly isDesktop: boolean;
  readonly isPaletteOpen: boolean;
  readonly isFciOpen: boolean;
  readonly isLabOpen: boolean;
  readonly hasExpandedProject: boolean;
  readonly projects: readonly ProjectItem[];
  readonly onTogglePalette: () => void;
  readonly onClosePalette: () => void;
  readonly onCloseInquiry: () => void;
  readonly onCloseLab: () => void;
  readonly onCloseCaseStudy: () => void;
  readonly onStepProject: (delta: number) => void;
}

/**
 * Registers global stage keyboard shortcuts (`Cmd/Ctrl + K`, `Escape`, and arrow stepping).
 */
export function useStageKeyboard({
  isDesktop,
  isPaletteOpen,
  isFciOpen,
  isLabOpen,
  hasExpandedProject,
  projects,
  onTogglePalette,
  onClosePalette,
  onCloseInquiry,
  onCloseLab,
  onCloseCaseStudy,
  onStepProject,
}: UseStageKeyboardOptions) {
  useEffect(() => {
    const handleWindowKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onTogglePalette();
        return;
      }

      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return;
      }

      if (event.key === "Escape") {
        if (isPaletteOpen) {
          event.preventDefault();
          onClosePalette();
        } else if (isFciOpen) {
          event.preventDefault();
          onCloseInquiry();
        } else if (isLabOpen) {
          event.preventDefault();
          onCloseLab();
        } else if (hasExpandedProject) {
          event.preventDefault();
          onCloseCaseStudy();
        }
        return;
      }

      if (isPaletteOpen || isFciOpen) {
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

      if (isDesktop && !hasExpandedProject) {
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        onStepProject(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        onStepProject(-1);
      }
    };

    window.addEventListener("keydown", handleWindowKeyDown);
    return () => window.removeEventListener("keydown", handleWindowKeyDown);
  }, [
    hasExpandedProject,
    isDesktop,
    isFciOpen,
    isLabOpen,
    isPaletteOpen,
    onCloseCaseStudy,
    onCloseInquiry,
    onCloseLab,
    onClosePalette,
    onStepProject,
    onTogglePalette,
    projects,
  ]);
}

/**
 * Throttled GPU-composited spotlight and portrait parallax via CSS custom properties.
 */
export function useStagePointerVars(
  shellRef: RefObject<HTMLDivElement | null>,
  paused: boolean,
  shouldReduceMotion: boolean,
) {
  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    if (shouldReduceMotion || paused) {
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
      shell.style.setProperty(
        "--parallax-x",
        `${latestParallaxX.toFixed(2)}px`,
      );
      shell.style.setProperty(
        "--parallax-y",
        `${latestParallaxY.toFixed(2)}px`,
      );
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
  }, [paused, shellRef, shouldReduceMotion]);
}
