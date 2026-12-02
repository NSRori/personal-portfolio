"use client";

import type { RefObject } from "react";
import Link from "next/link";
import type { FciFieldErrors } from "@/lib/fci";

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

export function FCIContactFields({
  nameInputRef,
  name,
  email,
  brief,
  errors,
  onNameChange,
  onEmailChange,
  onBriefChange,
}: {
  readonly nameInputRef: RefObject<HTMLInputElement | null>;
  readonly name: string;
  readonly email: string;
  readonly brief: string;
  readonly errors: FciFieldErrors;
  readonly onNameChange: (value: string) => void;
  readonly onEmailChange: (value: string) => void;
  readonly onBriefChange: (value: string) => void;
}) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="fci-name"
            className="block font-mono text-[11px] tracking-[0.16em] text-neutral-200 uppercase"
          >
            Your Name *
          </label>
          <input
            ref={nameInputRef}
            id="fci-name"
            name="name"
            type="text"
            required
            maxLength={100}
            value={name}
            onChange={(event) => onNameChange(event.target.value)}
            placeholder="Your name"
            className="w-full rounded-lg border border-white/18 bg-neutral-900/90 px-3.5 py-2.5 font-sans text-sm text-white placeholder:text-neutral-500 focus:border-[#ff0f39] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#ff0f39]"
          />
          {errors.name && (
            <p role="alert" className="font-sans text-xs text-rose-300">
              {errors.name}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="fci-email"
            className="block font-mono text-[11px] tracking-[0.16em] text-neutral-200 uppercase"
          >
            Your Email *
          </label>
          <input
            id="fci-email"
            name="email"
            type="email"
            required
            maxLength={160}
            value={email}
            onChange={(event) => onEmailChange(event.target.value)}
            placeholder="you@domain.com"
            className="w-full rounded-lg border border-white/18 bg-neutral-900/90 px-3.5 py-2.5 font-sans text-sm text-white placeholder:text-neutral-500 focus:border-[#ff0f39] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#ff0f39]"
          />
          {errors.email && (
            <p role="alert" className="font-sans text-xs text-rose-300">
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="fci-brief"
          className="block font-mono text-[11px] tracking-[0.16em] text-neutral-200 uppercase"
        >
          Project Brief *
        </label>
        <textarea
          id="fci-brief"
          name="brief"
          required
          rows={4}
          maxLength={2000}
          value={brief}
          onChange={(event) => onBriefChange(event.target.value)}
          placeholder="What are you building, what outcome do you need, and any links or constraints?"
          className="w-full resize-y rounded-lg border border-white/18 bg-neutral-900/90 px-3.5 py-2.5 font-sans text-sm leading-relaxed text-white placeholder:text-neutral-500 focus:border-[#ff0f39] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#ff0f39]"
        />
        {errors.brief && (
          <p role="alert" className="font-sans text-xs text-rose-300">
            {errors.brief}
          </p>
        )}
      </div>
    </>
  );
}

export function FCIDialogHeader({
  titleId,
  onClose,
}: {
  readonly titleId: string;
  readonly onClose: () => void;
}) {
  return (
    <header className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-7">
      <div className="space-y-1">
        <p className="font-mono text-[11px] tracking-[0.18em] text-[#ff4d6d] uppercase">
          Project Inquiry
        </p>
        <h2
          id={titleId}
          className="font-sans text-xl font-bold tracking-[0.04em] text-white uppercase sm:text-2xl"
        >
          Scope a Project With Me
        </h2>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close inquiry modal"
        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-white/20 bg-white/[0.05] px-3 py-1.5 font-mono text-[11px] tracking-[0.14em] text-white/90 uppercase transition hover:border-[#ff0f39] hover:bg-[#ff0f39]/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
      >
        <span>Close</span>
        <span className="hidden text-white/60 sm:inline">[ESC]</span>
      </button>
    </header>
  );
}

export function FCISuccessView({
  submitMessage,
  onSendAnother,
  onClose,
}: {
  readonly submitMessage: string;
  readonly onSendAnother: () => void;
  readonly onClose: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-start justify-center gap-5 px-5 py-8 sm:px-7">
      <span className="inline-flex items-center gap-2 rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-3 py-1 font-mono text-xs tracking-[0.16em] text-emerald-200 uppercase">
        <span className="h-2 w-2 rounded-full bg-emerald-400" />
        Transmitted
      </span>

      <div className="space-y-2">
        <h3 className="font-sans text-2xl font-bold tracking-[0.04em] text-white uppercase">
          Brief Received
        </h3>
        <p className="max-w-prose font-sans text-sm leading-relaxed text-neutral-200 sm:text-[15px]">
          {submitMessage}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="button"
          onClick={onSendAnother}
          className="cursor-pointer rounded-lg border border-white/20 bg-white/[0.05] px-4 py-2 font-mono text-xs tracking-[0.14em] text-neutral-100 uppercase transition hover:border-white/45 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
        >
          Send Another Brief
        </button>
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-lg border border-[#ff0f39]/60 bg-[#ff0f39]/20 px-5 py-2 font-mono text-xs tracking-[0.14em] text-white uppercase transition hover:border-[#ff0f39] hover:bg-[#ff0f39]/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
        >
          Return to Stage
        </button>
      </div>
    </div>
  );
}

export function FCIDialogFooter({
  directEmail,
  mailtoHref,
  copyStatus,
  copyBriefStatus,
  isSubmitting,
  onCopyEmail,
  onCopyBrief,
}: {
  readonly directEmail: string;
  readonly mailtoHref: string;
  readonly copyStatus: "idle" | "copied" | "error";
  readonly copyBriefStatus: "idle" | "copied" | "error";
  readonly isSubmitting: boolean;
  readonly onCopyEmail: () => void;
  readonly onCopyBrief: () => void;
}) {
  return (
    <>
      <p className="font-sans text-xs text-neutral-300">
        Used solely to reply to your inquiry via Web3Forms.{" "}
        <Link
          href="/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#ff4d6d] underline underline-offset-4 hover:text-white"
        >
          Privacy Policy
        </Link>
        .
      </p>

      <footer className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCopyEmail}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-xs tracking-[0.1em] uppercase transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] ${
              copyStatus === "copied"
                ? "border-emerald-400/70 bg-emerald-500/15 text-emerald-100"
                : "border-white/20 bg-white/[0.05] text-neutral-100 hover:border-white/45 hover:text-white"
            }`}
          >
            {copyStatus === "copied" ? (
              <>
                <CheckIcon />
                <span>Copied</span>
              </>
            ) : (
              <span>{copyStatus === "error" ? directEmail : "Copy Email"}</span>
            )}
          </button>

          <button
            type="button"
            onClick={onCopyBrief}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-xs tracking-[0.1em] uppercase transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] ${
              copyBriefStatus === "copied"
                ? "border-emerald-400/70 bg-emerald-500/15 text-emerald-100"
                : "border-white/20 bg-white/[0.05] text-neutral-100 hover:border-white/45 hover:text-white"
            }`}
          >
            {copyBriefStatus === "copied" ? (
              <>
                <CheckIcon />
                <span>Brief Copied</span>
              </>
            ) : (
              <span>
                {copyBriefStatus === "error" ? "Copy Failed" : "Copy Brief"}
              </span>
            )}
          </button>

          <a
            href={mailtoHref}
            className="inline-flex items-center gap-1 rounded-lg border border-white/18 bg-white/[0.04] px-3.5 py-2 font-mono text-xs tracking-[0.1em] text-neutral-200 uppercase transition hover:border-white/45 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
          >
            <span>Mail App</span>
            <span aria-hidden="true">↗</span>
          </a>

          <span className="sr-only" role="status" aria-live="polite">
            {copyStatus === "copied"
              ? `Copied ${directEmail}`
              : copyBriefStatus === "copied"
                ? "Copied project brief to clipboard"
                : ""}
          </span>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#ff0f39]/75 bg-[#ff0f39]/25 px-5 py-2 font-mono text-xs font-medium tracking-[0.14em] text-white uppercase shadow-[0_0_20px_rgba(255,15,57,0.28)] transition hover:border-[#ff0f39] hover:bg-[#ff0f39]/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span>{isSubmitting ? "Sending..." : "Submit Inquiry"}</span>
          <span aria-hidden="true">→</span>
        </button>
      </footer>
    </>
  );
}
