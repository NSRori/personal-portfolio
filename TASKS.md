# TASKS: Personal Website (v1)

## Task 1: Repo Scaffold & SDD Docs Commit
- **Branch:** `chore/init-nextjs-sdd`
- **Scope:** Initialize Next.js (App Router, TypeScript strict, Tailwind CSS v4, pnpm), install `motion`, initialize `shadcn/ui`, and commit `AGENTS.md`, `SPEC.md`, `PLAN.md`, `TASKS.md`, and Rnote wireframes under `docs/`.
- **Pass/Fail Check:** `pnpm exec tsc --noEmit` and `pnpm lint` pass with 0 errors; pushed to GitHub `main`.

## Task 2: Typed Local Data Layer & Fallback Helpers
- **Branch:** `feat/portfolio-data`
- **Scope:** Create `src/data/portfolio.ts` with `ProfileData`, `ProjectItem`, `ContactBadge`, sample placeholder entries, URL scheme sanitizer (`https:`, `mailto:`), and `Map<string, number>` index helper.
- **Pass/Fail Check:** `pnpm exec tsc --noEmit` passes; empty arrays and invalid URLs safely return fallback values.

## Task 3: Responsive Shell, Background Gradient, SVG Avatar & Rain Streaks
- **Branch:** `feat/shell-and-avatar`
- **Scope:** Configure custom background gradient in `globals.css`, build `PortfolioShell.tsx` (desktop `lg:h-dvh` 2-column grid vs. mobile 2-screen scroll), and build `AvatarDissolve.tsx` with placeholder SVG bust, downward gradient fade, and lightweight `<canvas>` rain streaks (respecting `prefers-reduced-motion`).
- **Pass/Fail Check:** Desktop renders within `100vh` without vertical scrollbar; mobile stacks `NSR` → SVG + rain dissolve → `About Me:`; background gradient and rain streaks render cleanly without layout shift.

## Task 4: Interactive Coverflow `ProjectCarousel`
- **Branch:** `feat/project-carousel`
- **Scope:** Build `ProjectCarousel.tsx` using `motion/react` with horizontal stacking on `>= 1024px` and vertical stacking on `< 1024px`. Center active card shows `title`, `status`, `summary`, `tags`, and safe external links; clicking or dragging peeking background cards brings them forward.
- **Pass/Fail Check:** Clicking/dragging/arrow-keying switches active card smoothly on both desktop and mobile viewports; empty project list renders a clean fallback card.

## Task 5: `ContactBadges` & Final Audit
- **Branch:** `feat/contact-badges`
- **Scope:** Build `ContactBadges.tsx` rendering the 4 bottom pills/badges (horizontal on desktop, staggered on mobile) with `rel="noopener noreferrer"` and clipboard copy feedback; audit all `SPEC.md` acceptance criteria.
- **Pass/Fail Check:** All 5 checkboxes in `SPEC.md` pass; `pnpm exec tsc --noEmit`, `pnpm lint`, and `pnpm build` succeed cleanly.
