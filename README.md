# NSR — Personal Portfolio (`v5`)

Personal portfolio for Navneet Skanda R (`NSR`), built with Next.js App Router, TypeScript (strict), Tailwind CSS v4, and Motion.

## Local Setup

1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Copy `.env.example` to `.env.local` and configure your Web3Forms public access key:
   ```bash
   cp .env.example .env.local
   ```
   - `NEXT_PUBLIC_WEB3FORMS_KEY` — Public Web3Forms relay key for the project inquiry modal (`FCIModal`).
   - `NEXT_PUBLIC_SITE_URL` — Canonical site URL used for OpenGraph, `robots.txt`, and `sitemap.xml` (defaults to `https://nsrori.dev`).
3. Start the development server:
   ```bash
   pnpm dev
   ```

## Verification Commands

- Typecheck: `pnpm typecheck`
- Lint: `pnpm lint`
- Production build: `pnpm build`
- Dependency audit: `pnpm audit --prod`

## Architecture Notes

- **Fonts (`src/app/layout.tsx`):** `Roguepunk.ttf` (`--font-display`) restricted to the `NSR` wordmark and chest motto reel; `Space Grotesk` (`--font-sans`) and `JetBrains Mono` (`--font-mono`) via `next/font/google`.
- **Desktop (`>= 1024px`) vs Mobile (`< 1024px`):** Desktop uses a single-viewport 3-column layout (`EditorialViews` + `AvatarStageSlot` + `DesktopProjectStack`). Mobile keeps the `v4` stacked portrait + carousel layout.
- **Security Headers (`next.config.ts`):** Enforces CSP, HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.
