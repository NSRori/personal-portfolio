"use client";

import { useEffect, useRef, useState } from "react";

const UPPER_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%*+";
const LOWER_GLYPHS = "abcdefghijklmnopqrstuvwxyz0123456789";
const DIGIT_GLYPHS = "0123456789";
const DEFAULT_DURATION_MS = 1400;

function getScrambleChar(originalChar: string, index: number, step: number): string {
  if (
    originalChar === " " ||
    originalChar === "\n" ||
    originalChar === "\t" ||
    originalChar === "\r"
  ) {
    return originalChar;
  }

  const code = originalChar.charCodeAt(0);
  const seed = Math.abs(code * 19 + index * 37 + step * 11);

  if (code >= 48 && code <= 57) {
    return DIGIT_GLYPHS.charAt(seed % DIGIT_GLYPHS.length) || "0";
  }
  if (code >= 65 && code <= 90) {
    return UPPER_GLYPHS.charAt(seed % UPPER_GLYPHS.length) || "X";
  }
  if (code >= 97 && code <= 122) {
    return LOWER_GLYPHS.charAt(seed % LOWER_GLYPHS.length) || "x";
  }

  // Preserve punctuation & typographic dashes so line-wrap boundaries stay locked.
  return originalChar;
}

export interface UseDecryptRevealOptions {
  /** Total reveal duration in ms (clamped to 1300–1500ms unless overridden). */
  readonly durationMs?: number;
  /** Disable animation (e.g., on mobile `< 1024px`). */
  readonly enabled?: boolean;
  /** Explicit reduced-motion override. */
  readonly reducedMotion?: boolean;
  /** Optional key to replay the reveal when switching back to a view. */
  readonly triggerKey?: string | number;
}

export interface UseDecryptRevealResult {
  readonly text: string;
  readonly isRevealing: boolean;
}

/**
 * Zero-jitter `requestAnimationFrame` decrypt reveal hook.
 * Locks all spaces and punctuation, preserves exact string length,
 * and bypasses immediately when `prefers-reduced-motion: reduce` is active.
 */
export function useDecryptReveal(
  targetText: string,
  options: UseDecryptRevealOptions = {},
): UseDecryptRevealResult {
  const {
    durationMs = DEFAULT_DURATION_MS,
    enabled = true,
    reducedMotion = false,
    triggerKey = 0,
  } = options;

  const [state, setState] = useState<{
    readonly text: string;
    readonly isRevealing: boolean;
  }>({
    text: targetText,
    isRevealing: false,
  });

  const rafRef = useRef<number>(0);

  useEffect(() => {
    const cancelPending = () => {
      if (rafRef.current !== 0) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };

    cancelPending();

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!enabled || reducedMotion || prefersReduced || targetText.length === 0) {
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = 0;
        setState({ text: targetText, isRevealing: false });
      });
      return cancelPending;
    }

    const clampedDuration = Math.max(1300, Math.min(1500, durationMs));
    const totalChars = targetText.length;
    let startTime: number | null = null;

    const tick = (now: number) => {
      if (startTime === null) {
        startTime = now;
      }

      const elapsed = now - startTime;
      const rawProgress = Math.min(1, elapsed / clampedDuration);
      // Ease-out curve so leading words settle smoothly without rushing the tail.
      const easedProgress = 1 - Math.pow(1 - rawProgress, 1.45);
      const resolvedCount = Math.floor(easedProgress * totalChars);
      const stepBucket = Math.floor(elapsed / 38);

      if (rawProgress >= 1) {
        rafRef.current = 0;
        setState({ text: targetText, isRevealing: false });
        return;
      }

      let next = "";
      for (let i = 0; i < totalChars; i += 1) {
        const ch = targetText.charAt(i);
        if (i < resolvedCount || ch === " ") {
          next += ch;
        } else {
          next += getScrambleChar(ch, i, stepBucket);
        }
      }

      setState({ text: next, isRevealing: true });
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return cancelPending;
  }, [durationMs, enabled, reducedMotion, targetText, triggerKey]);

  const shouldBypass = !enabled || reducedMotion;
  return shouldBypass
    ? { text: targetText, isRevealing: false }
    : state;
}
