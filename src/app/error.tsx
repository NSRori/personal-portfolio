"use client";

import Link from "next/link";
import { useEffect } from "react";

export interface ErrorPageProps {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error("Application error boundary caught:", error.digest ?? "unknown");
  }, [error]);

  return (
    <main className="relative z-10 flex min-h-dvh w-full flex-col items-center justify-center px-6 py-16 text-center">
      <div className="w-full max-w-md space-y-5 border border-white/15 border-l-2 border-l-[#ff0f39] bg-neutral-950/92 p-8 text-left shadow-[0_24px_70px_rgba(0,0,0,0.9)]">
        <p className="font-mono text-xs tracking-[0.18em] text-[#ff4d6d] uppercase">
          Unexpected Error
        </p>
        <h1 className="font-sans text-3xl font-bold tracking-tight text-white">
          Something Went Wrong
        </h1>
        <p className="font-sans text-sm leading-relaxed text-neutral-200">
          A rendering error occurred while loading this view. You can retry or
          return to the main stage.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="cursor-pointer border border-[#ff0f39]/70 bg-[#ff0f39]/20 px-4 py-2 font-mono text-xs tracking-[0.14em] text-white uppercase transition hover:border-[#ff0f39] hover:bg-[#ff0f39]/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 border border-white/20 bg-white/[0.05] px-4 py-2 font-mono text-xs tracking-[0.14em] text-neutral-100 uppercase transition hover:border-white/45 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
          >
            Return Home
          </Link>
        </div>
      </div>
    </main>
  );
}
