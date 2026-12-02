export type FciCurrencyCode =
  | "USD"
  | "INR"
  | "EUR"
  | "GBP"
  | "CAD"
  | "AUD"
  | "SGD"
  | "AED"
  | "JPY"
  | "CHF"
  | "SEK"
  | "NZD";

export interface CurrencyOption {
  readonly code: FciCurrencyCode;
  readonly symbol: string;
  readonly label: string;
}

export const FCI_CURRENCIES: readonly CurrencyOption[] = [
  { code: "USD", symbol: "$", label: "USD ($)" },
  { code: "INR", symbol: "₹", label: "INR (₹)" },
  { code: "EUR", symbol: "€", label: "EUR (€)" },
  { code: "GBP", symbol: "£", label: "GBP (£)" },
  { code: "CAD", symbol: "CA$", label: "CAD (CA$)" },
  { code: "AUD", symbol: "A$", label: "AUD (A$)" },
  { code: "SGD", symbol: "S$", label: "SGD (S$)" },
  { code: "AED", symbol: "AED", label: "AED" },
  { code: "JPY", symbol: "¥", label: "JPY (¥)" },
  { code: "CHF", symbol: "CHF", label: "CHF" },
  { code: "SEK", symbol: "kr", label: "SEK (kr)" },
  { code: "NZD", symbol: "NZ$", label: "NZD (NZ$)" },
] as const;

const EXACT_TIMEZONE_CURRENCY = new Map<string, FciCurrencyCode>([
  ["Asia/Kolkata", "INR"],
  ["Asia/Calcutta", "INR"],
  ["Europe/London", "GBP"],
  ["Europe/Belfast", "GBP"],
  ["Europe/Zurich", "CHF"],
  ["Europe/Stockholm", "SEK"],
  ["Asia/Tokyo", "JPY"],
  ["Asia/Singapore", "SGD"],
  ["Asia/Dubai", "AED"],
  ["Pacific/Auckland", "NZD"],
  ["Pacific/Chatham", "NZD"],
  ["America/Toronto", "CAD"],
  ["America/Vancouver", "CAD"],
  ["America/Edmonton", "CAD"],
  ["America/Winnipeg", "CAD"],
  ["America/Halifax", "CAD"],
  ["America/St_Johns", "CAD"],
  ["America/Regina", "CAD"],
  ["America/Montreal", "CAD"],
]);

/**
 * Auto-detects a visitor's likely currency from their browser IANA timezone.
 * Falls back to `USD` if the timezone is unavailable or unmapped.
 */
export function detectCurrencyFromTimezone(explicitTimeZone?: string): FciCurrencyCode {
  let timeZone = explicitTimeZone;
  if (!timeZone && typeof Intl !== "undefined") {
    try {
      timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch (error) {
      void error;
      return "USD";
    }
  }

  if (!timeZone) return "USD";

  const exactMatch = EXACT_TIMEZONE_CURRENCY.get(timeZone);
  if (exactMatch) return exactMatch;

  if (timeZone.startsWith("Australia/")) return "AUD";
  if (timeZone.startsWith("Europe/")) return "EUR";
  if (timeZone.startsWith("America/")) return "USD";

  return "USD";
}

export function formatBudgetSelection(params: {
  readonly currency: FciCurrencyCode;
  readonly min: string;
  readonly max: string;
  readonly isLetUsScope: boolean;
}): string {
  const { currency, min, max, isLetUsScope } = params;
  if (isLetUsScope) {
    return `Let's scope (${currency})`;
  }

  const trimmedMin = min.trim();
  const trimmedMax = max.trim();
  if (trimmedMin && trimmedMax) {
    return `${currency} ${trimmedMin} – ${trimmedMax}`;
  }
  if (trimmedMin) {
    return `${currency} ${trimmedMin}+`;
  }
  if (trimmedMax) {
    return `Up to ${currency} ${trimmedMax}`;
  }
  return `Let's scope (${currency})`;
}

export function validateBudgetRange(params: {
  readonly min: string;
  readonly max: string;
  readonly isLetUsScope: boolean;
}): string | undefined {
  if (params.isLetUsScope) return undefined;

  const trimmedMin = params.min.trim();
  const trimmedMax = params.max.trim();

  if (!trimmedMin && !trimmedMax) {
    return "Enter a min/max budget or select Let's scope.";
  }

  const minVal = trimmedMin ? Number(trimmedMin) : null;
  const maxVal = trimmedMax ? Number(trimmedMax) : null;

  if (
    (minVal !== null && (!Number.isFinite(minVal) || minVal < 0)) ||
    (maxVal !== null && (!Number.isFinite(maxVal) || maxVal < 0))
  ) {
    return "Budget values must be valid positive numbers.";
  }

  if (minVal !== null && maxVal !== null && minVal > maxVal) {
    return "Minimum budget cannot exceed maximum budget.";
  }

  return undefined;
}
