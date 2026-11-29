import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { CrimsonSmokeBackground } from "@/components/background/crimson-smoke-background";
import { RainOverlay } from "@/components/RainOverlay";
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

export const metadata: Metadata = {
  title: "NSR — Pranav (Navneet Skanda R)",
  description:
    "Personal portfolio of Pranav (Navneet Skanda R) featuring interactive projects and direct contact channels.",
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
        <RainOverlay />
        {children}
      </body>
    </html>
  );
}
