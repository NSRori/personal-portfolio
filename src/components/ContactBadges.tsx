"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";
import { sanitizeSafeUrl, type ContactBadge } from "@/data/portfolio";

export interface ContactBadgesProps {
  readonly contacts: readonly ContactBadge[];
  readonly variant: "desktop" | "mobile";
  readonly onOpenInquiry?: () => void;
}

const MOBILE_STAGGER_OFFSETS = [
  "self-start",
  "self-end",
  "self-start ml-5",
  "self-end mr-5",
] as const;

const PILL_CLASS =
  "group/pill inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-white/25 bg-neutral-950/92 px-4 py-2 font-sans text-[14px] tracking-[0.04em] text-neutral-100 transition-[border-color,background-color,color,box-shadow] duration-200 hover:border-[#ff0f39] hover:bg-[#ff0f39]/18 hover:text-white hover:shadow-[0_0_20px_rgba(255,15,57,0.36)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] sm:px-5 sm:py-2.5 sm:text-[15px] lg:gap-1.5 lg:px-3 lg:py-1.5 lg:text-[13px] xl:gap-2 xl:px-3.5 xl:py-2 xl:text-[13.5px]";

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className="h-3.5 w-3.5 shrink-0"
    >
      <path
        d="M3.5 8.5L6.5 11.5L12.5 4.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface PillEntranceProps {
  readonly index: number;
  readonly className?: string;
  readonly shouldReduceMotion: boolean;
  readonly children: ReactNode;
}

function PillEntrance({
  index,
  className = "",
  shouldReduceMotion,
  children,
}: PillEntranceProps) {
  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : {
              type: "spring",
              stiffness: 340,
              damping: 26,
              mass: 0.75,
              delay: 0.22 + index * 0.04,
            }
      }
      className={`${shouldReduceMotion ? "" : "transition-transform duration-200 hover:-translate-y-0.5"} ${className}`.trim()}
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

export function ContactBadges({
  contacts,
  variant,
  onOpenInquiry,
}: ContactBadgesProps) {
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
      ? "flex flex-wrap items-center gap-2"
      : "mx-auto flex w-full max-w-sm flex-col gap-3";

  return (
    <div className="relative">
      {/* Animated toast confirmation badge (zero layout shift, no blur filter) */}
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
            className={`pointer-events-none absolute bottom-full z-30 mb-3 inline-flex max-w-full items-center gap-2 rounded-full border bg-neutral-950/96 px-3.5 py-1.5 font-sans text-xs tracking-[0.04em] shadow-[0_10px_28px_rgba(0,0,0,0.8)] sm:text-[13px] ${
              variant === "mobile"
                ? "left-1/2 -translate-x-1/2"
                : "left-0"
            } ${
              toast.isError
                ? "border-amber-400/50 text-amber-200"
                : "border-[#ff0f39]/60 text-rose-100"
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

          if (badge.action === "open-fci") {
            return (
              <PillEntrance
                key={badge.id}
                index={index}
                shouldReduceMotion={shouldReduceMotion}
                className={staggerClass}
              >
                <button
                  type="button"
                  onClick={() => onOpenInquiry?.()}
                  className={`${PILL_CLASS} cursor-pointer`}
                >
                  {variant === "mobile" && (
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#ff0f39] transition-shadow duration-200 group-hover/pill:shadow-[0_0_10px_#ff0f39]"
                    />
                  )}
                  <span>{badge.label}</span>
                  <span
                    aria-hidden="true"
                    className="text-neutral-400 transition-transform duration-200 group-hover/pill:translate-x-0.5 group-hover/pill:text-white"
                  >
                    →
                  </span>
                </button>
              </PillEntrance>
            );
          }

          if (badge.action === "copy") {
            const isCopied = copiedId === badge.id;
            return (
              <PillEntrance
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
                  {variant === "mobile" && (
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full transition-shadow duration-200 ${
                        isCopied
                          ? "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]"
                          : "bg-[#ff0f39] group-hover/pill:shadow-[0_0_10px_#ff0f39]"
                      }`}
                    />
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    {isCopied ? (
                      <>
                        <CheckIcon />
                        <span>Copied</span>
                      </>
                    ) : (
                      badge.label
                    )}
                  </span>
                </button>
              </PillEntrance>
            );
          }

          const safeHref = sanitizeSafeUrl(badge.href);
          if (!safeHref) return null;

          if (badge.action === "external") {
            return (
              <PillEntrance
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
                  {variant === "mobile" && (
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#ff0f39] transition-shadow duration-200 group-hover/pill:shadow-[0_0_10px_#ff0f39]"
                    />
                  )}
                  <span>{badge.label}</span>
                  <span
                    aria-hidden="true"
                    className="text-neutral-400 transition-transform duration-200 group-hover/pill:translate-x-0.5 group-hover/pill:-translate-y-0.5 group-hover/pill:text-white"
                  >
                    ↗
                  </span>
                </a>
              </PillEntrance>
            );
          }

          return (
            <PillEntrance
              key={badge.id}
              index={index}
              shouldReduceMotion={shouldReduceMotion}
              className={staggerClass}
            >
              <a href={safeHref} className={PILL_CLASS}>
                {variant === "mobile" && (
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-[#ff0f39] transition-shadow duration-200 group-hover/pill:shadow-[0_0_10px_#ff0f39]"
                  />
                )}
                <span>{badge.label}</span>
              </a>
            </PillEntrance>
          );
        })}
      </nav>
    </div>
  );
}
