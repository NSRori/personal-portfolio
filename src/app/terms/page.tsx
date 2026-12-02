import type { Metadata } from "next";
import Link from "next/link";
import { DEFAULT_PROFILE } from "@/data/portfolio";

export const metadata: Metadata = {
  title: "Terms of Service | NSR",
  description:
    "Terms governing portfolio content, project inquiries, and freelance engagements with Navneet Skanda R.",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
  return (
    <main className="relative z-10 mx-auto flex min-h-dvh w-full max-w-3xl flex-col justify-center px-6 py-14">
      <article className="space-y-6 border border-white/15 border-l-2 border-l-[#ff0f39] bg-neutral-950/92 p-6 sm:p-10">
        <header className="space-y-2 border-b border-white/10 pb-5">
          <p className="font-mono text-xs tracking-[0.16em] text-[#ff4d6d] uppercase">
            Legal &amp; Terms
          </p>
          <h1 className="font-sans text-3xl font-bold tracking-tight text-white">
            Terms of Service
          </h1>
          <p className="font-mono text-xs text-neutral-300">
            Last updated: December 2, 2026
          </p>
        </header>

        <section className="space-y-4 font-sans text-sm leading-relaxed text-neutral-200 sm:text-base">
          <div>
            <h2 className="mb-1 font-sans text-base font-semibold text-white">
              1. Portfolio Content
            </h2>
            <p>
              All custom design assets, brand marks, copy, and source previews
              displayed on this site belong to Navneet Skanda R unless noted
              otherwise. Open-source repositories linked from project cards are
              governed by their respective repository licenses.
            </p>
          </div>

          <div>
            <h2 className="mb-1 font-sans text-base font-semibold text-white">
              2. Project Inquiries &amp; Estimates
            </h2>
            <p>
              Submitting an inquiry brief through the site starts a scoping
              conversation and does not create a binding contract or payment
              obligation. Any timeline, budget range, and deliverable schedule
              are finalized in a written specification agreed upon by both
              parties before work begins.
            </p>
          </div>

          <div>
            <h2 className="mb-1 font-sans text-base font-semibold text-white">
              3. Acceptable Use &amp; Contact
            </h2>
            <p>
              Automated abuse, spam submissions, or unauthorized probing of
              linked form relays is prohibited. For questions regarding these
              terms, email{" "}
              <a
                href={`mailto:${DEFAULT_PROFILE.directEmail}`}
                className="text-[#ff4d6d] underline underline-offset-4 hover:text-white"
              >
                {DEFAULT_PROFILE.directEmail}
              </a>
              .
            </p>
          </div>
        </section>

        <footer className="border-t border-white/10 pt-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 border border-white/20 bg-white/[0.05] px-4 py-2 font-mono text-xs tracking-[0.14em] text-white uppercase transition hover:border-[#ff0f39] hover:bg-[#ff0f39]/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
          >
            <span aria-hidden="true">←</span>
            <span>Back to Portfolio</span>
          </Link>
        </footer>
      </article>
    </main>
  );
}
