import type { FciServiceType } from "@/data/portfolio";
import { validateBudgetRange, type FciCurrencyCode } from "@/lib/currency";

const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

export interface FciFieldErrors {
  readonly budget?: string;
  readonly name?: string;
  readonly email?: string;
  readonly brief?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateInquiryFields(fields: {
  readonly name: string;
  readonly email: string;
  readonly brief: string;
  readonly minBudget: string;
  readonly maxBudget: string;
  readonly isLetUsScope: boolean;
}): FciFieldErrors {
  const errors: {
    budget?: string;
    name?: string;
    email?: string;
    brief?: string;
  } = {};

  const budgetError = validateBudgetRange({
    min: fields.minBudget,
    max: fields.maxBudget,
    isLetUsScope: fields.isLetUsScope,
  });
  if (budgetError) {
    errors.budget = budgetError;
  }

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

export function buildSerializedBrief(params: {
  readonly serviceType: FciServiceType;
  readonly timeline: string;
  readonly budget: string;
  readonly name: string;
  readonly email: string;
  readonly brief: string;
}): string {
  const lines = [
    `Project Type: ${params.serviceType}`,
    `Preferred Timeline: ${params.timeline}`,
    `Budget Range: ${params.budget}`,
    params.name.trim() ? `Name: ${params.name.trim()}` : null,
    params.email.trim() ? `Email: ${params.email.trim()}` : null,
    "",
    "Project Brief:",
    params.brief.trim() || "(Brief pending)",
  ].filter((line): line is string => line !== null);

  return lines.join("\n");
}

export function buildMailtoHref(params: {
  readonly directEmail: string;
  readonly serviceType: FciServiceType;
  readonly name: string;
  readonly serializedBrief: string;
}): string {
  const subject = encodeURIComponent(
    `[Project Inquiry] ${params.serviceType}${params.name.trim() ? ` - ${params.name.trim()}` : ""}`,
  );
  const body = encodeURIComponent(params.serializedBrief);
  return `mailto:${params.directEmail}?subject=${subject}&body=${body}`;
}

export async function submitFciInquiry(params: {
  readonly accessKey: string;
  readonly name: string;
  readonly email: string;
  readonly serviceType: FciServiceType;
  readonly timeline: string;
  readonly currency: FciCurrencyCode;
  readonly budget: string;
  readonly brief: string;
}): Promise<{ readonly ok: true } | { readonly ok: false; readonly message: string }> {
  const response = await fetch(WEB3FORMS_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      access_key: params.accessKey,
      subject: `[NSR Inquiry] ${params.serviceType} - ${params.name}`,
      from_name: `${params.name} via NSR Portfolio`,
      name: params.name,
      email: params.email,
      project_type: params.serviceType,
      timeline: params.timeline,
      currency: params.currency,
      budget: params.budget,
      message: params.brief,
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
    return { ok: false, message: apiError };
  }

  return { ok: true };
}
