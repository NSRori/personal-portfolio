import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative z-10 flex min-h-dvh w-full flex-col items-center justify-center px-6 py-16 text-center">
      <div className="w-full max-w-md space-y-5 border border-white/15 border-l-2 border-l-[#ff0f39] bg-neutral-950/92 p-8 text-left shadow-[0_24px_70px_rgba(0,0,0,0.9)]">
        <p className="font-mono text-xs tracking-[0.18em] text-[#ff4d6d] uppercase">
          Error 404
        </p>
        <h1 className="font-sans text-3xl font-bold tracking-tight text-white">
          Page Not Found
        </h1>
        <p className="font-sans text-sm leading-relaxed text-neutral-200">
          The route you requested does not exist on this portfolio stage.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 border border-[#ff0f39]/70 bg-[#ff0f39]/20 px-4 py-2 font-mono text-xs tracking-[0.14em] text-white uppercase transition hover:border-[#ff0f39] hover:bg-[#ff0f39]/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
          >
            <span aria-hidden="true">←</span>
            <span>Return Home</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
