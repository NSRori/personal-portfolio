import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { CrimsonSmokeBackground } from "@/components/background/crimson-smoke-background";
import "./globals.css";

const roguepunk = localFont({
  src: "./fonts/Roguepunk.ttf",
  variable: "--font-roguepunk",
  display: "swap",
});

const sdDystopian = localFont({
  src: "./fonts/SdDystopian.otf",
  variable: "--font-sd-dystopian",
  display: "swap",
});

const neuromax = localFont({
  src: "./fonts/Neuromax.otf",
  variable: "--font-neuromax",
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://nsrori.dev";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "NSR — Navneet Skanda R",
  description:
    "Navneet Skanda R (NSR) — Full-Stack Web Engineer & B.E. CSE (Cybersecurity) undergraduate crafting custom Next.js applications, 60fps spatial UIs, and OWASP-hardened systems.",
  openGraph: {
    type: "website",
    title: "NSR — Navneet Skanda R",
    description:
      "Custom interactive websites, full-stack Next.js MVPs, and frontend performance & security audits.",
    siteName: "NSR Spatial Stage",
  },
  twitter: {
    card: "summary_large_image",
    title: "NSR — Navneet Skanda R",
    description:
      "Full-Stack Web Engineer • Cybersecurity • UI Architecture.",
  },
  other: {
    // Prevents Dark Reader from mutating inline crimson gradient styles.
    "darkreader-lock": "",
  },
};

interface RootLayoutProps {
  readonly children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${roguepunk.variable} ${sdDystopian.variable} ${neuromax.variable}`}
    >
      <body className="min-h-dvh bg-transparent font-body text-[#f5f1f2] antialiased selection:bg-[#ff0f39]/40 selection:text-white">
        <CrimsonSmokeBackground />
        {children}
      </body>
    </html>
  );
}
