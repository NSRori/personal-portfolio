"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  FCI_BUDGET_OPTIONS,
  FCI_SERVICE_OPTIONS,
  FCI_TIMELINE_OPTIONS,
  type FciServiceType,
} from "@/data/portfolio";

export interface FCIModalProps {
  readonly isOpen: boolean;
  readonly initialService: FciServiceType;
  readonly directEmail: string;
  readonly forceReducedMotion?: boolean;
  readonly onClose: () => void;
}

interface FieldErrors {
  readonly name?: string;
  readonly email?: string;
  readonly brief?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

function validateInquiryFields(fields: {
  readonly name: string;
  readonly email: string;
  readonly brief: string;
}): FieldErrors {
  const errors: { name?: string; email?: string; brief?: string } = {};

  if (fields.name.length < 2) {
    errors.name = "Please enter your name (at least 2 characters).";
  } else if (fields.name.length > 100) {
    errors.name = "Name must be 100 characters or fewer.";
  }

  if (!EMAIL_PATTERN.test(fields.email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (fields.brief.length < 10) {
    errors.brief = "Share at least 10 characters about your project or goal.";
  } else if (fields.brief.length > 2000) {
    errors.brief = "Project brief must be 2000 characters or fewer.";
  }

  return errors;
}

/**
 * Frictionless Client Inquiry (FCI) modal powered client-side via Web3Forms
 * (`Accept: application/json`, hidden `botcheck` honeypot) with direct `Copy Email`.
 */
export function FCIModal({
  isOpen,
  initialService,
  directEmail,
  forceReducedMotion = false,
  onClose,
}: FCIModalProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const shouldReduceMotion = prefersReducedMotion || forceReducedMotion;

  return (
    <AnimatePresence>
      {isOpen && (
        <FCIDialog
          key={initialService}
          initialService={initialService}
          directEmail={directEmail}
          shouldReduceMotion={shouldReduceMotion}
          onClose={onClose}
        />
      )}
    </AnimatePresence>
  );
}

function FCIDialog({
  initialService,
  directEmail,
  shouldReduceMotion,
  onClose,
}: {
  readonly initialService: FciServiceType;
  readonly directEmail: string;
  readonly shouldReduceMotion: boolean;
  readonly onClose: () => void;
}) {
  const titleId = useId();
  const nameInputRef = useRef<HTMLInputElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  const [serviceType, setServiceType] =
    useState<FciServiceType>(initialService);
  const [timeline, setTimeline] = useState<string>(FCI_TIMELINE_OPTIONS[0]);
  const [budget, setBudget] = useState<string>(FCI_BUDGET_OPTIONS[3]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [brief, setBrief] = useState("");
  const [botcheck, setBotcheck] = useState(false);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [submitMessage, setSubmitMessage] = useState("");
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle",
  );

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      nameInputRef.current?.focus();
    });
    return () => {
      window.cancelAnimationFrame(frame);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(directEmail);
        setCopyStatus("copied");
      } else {
        setCopyStatus("error");
      }
    } catch {
      setCopyStatus("error");
    }

