"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { sanitizeSafeUrl, type ContactBadge } from "@/data/portfolio";

export interface ContactBadgesProps {
  readonly contacts: readonly ContactBadge[];
  readonly variant: "desktop" | "mobile";
}

const MOBILE_STAGGER_OFFSETS = [
  "self-start",
  "self-end",
  "self-start ml-5",
  "self-end mr-5",
] as const;

const MAGNETIC_MAX_PX = 4;
const MAGNETIC_SPRING = { stiffness: 340, damping: 22, mass: 0.5 } as const;

const PILL_CLASS =
  "group/pill inline-flex items-center gap-3 rounded-full border border-white/25 bg-black/65 px-5 py-2.5 font-body text-[15px] tracking-[0.08em] text-neutral-100 backdrop-blur-md transition-[border-color,background-color,color,box-shadow] duration-200 hover:border-[#ff0f39] hover:bg-[#ff0f39]/18 hover:text-white hover:shadow-[0_0_24px_rgba(255,15,57,0.42),inset_0_0_12px_rgba(255,15,57,0.16)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] sm:px-6 sm:py-3 sm:text-base lg:px-6 lg:py-3 lg:text-[17px]";

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

interface MagneticPillProps {
  readonly index: number;
  readonly className?: string;
  readonly shouldReduceMotion: boolean;
  readonly children: ReactNode;
}

function MagneticPill({
  index,
  className = "",
  shouldReduceMotion,
  children,
}: MagneticPillProps) {
  const pillRef = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, MAGNETIC_SPRING);
  const y = useSpring(rawY, MAGNETIC_SPRING);

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || event.pointerType === "touch") return;
    const node = pillRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const relX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const relY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;

    rawX.set(clamp(relX * MAGNETIC_MAX_PX, -MAGNETIC_MAX_PX, MAGNETIC_MAX_PX));
    rawY.set(clamp(relY * MAGNETIC_MAX_PX, -MAGNETIC_MAX_PX, MAGNETIC_MAX_PX));
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={pillRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : {
              type: "spring",
              stiffness: 340,
              damping: 26,
              mass: 0.75,
              delay: 0.24 + index * 0.045,
            }
      }
      style={shouldReduceMotion ? undefined : { x, y }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface CopyToastState {
  readonly id: number;
  readonly message: string;
  readonly isError: boolean;
}

export function ContactBadges({ contacts, variant }: ContactBadgesProps) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<CopyToastState | null>(null);
  const resetTimerRef = useRef<number | null>(null);
  const toastIdRef = useRef(0);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  if (contacts.length === 0) {
    return null;
  }

  const showToast = (message: string, isError: boolean) => {
    toastIdRef.current += 1;
    setToast({ id: toastIdRef.current, message, isError });

    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      setCopiedId(null);
      setToast(null);
    }, 2400);
  };

  const handleCopy = async (badge: ContactBadge) => {
    const valueToCopy = badge.copyValue ?? badge.href;
    if (!valueToCopy) {
      showToast("Nothing available to copy.", true);
      return;
    }

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(valueToCopy);
      } else {
        showToast(`Clipboard unavailable: ${valueToCopy}`, true);
        return;
      }

      setCopiedId(badge.id);
      showToast(`Copied ${valueToCopy}`, false);
    } catch (error) {
      const reason =
        error instanceof Error ? error.message : "Clipboard permission denied";
      showToast(`Copy blocked (${reason}): ${valueToCopy}`, true);
    }
  };

  const containerClass =
    variant === "desktop"
      ? "flex flex-wrap items-center gap-3"
      : "mx-auto flex w-full max-w-sm flex-col gap-3";

  return (
    <div className="relative">
      {/* Animated toast confirmation badge (zero layout shift) */}
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={
              shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.97 }
            }
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.2 }}
            className={`pointer-events-none absolute bottom-full z-30 mb-3 inline-flex max-w-full items-center gap-2 rounded-full border px-3.5 py-1.5 font-body text-xs tracking-[0.06em] backdrop-blur-md shadow-[0_10px_30px_rgba(0,0,0,0.72),0_0_18px_rgba(255,15,57,0.2)] sm:text-[13px] ${
              variant === "mobile"
                ? "left-1/2 -translate-x-1/2"
                : "left-0"
            } ${
              toast.isError
                ? "border-amber-400/50 bg-black/90 text-amber-200"
                : "border-[#ff0f39]/60 bg-black/90 text-rose-100"
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-2 w-2 shrink-0 rounded-full ${
                toast.isError
                  ? "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]"
                  : "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]"
              }`}
            />
            <span className="truncate">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Screen-reader live status region */}
      <p role="status" aria-live="polite" className="sr-only">
        {toast?.message ?? ""}
      </p>

      <nav aria-label="Contact links" className={containerClass}>
        {contacts.map((badge, index) => {
          const staggerClass =
            variant === "mobile"
              ? (MOBILE_STAGGER_OFFSETS[index % MOBILE_STAGGER_OFFSETS.length] ??
                "self-start")
              : "";

          if (badge.action === "copy") {
            const isCopied = copiedId === badge.id;
            return (
              <MagneticPill
                key={badge.id}
                index={index}
                shouldReduceMotion={shouldReduceMotion}
                className={staggerClass}
              >
                <button
                  type="button"
                  onClick={() => void handleCopy(badge)}
                  className={`${PILL_CLASS} cursor-pointer ${
                    isCopied
                      ? "border-emerald-400/70 bg-emerald-500/15 text-emerald-100 shadow-[0_0_20px_rgba(52,211,153,0.28)]"
                      : ""
                  }`.trim()}
                >
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full transition-shadow duration-200 ${
                      isCopied
                        ? "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]"
                        : "bg-[#ff0f39] group-hover/pill:shadow-[0_0_10px_#ff0f39]"
                    }`}
                  />
                  <span>{isCopied ? "✓ Copied" : badge.label}</span>
                </button>
              </MagneticPill>
            );
          }

          const safeHref = sanitizeSafeUrl(badge.href);
          if (!safeHref) return null;

          if (badge.action === "external") {
            return (
              <MagneticPill
                key={badge.id}
                index={index}
                shouldReduceMotion={shouldReduceMotion}
                className={staggerClass}
              >
                <a
                  href={safeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={PILL_CLASS}
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-[#ff0f39] transition-shadow duration-200 group-hover/pill:shadow-[0_0_10px_#ff0f39]"
                  />
                  <span>{badge.label}</span>
                  <span
                    aria-hidden="true"
                    className="text-white/60 transition-transform duration-200 group-hover/pill:translate-x-0.5 group-hover/pill:-translate-y-0.5 group-hover/pill:text-white"
                  >
                    ↗
                  </span>
                </a>
              </MagneticPill>
            );
          }

          return (
            <MagneticPill
              key={badge.id}
              index={index}
              shouldReduceMotion={shouldReduceMotion}
              className={staggerClass}
            >
              <a href={safeHref} className={PILL_CLASS}>
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[#ff0f39] transition-shadow duration-200 group-hover/pill:shadow-[0_0_10px_#ff0f39]"
                />
                <span>{badge.label}</span>
              </a>
            </MagneticPill>
          );
        })}
      </nav>
    </div>
  );
}
