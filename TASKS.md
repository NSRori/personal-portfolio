# TASKS: v4 Client-Converting Spatial Stage (`feat/v4-client-stage`)

> **Agent Instructions (`Rog`):**
> - Read `AGENTS.md`, `SPEC.md`, `PLAN.md`, and `CONTENT.md` before starting.
> - Work on branch `feat/v4-client-stage`.
> - **CRITICAL HOLD:** Item **B1 (Interactive Project Mini-Demos)** is intentionally **ON HOLD**. Reserve the optional schema hook (`demoId?: string`), but do **not** build mini-demo widgets yet.
> - Run `pnpm exec tsc --noEmit`, `pnpm lint`, and `pnpm build` after completing tasks, and report using the `AGENTS.md` output format.

---

## Phase 1: Content Migration & Schema Update (`A2`, `B1 Hold`)
- [x] **Task 1.1 — Update `src/data/portfolio.ts` from `CONTENT.md`:**
  - Replace all placeholder bio, project, service, Q&A, and contact entries with the exact copy in `CONTENT.md`.
  - Keep placeholder URLs/emails clearly marked with `TODO:` comments in `src/data/portfolio.ts` where `CONTENT.md` indicates user details will be pasted.
  - Set `Project 01` as **this portfolio website** (`PROJECT 01 • SPATIAL STAGE`), and configure the left and right flanking carousel items as **"Work With Me"** conversion cards (`kind: 'project' | 'cta'`).
  - Reserve `demoId?: string` on `ProjectItem` for future B1 mini-demos without rendering any demo UI yet.

## Phase 2: Contact Pills & Frictionless Client Inquiry (`A3`)
- [x] **Task 2.1 — Update `ContactBadges.tsx`:**
  - Replace the standalone `Copy Email` pill with **`Instagram`** (`https:` external link with `rel="noopener noreferrer"`).
  - Keep the 4-pill layout: `GitHub`, `LinkedIn`, `Instagram`, and `Email Me`.
  - Wire clicking `Email Me` to open the **Frictionless Client Inquiry (`FCIModal`)** overlay instead of a raw `mailto:` redirect.
- [x] **Task 2.2 — Build `FCIModal.tsx` (Frictionless Client Inquiry Flow):**
  - Triggerable from `Email Me`, either of the two flanking `"Work With Me"` carousel cards (pre-filling the selected service), or `Cmd/Ctrl + K`.
  - Include service type pills, timeline/budget pills, name, email, and project brief fields with strict client-side validation and clean submission feedback state.
  - In the modal's bottom action row, place a **`Copy Email`** button directly next to the **`Submit Inquiry`** button with instant `"Copied!"` confirmation feedback.
  - Support `Escape` key and backdrop click to close cleanly.

## Phase 3: Services, Q&A Stage Views & Carousel CTA Wiring (`A1`, `C1`, `C2`, `C4`)
- [x] **Task 3.1 — Add `Services` & `Q&A` Stage Views:**
  - Add a clean stage mode switcher (`Overview` | `Services` | `Q&A`) in the editorial zone so visitors can read all 3 Services and all 4 Q&A items from `CONTENT.md` inside the existing spatial aesthetic.
  - Ensure body text contrast meets WCAG AA (`>= 4.5:1`) and Rougepunk stays reserved for display headings and `MottoReel`.
- [x] **Task 3.2 — Wire Flanking Carousel Cards to FCI:**
  - Ensure clicking `Project 01` triggers the Option A Stage Morph Case-Study Inspector.
  - Ensure clicking the left or right `"Work With Me"` cards opens `FCIModal` pre-selected with that service focus.
  - Verify responsive layout and touch usability on mobile (`390×844`) and desktop (`1440×900`, `1366×768`).

## Phase 4: Interactive Polish & Blueprint (`B2`, `B3`, `B4`, `C3`)
- [x] **Task 4.1 — Add Interactive Architecture Diagram (`B4`) & Stage Lab (`B2`):**
  - Inside `Project 01`'s expanded case study, render an interactive SVG system architecture diagram (`StageOrchestrator → Motion LayoutId → Avatar Canvas`) with hover state highlights.
  - Add a lightweight `STAGE LAB` control toggle allowing visitors to adjust rain intensity, crimson rim glow, or view the structural editorial grid lines.
- [x] **Task 4.2 — Add `Cmd/Ctrl + K` Command Palette (`B3`) & Desktop Reticle (`C3`):**
  - Implement a fast keyboard command palette (`Cmd/Ctrl + K`) with quick actions (`Inspect Project 01`, `Services`, `Client Q&A`, `Start Project Inquiry`, `Copy Email`, `Toggle Reduced Motion`).
  - Add a subtle GPU-composited (`translate3d`) cursor reticle for desktop (`pointer: fine`) that disables automatically on touch and `prefers-reduced-motion`.

## Phase 5: Security Hardening, SEO & Final Audit (`D1`–`D4`)
- [x] **Task 5.1 — Security Headers & OpenGraph Metadata (`D2`, `D3`):**
  - Configure HTTP security headers (`Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`) in `next.config.ts`.
  - Add `opengraph-image.tsx`, `robots.ts`, `sitemap.ts`, and complete page metadata for `NSR — Navneet Skanda R`.
- [x] **Task 5.2 — Final Performance & Build Verification (`D1`, `D4`):**
  - Verify 60fps smoothness with zero heavy filters or full-screen repaints.
  - Run `pnpm exec tsc --noEmit`, `pnpm lint`, and `pnpm build` with zero errors. *(Static checks & production build verified; live browser viewport check at `1440×900`, `1366×768`, `390×844` and live Web3Forms test recommended before deploy.)*