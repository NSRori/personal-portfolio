"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*+-";

export interface ScrambleTextProps {
  readonly text: string;
  /** Changing this key after initial mount triggers a deterministic decode scramble. */
  readonly triggerKey?: string | number;
  /** When true, hovering or focusing the element replays the decode scramble. */
  readonly scrambleOnHover?: boolean;
  /** Duration of the decode scramble in milliseconds. Defaults to 250ms. */
  readonly durationMs?: number;
  readonly className?: string;
}

function getDeterministicGlyph(char: string, index: number, step: number): string {
  if (char === " " || char === "\t" || char === "\n") {
    return char;
  }
  const code = char.charCodeAt(0);
  const glyphIndex =
    Math.abs(code * 17 + index * 31 + step * 13) % SCRAMBLE_GLYPHS.length;
  return SCRAMBLE_GLYPHS.charAt(glyphIndex) || "#";
}

/**
 * Fast (~250ms), deterministic cyber-decode text scramble component.
 * Falls back immediately to static text when `prefers-reduced-motion` is active.
 */
export function ScrambleText({
  text,
  triggerKey,
  scrambleOnHover = false,
  durationMs = 250,
  className,
}: ScrambleTextProps) {
  const shouldReduceMotion = useReducedMotion();
  const [renderedText, setRenderedText] = useState(text);
  const rafRef = useRef<number>(0);
  const hasMountedRef = useRef(false);
  const prevTriggerKeyRef = useRef(triggerKey);

  const stopScramble = useCallback(() => {
    if (rafRef.current !== 0) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  const runScramble = useCallback(
    (target: string) => {
      stopScramble();
      if (shouldReduceMotion || target.length === 0) {
        setRenderedText(target);
        return;
      }

      const startTime = performance.now();
      const totalChars = target.length;

      const stepFrame = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        const resolvedCount = Math.floor(progress * totalChars);
        const stepBucket = Math.floor(elapsed / 32);

        let next = "";
        for (let i = 0; i < totalChars; i += 1) {
          const originalChar = target.charAt(i);
          if (i < resolvedCount || originalChar === " ") {
            next += originalChar;
          } else {
            next += getDeterministicGlyph(originalChar, i, stepBucket);
          }
        }

        setRenderedText(next);

        if (progress < 1) {
          rafRef.current = window.requestAnimationFrame(stepFrame);
        } else {
          rafRef.current = 0;
          setRenderedText(target);
        }
      };

      rafRef.current = window.requestAnimationFrame(stepFrame);
    },
    [durationMs, shouldReduceMotion, stopScramble],
  );

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      prevTriggerKeyRef.current = triggerKey;
      return;
    }

    if (triggerKey !== undefined && triggerKey !== prevTriggerKeyRef.current) {
      prevTriggerKeyRef.current = triggerKey;
      const frame = window.requestAnimationFrame(() => runScramble(text));
      return () => {
        window.cancelAnimationFrame(frame);
        stopScramble();
      };
    }

    const syncFrame = window.requestAnimationFrame(() => setRenderedText(text));
    return () => {
      window.cancelAnimationFrame(syncFrame);
    };
  }, [text, triggerKey, runScramble, stopScramble]);

  useEffect(() => stopScramble, [stopScramble]);

  const handleInteractionStart = () => {
    if (scrambleOnHover) {
      runScramble(text);
    }
  };

  return (
    <span
      className={className}
      onMouseEnter={scrambleOnHover ? handleInteractionStart : undefined}
      onFocus={scrambleOnHover ? handleInteractionStart : undefined}
    >
      {shouldReduceMotion ? text : renderedText}
    </span>
  );
}
