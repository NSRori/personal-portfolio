"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { motion } from "motion/react";
import { FCIBudgetField } from "@/components/FCIBudgetField";
import {
  FCIContactFields,
  FCIDialogFooter,
  FCIDialogHeader,
  FCISuccessView,
} from "@/components/FCIDialogParts";
import {
  FCI_SERVICE_OPTIONS,
  FCI_TIMELINE_OPTIONS,
  type FciServiceType,
} from "@/data/portfolio";
import {
  detectCurrencyFromTimezone,
  formatBudgetSelection,
  type FciCurrencyCode,
} from "@/lib/currency";
import {
  buildMailtoHref,
  buildSerializedBrief,
  submitFciInquiry,
  validateInquiryFields,
  type FciFieldErrors,
} from "@/lib/fci";

const SUBMIT_COOLDOWN_MS = 10_000;

export interface FCIDialogProps {
  readonly initialService: FciServiceType;
  readonly directEmail: string;
  readonly shouldReduceMotion: boolean;
  readonly onClose: () => void;
}

export function FCIDialog({
  initialService,
  directEmail,
  shouldReduceMotion,
  onClose,
}: FCIDialogProps) {
  const titleId = useId();
  const nameInputRef = useRef<HTMLInputElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const copyBriefTimerRef = useRef<number | null>(null);
  const lastSubmittedAtRef = useRef<number>(0);

  const [serviceType, setServiceType] =
    useState<FciServiceType>(initialService);
  const [timeline, setTimeline] = useState<string>(FCI_TIMELINE_OPTIONS[0]);
  const [currency, setCurrency] = useState<FciCurrencyCode>(() =>
    detectCurrencyFromTimezone(),
  );
  const [minBudget, setMinBudget] = useState("");
  const [maxBudget, setMaxBudget] = useState("");
  const [isLetUsScope, setIsLetUsScope] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [brief, setBrief] = useState("");
  const [botcheck, setBotcheck] = useState(false);

  const [errors, setErrors] = useState<FciFieldErrors>({});
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [submitMessage, setSubmitMessage] = useState("");
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle",
  );
  const [copyBriefStatus, setCopyBriefStatus] = useState<
    "idle" | "copied" | "error"
  >("idle");

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      nameInputRef.current?.focus();
    });
    return () => {
      window.cancelAnimationFrame(frame);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      if (copyBriefTimerRef.current !== null) {
        window.clearTimeout(copyBriefTimerRef.current);
      }
    };
  }, []);

  const formattedBudget = useMemo(
    () =>
      formatBudgetSelection({
        currency,
        min: minBudget,
        max: maxBudget,
        isLetUsScope,
      }),
    [currency, minBudget, maxBudget, isLetUsScope],
  );

  const serializedBrief = useMemo(
    () =>
      buildSerializedBrief({
        serviceType,
        timeline,
        budget: formattedBudget,
        name,
        email,
        brief,
      }),
    [serviceType, timeline, formattedBudget, name, email, brief],
  );

  const mailtoHref = useMemo(
    () =>
      buildMailtoHref({
        directEmail,
        serviceType,
        name,
        serializedBrief,
      }),
    [directEmail, serviceType, name, serializedBrief],
  );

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
    } catch (error) {
      void error;
      setCopyStatus("error");
    }

    copyTimerRef.current = window.setTimeout(() => {
      setCopyStatus("idle");
    }, 2400);
  };

  const handleCopyBrief = async () => {
    if (copyBriefTimerRef.current !== null) {
      window.clearTimeout(copyBriefTimerRef.current);
    }

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(serializedBrief);
        setCopyBriefStatus("copied");
      } else {
        setCopyBriefStatus("error");
      }
    } catch (error) {
      void error;
      setCopyBriefStatus("error");
    }

    copyBriefTimerRef.current = window.setTimeout(() => {
      setCopyBriefStatus("idle");
    }, 2400);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (botcheck) {
      setSubmitStatus("success");
      setSubmitMessage("Inquiry received.");
      return;
    }

    const now = Date.now();
    if (now - lastSubmittedAtRef.current < SUBMIT_COOLDOWN_MS) {
      setSubmitStatus("error");
      setSubmitMessage(
        "Please wait a few seconds before sending another inquiry.",
      );
      return;
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedBrief = brief.trim();

    const validationErrors = validateInquiryFields({
      name: trimmedName,
      email: trimmedEmail,
      brief: trimmedBrief,
      minBudget,
      maxBudget,
      isLetUsScope,
    });

    if (
      validationErrors.budget ||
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
        "Inquiry relay key is unavailable in this environment. Use Copy Brief, Open in Email, or Copy Email below.",
      );
      return;
    }

    setErrors({});
    setSubmitStatus("submitting");
    setSubmitMessage("");

    try {
      const result = await submitFciInquiry({
        accessKey,
        name: trimmedName,
        email: trimmedEmail,
        serviceType,
        timeline,
        currency,
        budget: formattedBudget,
        brief: trimmedBrief,
      });

      if (!result.ok) {
        setSubmitStatus("error");
        setSubmitMessage(
          `${result.message} Use Copy Brief or Open in Email below to send directly.`,
        );
        return;
      }

      lastSubmittedAtRef.current = Date.now();
      setSubmitStatus("success");
      setSubmitMessage(
        "Brief transmitted. I typically respond within 24 hours.",
      );
      setName("");
      setEmail("");
      setBrief("");
      setMinBudget("");
      setMaxBudget("");
      setIsLetUsScope(true);
    } catch (error) {
      const reason =
        error instanceof Error ? error.message : "Network request failed";
      setSubmitStatus("error");
      setSubmitMessage(
        `Delivery failed (${reason}). Use Copy Brief or Open in Email below to send directly.`,
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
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
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-rose-100/80 to-transparent"
        />

        <FCIDialogHeader titleId={titleId} onClose={onClose} />

        {submitStatus === "success" ? (
          <FCISuccessView
            submitMessage={submitMessage}
            onSendAnother={() => {
              setSubmitStatus("idle");
              setSubmitMessage("");
            }}
            onClose={onClose}
          />
        ) : (
          <form
            onSubmit={(event) => void handleSubmit(event)}
            noValidate
            className="case-study-scroll flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7"
          >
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

            <fieldset className="space-y-2">
              <legend className="font-mono text-[11px] tracking-[0.16em] text-neutral-200 uppercase">
                Project Type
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
                      className={`cursor-pointer rounded-lg border px-3.5 py-1.5 font-sans text-xs font-medium tracking-[0.03em] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] sm:text-[13px] ${
                        active
                          ? "border-[#ff0f39] bg-[#ff0f39]/22 text-white shadow-[0_0_14px_rgba(255,15,57,0.28)]"
                          : "border-white/18 bg-white/[0.03] text-neutral-200 hover:border-white/38 hover:text-white"
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <fieldset className="space-y-2">
                <legend className="font-mono text-[11px] tracking-[0.16em] text-neutral-200 uppercase">
                  Preferred Timeline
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
                            : "border-white/18 bg-white/[0.03] text-neutral-200 hover:border-white/38 hover:text-white"
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <FCIBudgetField
                currency={currency}
                minBudget={minBudget}
                maxBudget={maxBudget}
                isLetUsScope={isLetUsScope}
                error={errors.budget}
                onCurrencyChange={setCurrency}
                onMinChange={(value) => {
                  setIsLetUsScope(false);
                  setMinBudget(value);
                  if (errors.budget) {
                    setErrors((prev) => ({ ...prev, budget: undefined }));
                  }
                }}
                onMaxChange={(value) => {
                  setIsLetUsScope(false);
                  setMaxBudget(value);
                  if (errors.budget) {
                    setErrors((prev) => ({ ...prev, budget: undefined }));
                  }
                }}
                onEnableScope={() => {
                  setIsLetUsScope(true);
                  setMinBudget("");
                  setMaxBudget("");
                  if (errors.budget) {
                    setErrors((prev) => ({ ...prev, budget: undefined }));
                  }
                }}
                onDisableScope={() => setIsLetUsScope(false)}
              />
            </div>

            <FCIContactFields
              nameInputRef={nameInputRef}
              name={name}
              email={email}
              brief={brief}
              errors={errors}
              onNameChange={(value) => {
                setName(value);
                if (errors.name) {
                  setErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
              onEmailChange={(value) => {
                setEmail(value);
                if (errors.email) {
                  setErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              onBriefChange={(value) => {
                setBrief(value);
                if (errors.brief) {
                  setErrors((prev) => ({ ...prev, brief: undefined }));
                }
              }}
            />

            {submitStatus === "error" && submitMessage && (
              <div
                role="alert"
                className="space-y-2 rounded-lg border border-amber-400/45 bg-amber-500/10 px-3.5 py-2.5 font-sans text-xs leading-relaxed text-amber-100"
              >
                <p>{submitMessage}</p>
                <a
                  href={mailtoHref}
                  className="inline-flex items-center gap-1 font-mono text-[11px] tracking-[0.1em] text-white underline underline-offset-4 hover:text-rose-200"
                >
                  <span>Open in Email App</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            )}

            <FCIDialogFooter
              directEmail={directEmail}
              mailtoHref={mailtoHref}
              copyStatus={copyStatus}
              copyBriefStatus={copyBriefStatus}
              isSubmitting={submitStatus === "submitting"}
              onCopyEmail={() => void handleCopyEmail()}
              onCopyBrief={() => void handleCopyBrief()}
            />
          </form>
        )}
      </motion.section>
    </div>
  );
}
