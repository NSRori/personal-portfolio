"use client";

import { FCI_CURRENCIES, type FciCurrencyCode } from "@/lib/currency";

export interface FCIBudgetFieldProps {
  readonly currency: FciCurrencyCode;
  readonly minBudget: string;
  readonly maxBudget: string;
  readonly isLetUsScope: boolean;
  readonly error?: string;
  readonly onCurrencyChange: (currency: FciCurrencyCode) => void;
  readonly onMinChange: (value: string) => void;
  readonly onMaxChange: (value: string) => void;
  readonly onEnableScope: () => void;
  readonly onDisableScope: () => void;
}

export function FCIBudgetField({
  currency,
  minBudget,
  maxBudget,
  isLetUsScope,
  error,
  onCurrencyChange,
  onMinChange,
  onMaxChange,
  onEnableScope,
  onDisableScope,
}: FCIBudgetFieldProps) {
  return (
    <fieldset className="space-y-2">
      <legend className="font-mono text-[11px] tracking-[0.16em] text-neutral-200 uppercase">
        Budget Range
      </legend>

      <div className="flex items-center gap-2">
        <label htmlFor="fci-currency" className="sr-only">
          Currency
        </label>
        <select
          id="fci-currency"
          value={currency}
          onChange={(event) =>
            onCurrencyChange(event.target.value as FciCurrencyCode)
          }
          className="h-9 shrink-0 cursor-pointer rounded-lg border border-white/18 bg-neutral-900/95 px-2.5 font-mono text-xs text-white focus:border-[#ff0f39] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#ff0f39]"
        >
          {FCI_CURRENCIES.map((item) => (
            <option key={item.code} value={item.code}>
              {item.label}
            </option>
          ))}
        </select>

        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <label htmlFor="fci-budget-min" className="sr-only">
            Minimum budget
          </label>
          <input
            id="fci-budget-min"
            type="number"
            min={0}
            inputMode="numeric"
            value={minBudget}
            onFocus={onDisableScope}
            onChange={(event) => onMinChange(event.target.value)}
            placeholder="Min"
            aria-label="Minimum budget"
            className={`h-9 w-full min-w-0 rounded-lg border px-2.5 font-mono text-xs tabular-nums focus:border-[#ff0f39] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#ff0f39] ${
              isLetUsScope
                ? "border-white/12 bg-neutral-900/50 text-neutral-400 placeholder:text-neutral-500"
                : "border-white/20 bg-neutral-900/90 text-white placeholder:text-neutral-500"
            }`}
          />
          <span aria-hidden="true" className="font-mono text-xs text-neutral-400">
            -
          </span>
          <label htmlFor="fci-budget-max" className="sr-only">
            Maximum budget
          </label>
          <input
            id="fci-budget-max"
            type="number"
            min={0}
            inputMode="numeric"
            value={maxBudget}
            onFocus={onDisableScope}
            onChange={(event) => onMaxChange(event.target.value)}
            placeholder="Max"
            aria-label="Maximum budget"
            className={`h-9 w-full min-w-0 rounded-lg border px-2.5 font-mono text-xs tabular-nums focus:border-[#ff0f39] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#ff0f39] ${
              isLetUsScope
                ? "border-white/12 bg-neutral-900/50 text-neutral-400 placeholder:text-neutral-500"
                : "border-white/20 bg-neutral-900/90 text-white placeholder:text-neutral-500"
            }`}
          />
        </div>
      </div>

      <button
        type="button"
        aria-pressed={isLetUsScope}
        onClick={onEnableScope}
        className={`w-full cursor-pointer rounded-md border px-3 py-1.5 text-center font-mono text-[11px] tracking-[0.08em] uppercase transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] ${
          isLetUsScope
            ? "border-[#ff0f39]/80 bg-[#ff0f39]/20 text-white"
            : "border-white/18 bg-white/[0.03] text-neutral-200 hover:border-white/38 hover:text-white"
        }`}
      >
        Let&apos;s scope
      </button>

      {error && (
        <p role="alert" className="font-sans text-xs text-rose-300">
          {error}
        </p>
      )}
    </fieldset>
  );
}
