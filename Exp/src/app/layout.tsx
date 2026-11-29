import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Red & Black Background Lab",
  description: "Interactive mouse-reactive red and black gradient background experiments.",
  other: {
    // Prevents Dark Reader from mutating inline gradient styles and causing hydration mismatches.
    "darkreader-lock": "",
  },
};

interface RootLayoutProps {
  readonly children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-[#030102] text-neutral-100 antialiased selection:bg-red-600/40 selection:text-white">
        {children}
      </body>
    </html>
  );
}
