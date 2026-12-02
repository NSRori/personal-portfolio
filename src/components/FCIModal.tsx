"use client";

import { AnimatePresence, useReducedMotion } from "motion/react";
import { FCIDialog } from "@/components/FCIDialog";
import type { FciServiceType } from "@/data/portfolio";

export interface FCIModalProps {
  readonly isOpen: boolean;
  readonly initialService: FciServiceType;
  readonly directEmail: string;
  readonly forceReducedMotion?: boolean;
  readonly onClose: () => void;
}

/**
 * Project inquiry modal powered client-side via Web3Forms
 * (`Accept: application/json`, hidden `botcheck` honeypot) with `Copy Email`,
 * `Copy Brief`, and `mailto:` fallback.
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