    copyTimerRef.current = window.setTimeout(() => {
      setCopyStatus("idle");
    }, 2400);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Honeypot triggered: silently mimic completion without sending.
    if (botcheck) {
      setSubmitStatus("success");
      setSubmitMessage("Inquiry received.");
      return;
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedBrief = brief.trim();

    const validationErrors = validateInquiryFields({
      name: trimmedName,
      email: trimmedEmail,
      brief: trimmedBrief,
    });

    if (
      validationErrors.name ||
      validationErrors.email ||
      validationErrors.brief
    ) {
      setErrors(validationErrors);
      return;
    }

    const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY?.trim();
    if (!accessKey) {
      setSubmitStatus("error");
      setSubmitMessage(
        "Inquiry relay key is unavailable in this environment. Use Copy Email below to reach me directly.",
      );
      return;
    }

    setErrors({});
    setSubmitStatus("submitting");
    setSubmitMessage("");

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `[NSR Inquiry] ${serviceType} — ${trimmedName}`,
          from_name: `${trimmedName} via NSR Portfolio`,
          name: trimmedName,
          email: trimmedEmail,
          project_type: serviceType,
          timeline,
          budget,
          message: trimmedBrief,
          botcheck: false,
        }),
      });

      const payload: unknown = await response.json();
      const parsed =
        typeof payload === "object" && payload !== null
          ? (payload as { readonly success?: unknown; readonly message?: unknown })
          : null;

      if (!response.ok || parsed?.success !== true) {
        const apiError =
          typeof parsed?.message === "string" && parsed.message.trim()
            ? parsed.message.trim()
            : "Could not deliver inquiry right now.";
        setSubmitStatus("error");
        setSubmitMessage(
          `${apiError} You can also use Copy Email below to send directly.`,
        );
        return;
      }

      setSubmitStatus("success");
      setSubmitMessage(
        "Brief transmitted. I typically respond within 24 hours.",
      );
      setName("");
      setEmail("");
      setBrief("");
    } catch (error) {
      const reason =
        error instanceof Error ? error.message : "Network request failed";
      setSubmitStatus("error");
      setSubmitMessage(
        `Delivery failed (${reason}). Please use Copy Email below to message me directly.`,
      );
    }
  };

  const handleResetSuccess = () => {
    setSubmitStatus("idle");
    setSubmitMessage("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      {/* Backdrop (no backdrop-blur for 60fps iGPU budget) */}
      <motion.div
        key="fci-backdrop"
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: shouldReduceMotion ? 0.01 : 0.18 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/82"
      />

      <motion.section
        key="fci-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={
          shouldReduceMotion
            ? { opacity: 0 }
            : { opacity: 0, y: 16, scale: 0.97 }
        }
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={
          shouldReduceMotion
            ? { opacity: 0 }
            : { opacity: 0, y: 10, scale: 0.98 }
        }
        transition={
          shouldReduceMotion
            ? { duration: 0.01 }
            : { type: "spring", stiffness: 320, damping: 28, mass: 0.85 }
        }
        className="relative z-10 flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#ff0f39]/55 bg-gradient-to-br from-[#190409]/98 via-neutral-950/98 to-neutral-950/99 shadow-[0_24px_75px_rgba(0,0,0,0.94),0_0_40px_rgba(255,15,57,0.18)]"
      >
        {/* 1px top specular highlight */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-rose-100/80 to-transparent"
        />

        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-7">
          <div className="space-y-1">
            <p className="font-mono text-[11px] tracking-[0.2em] text-[#ff4d6d] uppercase">
              FCI {"//"} Frictionless Client Inquiry
            </p>
            <h2
              id={titleId}
              className="font-heading text-xl font-bold tracking-[0.08em] text-white uppercase sm:text-2xl"
            >
              Scope a Project With NSR
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close inquiry modal"
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.05] px-3 py-1.5 font-mono text-[11px] tracking-[0.14em] text-white/90 uppercase transition hover:border-[#ff0f39] hover:bg-[#ff0f39]/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
          >
            <span>Close</span>
            <span className="hidden text-white/50 sm:inline">[ESC]</span>
          </button>
        </header>

        {submitStatus === "success" ? (
          <div className="flex flex-1 flex-col items-start justify-center gap-5 px-5 py-8 sm:px-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-3 py-1 font-mono text-xs tracking-[0.16em] text-emerald-200 uppercase">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Transmitted
            </span>

            <div className="space-y-2">
              <h3 className="font-heading text-2xl font-bold tracking-[0.06em] text-white uppercase">
                Brief Received
              </h3>
              <p className="max-w-prose font-sans text-sm leading-relaxed text-neutral-200 sm:text-[15px]">
                {submitMessage}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleResetSuccess}
                className="cursor-pointer rounded-full border border-white/20 bg-white/[0.05] px-4 py-2 font-mono text-xs tracking-[0.14em] text-neutral-100 uppercase transition hover:border-white/45 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
              >
                Send Another Brief
              </button>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-full border border-[#ff0f39]/60 bg-[#ff0f39]/20 px-5 py-2 font-mono text-xs tracking-[0.14em] text-white uppercase transition hover:border-[#ff0f39] hover:bg-[#ff0f39]/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
              >
                Return to Stage
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(event) => void handleSubmit(event)}
            noValidate
            className="case-study-scroll flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7"
          >
            {/* Hidden Web3Forms Honeypot Field */}
            <input
              type="checkbox"
              name="botcheck"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              checked={botcheck}
              onChange={(event) => setBotcheck(event.target.checked)}
              className="hidden"
            />

            {/* Project Type Selector */}
            <fieldset className="space-y-2">
              <legend className="font-mono text-[11px] tracking-[0.18em] text-neutral-300 uppercase">
                01 {"//"} Project Type
              </legend>
              <div className="flex flex-wrap gap-2">
                {FCI_SERVICE_OPTIONS.map((option) => {
                  const active = serviceType === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setServiceType(option)}
                      aria-pressed={active}
                      className={`cursor-pointer rounded-full border px-3.5 py-1.5 font-sans text-xs font-medium tracking-[0.04em] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] sm:text-[13px] ${
                        active
                          ? "border-[#ff0f39] bg-[#ff0f39]/22 text-white shadow-[0_0_14px_rgba(255,15,57,0.28)]"
                          : "border-white/15 bg-white/[0.03] text-neutral-200 hover:border-white/35 hover:text-white"
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Timeline & Budget Pills */}
            <div className="grid gap-4 sm:grid-cols-2">
              <fieldset className="space-y-2">
                <legend className="font-mono text-[11px] tracking-[0.18em] text-neutral-300 uppercase">
                  02 {"//"} Timeline
                </legend>
                <div className="flex flex-wrap gap-1.5">
                  {FCI_TIMELINE_OPTIONS.map((option) => {
                    const active = timeline === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setTimeline(option)}
                        aria-pressed={active}
                        className={`cursor-pointer rounded-md border px-2.5 py-1 font-mono text-[11px] tracking-[0.06em] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] ${
                          active
                            ? "border-[#ff0f39]/80 bg-[#ff0f39]/20 text-white"
                            : "border-white/15 bg-white/[0.03] text-neutral-300 hover:border-white/35 hover:text-white"
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="space-y-2">
                <legend className="font-mono text-[11px] tracking-[0.18em] text-neutral-300 uppercase">
                  03 {"//"} Budget Range
                </legend>
                <div className="flex flex-wrap gap-1.5">
                  {FCI_BUDGET_OPTIONS.map((option) => {
                    const active = budget === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setBudget(option)}
                        aria-pressed={active}
                        className={`cursor-pointer rounded-md border px-2.5 py-1 font-mono text-[11px] tracking-[0.06em] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] ${
                          active
                            ? "border-[#ff0f39]/80 bg-[#ff0f39]/20 text-white"
                            : "border-white/15 bg-white/[0.03] text-neutral-300 hover:border-white/35 hover:text-white"
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </div>

            {/* Client Name & Email */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="fci-name"
                  className="block font-mono text-[11px] tracking-[0.18em] text-neutral-300 uppercase"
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
                  onChange={(event) => {
                    setName(event.target.value);
                    if (errors.name) {
                      setErrors((prev) => ({ ...prev, name: undefined }));
                    }
                  }}
                  placeholder="Alex Rivera"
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
                  className="block font-mono text-[11px] tracking-[0.18em] text-neutral-300 uppercase"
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
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (errors.email) {
                      setErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  placeholder="alex@company.com"
                  className="w-full rounded-lg border border-white/18 bg-neutral-900/90 px-3.5 py-2.5 font-sans text-sm text-white placeholder:text-neutral-500 focus:border-[#ff0f39] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#ff0f39]"
                />
                {errors.email && (
                  <p role="alert" className="font-sans text-xs text-rose-300">
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            {/* Project Brief */}
            <div className="space-y-1.5">
              <label
                htmlFor="fci-brief"
                className="block font-mono text-[11px] tracking-[0.18em] text-neutral-300 uppercase"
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
                onChange={(event) => {
                  setBrief(event.target.value);
                  if (errors.brief) {
                    setErrors((prev) => ({ ...prev, brief: undefined }));
                  }
                }}
                placeholder="What are you building, what outcome do you need, and any links or constraints?"
                className="w-full resize-y rounded-lg border border-white/18 bg-neutral-900/90 px-3.5 py-2.5 font-sans text-sm leading-relaxed text-white placeholder:text-neutral-500 focus:border-[#ff0f39] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#ff0f39]"
              />
              {errors.brief && (
                <p role="alert" className="font-sans text-xs text-rose-300">
                  {errors.brief}
                </p>
              )}
            </div>

            {submitStatus === "error" && submitMessage && (
              <div
                role="alert"
                className="rounded-lg border border-amber-400/45 bg-amber-500/10 px-3.5 py-2.5 font-sans text-xs leading-relaxed text-amber-100"
              >
                {submitMessage}
              </div>
            )}

            {/* Bottom Action Row: Copy Email directly beside Submit Inquiry */}
            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyEmail()}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 font-mono text-xs tracking-[0.12em] uppercase transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] ${
                    copyStatus === "copied"
                      ? "border-emerald-400/70 bg-emerald-500/15 text-emerald-100"
                      : "border-white/20 bg-white/[0.05] text-neutral-100 hover:border-white/45 hover:text-white"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full ${
                      copyStatus === "copied"
                        ? "bg-emerald-400"
                        : "bg-[#ff0f39]"
                    }`}
                  />
                  <span>
                    {copyStatus === "copied"
                      ? "✓ Copied!"
                      : copyStatus === "error"
                        ? directEmail
                        : "Copy Email"}
                  </span>
                </button>

                <span className="sr-only" role="status" aria-live="polite">
                  {copyStatus === "copied"
                    ? `Copied ${directEmail}`
                    : copyStatus === "error"
                      ? `Copy unavailable. Email is ${directEmail}`
                      : ""}
                </span>
              </div>

              <button
                type="submit"
                disabled={submitStatus === "submitting"}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#ff0f39]/75 bg-[#ff0f39]/25 px-5 py-2 font-mono text-xs font-medium tracking-[0.14em] text-white uppercase shadow-[0_0_20px_rgba(255,15,57,0.28)] transition hover:border-[#ff0f39] hover:bg-[#ff0f39]/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>
                  {submitStatus === "submitting"
                    ? "Sending..."
                    : "Submit Inquiry"}
                </span>
                <span aria-hidden="true">→</span>
              </button>
            </footer>
          </form>
        )}
      </motion.section>
    </div>
  );
}
