# TASKS: Personal Website (v1)

## [x] Task 1: Repo Scaffold & SDD Docs Commit
- **Branch:** `feat/portfolio-v1` (consolidated feature branch; `chore/init-nextjs-sdd` skipped, not pushed to `main`)
- **Scope:** Initialize Next.js (App Router, TypeScript strict, Tailwind CSS v4, pnpm), install `motion`, and commit `AGENTS.md`, `SPEC.md`, `PLAN.md`, `TASKS.md`, and `Draw.rnote` (kept at repo root; `shadcn/ui` omitted in favor of Tailwind v4 + `motion/react`).
- **Pass/Fail Check:** `pnpm exec tsc --noEmit` and `pnpm lint` pass with 0 errors.

## [x] Task 2: Typed Local Data Layer & Fallback Helpers
- **Branch:** `feat/portfolio-v1`
- **Scope:** Created `src/data/portfolio.ts` with `ProfileData`, `ProjectItem`, `ContactBadge`, sample placeholder entries, URL scheme sanitizer (`https:`, `mailto:`, `/`), and `Map<string, number>` index helper.
- **Pass/Fail Check:** `pnpm exec tsc --noEmit` passes; empty arrays and invalid URLs safely return fallback values.

## [x] Task 3: Responsive Shell, Background Gradient, Avatar & Rain Streaks
- **Branch:** `feat/portfolio-v1`
- **Scope:** Configured Crimson Smoke Silk background (`crimson-smoke-background.tsx`), built `PortfolioShell.tsx` (desktop `lg:h-dvh` 2-column grid vs. mobile 2-screen scroll), `AvatarDissolve.tsx` (upgraded to `Avatar2` high-res bust with baked downward fade, neon-crimson LED pulse + eye flare, smooth float, and `4–10px` red/black dissolve particles), and full-screen `RainOverlay.tsx` (respecting `prefers-reduced-motion`).
- **Pass/Fail Check:** Desktop renders within `100vh` without vertical scrollbar; mobile stacks `NSR` → Avatar → `About Me:`; background gradient and rain streaks render cleanly without layout shift.

## [x] Task 4: Interactive Coverflow `ProjectCarousel`
- **Branch:** `feat/portfolio-v1`
- **Scope:** Built `ProjectCarousel.tsx` using `motion/react` with horizontal stacking on `>= 1024px` and vertical stacking on `< 1024px`. Center active card shows `title`, `status`, `summary`, `tags`, and safe external links; clicking, dragging, arrow keys, or indicators switch cards.
- **Pass/Fail Check:** `tsc --noEmit`, `eslint .`, and `next build` pass; empty project list renders a clean fallback card.

## [x] Task 5: `ContactBadges` & Final Build Check
- **Branch:** `feat/portfolio-v1`
- **Scope:** Built `ContactBadges.tsx` rendering the 4 bottom pills/badges (horizontal on desktop, staggered on mobile) with `rel="noopener noreferrer"` and clipboard copy feedback.
- **Pass/Fail Check:** `pnpm exec tsc --noEmit`, `pnpm lint`, and `pnpm build` succeed cleanly (`SPEC.md` left untouched for final placeholder content & mobile verification).
