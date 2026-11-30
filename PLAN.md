# PLAN: Personal Website (v4 — Client-Converting Spatial Stage)
Status: Approved
Branch: `feat/v4-client-stage`

## 1. Strategic Architecture & SDD Guardrails
- **Identity:** Navneet Skanda R (`NSR`), B.E. CSE (Cybersecurity) undergraduate at RNSIT, Bengaluru.
- **Core Objective:** Transform the v3 Spatial Stage into a client-converting proof-of-work flagship where the website itself serves as **Project 01**, flanked by conversion-focused **"Work With Me"** CTA cards that route directly into the **Frictionless Client Inquiry (FCI)** modal.
- **Content Source of Truth:** All copy, services, Q&A, and contact placeholders must be populated from `CONTENT.md` into `src/data/portfolio.ts`.
- **Performance & Hardware Guardrail:** Maintain 60fps smoothness on integrated graphics (Ryzen 5 3500U / Vega 8). Use GPU-composited `transform` and `opacity` transitions, static/lightweight grain textures, and capped 2D `<canvas>` rain/ember streaks. Respect `prefers-reduced-motion`.

## 2. Updated Component & Interaction Architecture

### A. Stage Overview & Information Switcher (`A1`, `C1`, `C2`, `C4`)
- **Left Editorial Zone (`ABOUT ME:` + `MottoReel.tsx`):**
  - Render the two-paragraph `About Me` copy from `CONTENT.md` with WCAG AA contrast (`>= 4.5:1`) using a clean geometric sans + monospace pairing, keeping **Rougepunk** reserved for display marks (`NSR`, `MottoReel`, section titles).
  - Include a sleek, non-intrusive stage switcher (`Overview` / `Services` / `Q&A`) in the left/center zone so visitors can inspect your 3 core service offerings and client FAQ without leaving the spatial stage or breaking single-viewport desktop harmony.
- **Bottom-Left Contact Pill Bar (`ContactBadges.tsx`):**
  - Maintain exactly 4 pills:
    1. `GitHub` (external link, `rel="noopener noreferrer"`)
    2. `LinkedIn` (external link, `rel="noopener noreferrer"`)
    3. `Instagram` (replaces the old standalone `Copy Email` pill; external link, `rel="noopener noreferrer"`)
    4. `Email Me` (triggers the **Frictionless Client Inquiry (FCI)** overlay/modal instead of a raw `mailto:` jump).

### B. Carousel & Conversion Cards (`A2`, `A3`)
- **Card 01 (Center / Primary Focus):** `PROJECT 01 • SPATIAL STAGE` (This portfolio website—case study detailing Problem, Architecture, Trade-Offs, Stack, and Repository link). Clicking opens the Option A Stage Morph Case-Study Inspector.
- **Flanking Cards (Left & Right Carousel Slots — "Work With Me" CTAs):**
  - Instead of dummy/hackathon placeholders, configure the flanking carousel cards as high-craft **"WORK WITH ME"** conversion cards (e.g., `CUSTOM WEB & LANDING PAGES` and `FULL-STACK MVPS & AUDITS`).
  - Clicking either flanking card (or its primary CTA button) opens the **Frictionless Client Inquiry (FCI)** modal pre-selected with that service category.
- **Frictionless Client Inquiry (FCI) Modal (`FCIModal.tsx`):**
  - Accessible via the `Email Me` contact pill, the flanking `"Work With Me"` carousel cards, or the `Cmd/Ctrl + K` command palette.
  - Fields: Project Type selector (`Custom Website`, `Full-Stack MVP`, `Audit & Polish`, `Other`), Timeline/Budget pill selector, Client Name, Client Email, and Project Brief (validated via strict schema; zero raw HTML injection).
  - **Footer Action Row:** Place a **`Copy Email`** button directly alongside the **`Submit Inquiry`** button so clients who prefer emailing directly can copy your address with instant visual confirmation.

### C. Interactive Demos & Lab Controls (`B1 [ON HOLD]`, `B2`, `B3`, `B4`)
- **`[B1 — ON HOLD / DEFERRED FOR LATER]` Interactive Project Mini-Demos:**
  - *Instruction for Agent (`Rog`):* **Do NOT implement B1 yet.** Keep a clean, optional `demoComponentId?: string` slot in the `ProjectItem` TypeScript interface and `CaseStudyInspector` layout so mini-demos can be dropped in later once future case studies are ready.
- **`[B2]` Stage Lab Micro-Controls:** Add a subtle, collapsible `STAGE LAB` toggle in the top bar or Project 01 inspector allowing visitors to toggle atmospheric rain density, rim-light intensity, or layout grid wireframes—turning the portfolio itself into an interactive engineering demonstration.
- **`[B3]` Keyboard Command Palette (`Cmd/Ctrl + K`):** Fast cyber-detective command menu for instant navigation (`Inspect Project 01`, `View Services`, `Read Q&A`, `Start Inquiry / Email Me`, `Copy Email`, `Toggle Reduced Motion`).
- **`[B4]` Interactive Architecture Blueprint (Project 01):** Inside Project 01's expanded case study, render a clean, hoverable SVG data-flow diagram (`StageOrchestrator → Motion LayoutId → Avatar Canvas`) highlighting component responsibilities on hover.

### D. Visual Polish, Security & Launch Readiness (`C3`, `D1`–`D4`)
- **`[C3]` Desktop Precision Reticle:** Optional, GPU-composited (`translate3d`) subtle cursor ring on pointer hover (`pointer: fine` only; disabled on touch and `prefers-reduced-motion`).
- **`[D2]` Security Headers & Input Validation:** Configure `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy` in `next.config.ts`. Validate FCI form inputs safely.
- **`[D3]` SEO & Dynamic OpenGraph Preview:** Add `opengraph-image.tsx`, semantic metadata (`NSR — Navneet Skanda R`), `robots.ts`, and `sitemap.ts`.
- **`[D4]` Verification & Smoke Suite:** Ensure `pnpm exec tsc --noEmit`, `pnpm lint`, and `pnpm build` pass cleanly, and verify desktop (`1440×900`, `1366×768`) and mobile (`390×844`) layouts.

## 3. Updated File Structure
```text
src/
├── app/
│   ├── layout.tsx               # Rougepunk + Sans/Mono fonts, SEO metadata
│   ├── page.tsx                 # Wires portfolio data into StageOrchestrator
│   ├── opengraph-image.tsx      # Branded crimson/black social preview card
│   ├── robots.ts                # Search crawler rules
│   ├── sitemap.ts               # Sitemap generation
│   └── globals.css              # Design tokens, grain, mask utilities
├── components/
│   ├── StageOrchestrator.tsx    # Master state (Overview, CaseStudy, Services, Q&A, FCI, Cmd+K)
│   ├── AvatarDissolve.tsx       # Portrait dissolve + scoped <canvas> rain/embers
│   ├── MottoReel.tsx            # Rougepunk slot-machine reel (QUALITY OVER TIME/SPEED/QUANTITY)
│   ├── ProjectStage.tsx         # Card 01 (Spatial Stage) + flanking "Work With Me" CTA cards
│   ├── FCIModal.tsx             # Frictionless Client Inquiry modal + Submit & Copy Email actions
│   ├── CommandPalette.tsx       # Cmd/Ctrl + K quick-action palette
│   ├── StageLabControls.tsx     # B2 interactive atmosphere/grid controls
│   └── ContactBadges.tsx        # 4 pills: GitHub, LinkedIn, Instagram, Email Me (triggers FCI)
└── data/
    └── portfolio.ts             # Populated directly from CONTENT.md (with B1 demo hook reserved)
```