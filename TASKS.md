# TASKS: Personal Website (v3 — Spatial Portfolio & Case-Study Stage)

## [x] Task 1: Typed Local Data Schema & Project 01 Content
- **Branch:** `feat/v3-spatial-stage`
- **Scope:** Upgraded `src/data/portfolio.ts` to match the v3 `PLAN.md` schema (`ProfileData` with `tagline?` & `avatarSrc`, `ProjectItem` with `indexLabel`, `problem?`, `architecture?`), added self-referential `"Project 01 · Spatial Stage"`, and preserved URL sanitization, `Map<string, number>` O(1) index lookup, and fallback helpers.
- **Pass/Fail Check:** `pnpm exec tsc --noEmit` and Node runtime assertions pass (`sanitizeSafeUrl`, `clampProjectIndex`, `sanitizeProjects`, `buildProjectIndexMap`).

## [x] Task 2: Atmosphere, Reduced-Motion & Stage CSS Utilities
- **Branch:** `feat/v3-spatial-stage`
- **Scope:** Updated `src/components/background/crimson-smoke-background.tsx` to freeze orbital/breathing motion and pointer reactivity when `prefers-reduced-motion` is enabled, and added `.case-study-scroll` utilities in `src/app/globals.css`.
- **Pass/Fail Check:** `pnpm exec tsc --noEmit` and `pnpm build` pass with zero errors.

## [x] Task 3: `AvatarDissolve` Parallax & Dimmed Stage State
- **Branch:** `feat/v3-spatial-stage`
- **Scope:** Updated `src/components/AvatarDissolve.tsx` to accept `avatarSrc`, GPU-composited `--parallax-x` / `--parallax-y` pointer parallax (disabled under `prefers-reduced-motion` and dimmed state), and `isDimmed` state that dims and shifts the portrait back smoothly during case-study expansion.
- **Pass/Fail Check:** `pnpm exec tsc --noEmit` and `pnpm lint` pass with zero errors.

## [x] Task 4: `ProjectStage` Coverflow & Option A Stage-Morph Case Study
- **Branch:** `feat/v3-spatial-stage`
- **Scope:** Replaced `ProjectCarousel.tsx` with `src/components/ProjectStage.tsx` (`ProjectStage` coverflow + `CaseStudyStage` Option A `motion/react` shared `layoutId` morph) displaying `01 // Overview & Problem`, `02 // Architecture & Trade-Offs`, stack tags, `Live` / `Source` links (`rel="noopener noreferrer"`), and missing-field fallbacks.
- **Pass/Fail Check:** `tsc --noEmit`, `eslint .`, and `next build` succeed; all `target="_blank"` anchors enforce `rel="noopener noreferrer"`.

## [x] Task 5: `StageOrchestrator`, Center-Left Anchor & Final Verification
- **Branch:** `feat/v3-spatial-stage`
- **Scope:** Replaced `PortfolioShell.tsx` with `src/components/StageOrchestrator.tsx`, wired `src/app/page.tsx`, added the center-left `Stage Index // Inspect` anchor for balanced 3-zone desktop rhythm, wired `Escape` to exit case-study mode, and verified `tsc --noEmit`, `eslint .`, and `next build`.
- **Pass/Fail Check:** `pnpm exec tsc --noEmit`, `pnpm lint`, and `pnpm build` succeed cleanly. *(Visual viewport inspection at `1440×900`, `1366×768`, and `390×844` pending in local browser since no Chromium/Playwright binary is installed in this environment.)*

## [x] Task 6: Slot-Machine `MottoReel` & Stage Integration
- **Branch:** `feat/v3-spatial-stage`
- **Scope:** Build `src/components/MottoReel.tsx` using the repo's `font-brand` (Roguepunk) display font, static `QUALITY OVER` + `overflow-hidden` vertical spring reel cycling `["TIME", "SPEED", "QUANTITY"]` every ~2.8s (~0.35s spring roll), pausing when a case study is expanded, static `QUALITY OVER QUANTITY` fallback under `prefers-reduced-motion`, `aria-hidden="true"` visual reel + `sr-only` text (`"Quality over time, speed, and quantity"`), and wire into `StageOrchestrator.tsx` without altering the case-study morph or atmosphere.
- **Pass/Fail Check:** `pnpm exec tsc --noEmit`, `pnpm lint`, and `pnpm build` succeed with zero errors.

## [x] Task 7: Integrated-GPU Performance Pass & Visual Fixes
- **Branch:** `feat/v3-spatial-stage`
- **Scope:** Replace live `<feTurbulence>` and 60fps gradient string recalculations with static pre-tiled `public/textures/grain-tile.png` + GPU `translate3d` radial spotlight; remove heavy `backdrop-blur-*` and `blur-*` filters in favor of dark semi-opaque surfaces (`bg-neutral-950/92`) with `1px` specular borders; scope rain/ember `<canvas>` strictly to `AvatarDissolve` (`dpr <= 1.5`, `<= 35` particles, paused on `document.hidden` or expanded case study); remove continuous JS tilt/magnetic `getBoundingClientRect` loops and `clipPath` animations; fix `PROJECTS` label typography and nudge `NSR // 01` watermark clear of `STAGE INDEX`.
- **Pass/Fail Check:** `pnpm exec tsc --noEmit`, `pnpm lint`, and `pnpm build` pass cleanly.

## [ ] Task 8: Fix Overview Carousel `←` / `→` Keyboard Navigation (Pending)
- **Branch:** `feat/v3-spatial-stage`
- **Observed Issue:** User reported `←` / `→` keyboard arrow navigation works inside the expanded case-study view (`CaseStudyStage`), while pressing `←` / `→` on the overview carousel still fails or behaves unexpectedly in the live browser.
- **Files Involved:** `src/components/StageOrchestrator.tsx` (`stageReducer`, global `window` `keydown` listener) and `src/components/ProjectStage.tsx` (`ProjectCard`, `ProjectStage`, `getProjectMorphLayoutId`).
- **Next Debug Steps:** Inspect live browser console/DevTools `keydown` propagation in overview mode (and whether `pnpm start` / `pnpm dev` is serving the updated bundle or if `motion/react` `layoutId` / `drag` / focus behavior is interfering with overview card transitions), plus verify desktop (`1440×900`, `1366×768`) and mobile (`390×844`) visually.
- **Pass/Fail Check:** Pressing `←` / `→` moves the overview carousel cards smoothly without requiring manual carousel focus, and `pnpm exec tsc --noEmit`, `pnpm lint`, and `pnpm build` pass with zero errors.

---

## Archive: Completed v1/v2 Slices
- **v1 (`feat/portfolio-v1`):** Scaffolded Next.js 16 + Tailwind v4 + `motion/react`, typed data layer, Crimson Smoke Silk background, `AvatarDissolve`, `ProjectCarousel`, and `ContactBadges`.
- **v2 (`feat/v2-polish`):** Added editorial grid hairlines, center watermark/telemetry, film grain, pointer radial rim glow, coat foreground rain, 3D card tilt, `ScrambleText`, magnetic pills, and staggered entrance choreography.
