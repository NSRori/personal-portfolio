"use client";

import { useEffect, useRef, useState } from "react";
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

const PILL_CLASS =
  "inline-flex items-center gap-3 rounded-full border border-white/25 bg-black/60 px-5 py-2.5 font-body text-[15px] tracking-[0.08em] text-neutral-100 backdrop-blur-md transition duration-200 hover:border-[#ff0f39]/80 hover:bg-[#ff0f39]/20 hover:text-white hover:shadow-[0_0_22px_rgba(255,15,57,0.35)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] sm:px-6 sm:py-3 sm:text-base lg:px-7 lg:py-3.5 lg:text-[18px]";

export function ContactBadges({ contacts, variant }: ContactBadgesProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<string>("");
  const resetTimerRef = useRef<number | null>(null);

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

  const handleCopy = async (badge: ContactBadge) => {
    const valueToCopy = badge.copyValue ?? badge.href;
    if (!valueToCopy) {
      setCopyStatus("Nothing available to copy.");
      return;
    }

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(valueToCopy);
      } else {
        setCopyStatus(`Copy unavailable; address is ${valueToCopy}`);
        return;
      }

      setCopiedId(badge.id);
      setCopyStatus(`Copied ${valueToCopy} to clipboard.`);

      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = window.setTimeout(() => {
        setCopiedId(null);
      }, 2200);
    } catch (error) {
      const reason =
        error instanceof Error ? error.message : "Clipboard permission denied";
      setCopyStatus(`Could not copy (${reason}). Value: ${valueToCopy}`);
    }
  };

  const containerClass =
    variant === "desktop"
      ? "flex flex-wrap items-center gap-3.5"
      : "mx-auto flex w-full max-w-sm flex-col gap-3";

  return (
    <div className="space-y-2.5">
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
              <button
                key={badge.id}
                type="button"
                onClick={() => void handleCopy(badge)}
                className={`${PILL_CLASS} cursor-pointer ${staggerClass}`.trim()}
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${isCopied ? "bg-emerald-400" : "bg-[#ff0f39]"}`}
                />
                <span>{isCopied ? "Copied!" : badge.label}</span>
              </button>
            );
          }

          const safeHref = sanitizeSafeUrl(badge.href);
          if (!safeHref) return null;

          if (badge.action === "external") {
            return (
              <a
                key={badge.id}
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`${PILL_CLASS} ${staggerClass}`.trim()}
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[#ff0f39]"
                />
                <span>{badge.label}</span>
                <span aria-hidden="true" className="text-white/60">
                  ↗
                </span>
              </a>
            );
          }

          return (
            <a
              key={badge.id}
              href={safeHref}
              className={`${PILL_CLASS} ${staggerClass}`.trim()}
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-[#ff0f39]"
              />
              <span>{badge.label}</span>
            </a>
          );
        })}
      </nav>

      <p
        role="status"
        aria-live="polite"
        className={`min-h-5 font-body text-xs tracking-[0.04em] text-rose-200/90 sm:text-sm ${variant === "mobile" ? "text-center" : "text-left"}`}
      >
        {copyStatus}
      </p>
    </div>
  );
}
