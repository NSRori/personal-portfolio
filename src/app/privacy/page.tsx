import type { Metadata } from "next";
import Link from "next/link";
import { DEFAULT_PROFILE } from "@/data/portfolio";

export const metadata: Metadata = {
  title: "Privacy Policy | NSR",
  description:
    "How inquiry submissions and browser preferences are handled on Navneet Skanda R's portfolio.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <main className="relative z-10 mx-auto flex min-h-dvh w-full max-w-3xl flex-col justify-center px-6 py-14">
      <article className="space-y-6 border border-white/15 border-l-2 border-l-[#ff0f39] bg-neutral-950/92 p-6 sm:p-10">
        <header className="space-y-2 border-b border-white/10 pb-5">
          <p className="font-mono text-xs tracking-[0.16em] text-[#ff4d6d] uppercase">
            Legal &amp; Privacy
          </p>
          <h1 className="font-sans text-3xl font-bold tracking-tight text-white">
            Privacy Policy
          </h1>
          <p className="font-mono text-xs text-neutral-300">
            Last updated: December 2, 2026
          </p>
        </header>

        <section className="space-y-4 font-sans text-sm leading-relaxed text-neutral-200 sm:text-base">
          <div>
            <h2 className="mb-1 font-sans text-base font-semibold text-white">
              1. Information You Submit
            </h2>
            <p>
              When you submit the project inquiry form, your name, email
              address, project type, preferred timeline, budget range, and
              project brief are transmitted directly to{" "}
              <a
                href="https://web3forms.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#ff4d6d] underline underline-offset-4 hover:text-white"
              >
                Web3Forms
              </a>{" "}
              solely so I can respond to your inquiry. I do not sell, rent, or
              share your contact details with third parties.
            </p>
          </div>

          <div>
            <h2 className="mb-1 font-sans text-base font-semibold text-white">
              2. Cookies, Analytics &amp; Timezone Detection
            </h2>
            <p>
              This site uses no advertising trackers or third-party analytics
              cookies. Currency selection in the inquiry modal reads your
              browser&apos;s local timezone in memory via{" "}
              <code className="font-mono text-xs text-rose-200">
                Intl.DateTimeFormat
              </code>{" "}
              and is never sent to a server unless you submit an inquiry.
            </p>
          </div>

          <div>
            <h2 className="mb-1 font-sans text-base font-semibold text-white">
              3. Data Removal &amp; Direct Contact
            </h2>
            <p>
              To request deletion of any inquiry message or contact me directly
              without using the web form, email{" "}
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
