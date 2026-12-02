"use client";

import Link from "next/link";

export interface GlobalErrorProps {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}

export default function GlobalError({ reset }: GlobalErrorProps) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-[#010101] text-[#f5f1f2] antialiased">
        <main className="flex min-h-dvh w-full flex-col items-center justify-center px-6 py-16">
          <div className="w-full max-w-md space-y-5 border border-white/15 border-l-2 border-l-[#ff0f39] bg-neutral-950 p-8">
            <p className="font-mono text-xs tracking-[0.18em] text-[#ff4d6d] uppercase">
              Error 500
            </p>
            <h1 className="font-sans text-3xl font-bold tracking-tight text-white">
              Application Error
            </h1>
            <p className="font-sans text-sm leading-relaxed text-neutral-200">
              An unexpected server or layout error occurred. Please try again or
              navigate back to the home page.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={reset}
                className="cursor-pointer border border-[#ff0f39]/70 bg-[#ff0f39]/20 px-4 py-2 font-mono text-xs tracking-[0.14em] text-white uppercase"
              >
                Reload View
              </button>
              <Link
                href="/"
                className="border border-white/20 px-4 py-2 font-mono text-xs tracking-[0.14em] text-neutral-100 uppercase"
              >
                Return Home
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
