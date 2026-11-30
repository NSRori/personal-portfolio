# PLAN: Personal Website (v3 — Spatial Portfolio & Case-Study Stage)
Status: Approved

## 1. Visual & Spatial Layout Mapping
- **Root Atmosphere:** Custom crimson-black gradient backdrop + subtle noise grain + GPU-safe reactive radial glow + `<canvas>` rain/ember streaks along the avatar dissolve boundary.
- **Desktop (`>= 1024px`):**
  - **Overview Stage:** Top bar (`NSR` left + subtle index/meta right) above a `1px` divider; balanced 3-zone rhythm across the viewport (`ABOUT ME:` + bio on the left, subtle index/positioning anchor in the center-left so the mid-canvas feels intentional, 4 contact badges bottom-left, and SVG/`.webp` avatar dissolving into the horizontal coverflow carousel on the right).
  - **Expanded Case-Study Stage (Option A — Stage Morph):** Selecting a project smoothly morphs/expands the active panel across the right/center stage using `motion/react` shared `layoutId` transitions while dimming and shifting the avatar back subtly—revealing structured sections (`Overview / Problem`, `Architecture & Trade-Offs`, `Stack Tags`, and `Live / Source` links) plus a close trigger and `Escape` shortcut.
- **Mobile (`< 1024px`):**
  - Top bar (`NSR`) → avatar with downward gradient fade + rain streaks into `ABOUT ME:` → vertical coverflow card stack (tapping active/inspect opens the expanded case-study view) → staggered 4 contact badges.

## 2. Local Data Schema (`src/data/portfolio.ts`)
- `ProfileData`: `{ brand: string; heading: string; bio: string; tagline?: string; avatarSrc: string; avatarAlt: string }`
- `ProjectItem`: `{ id: string; indexLabel: string; title: string; status: 'Live' | 'In Progress' | 'Archived'; summary: string; problem?: string; architecture?: string; tags: string[]; repoUrl?: string; liveUrl?: string }`
- `ContactBadge`: `{ id: string; label: string; href: string; action: 'external' | 'mailto' | 'copy' }`
- **Lookup & Integrity:** Keep ordered array + `Map<string, number>` (`id -> index`) for O(1) lookup, sanitize URLs to `https:`, `mailto:`, or `/`-prefixed relative paths, and include `"Project 01"` representing this v3 portfolio.

## 3. Component & File Structure
```text
src/
├── app/
│   ├── layout.tsx               # Fonts, metadata, root shell
│   ├── page.tsx                 # Loads typed local data into StageOrchestrator
│   └── globals.css              # Gradient tokens, grain/spotlight styles, mask utilities
├── components/
│   ├── StageOrchestrator.tsx    # Manages overview vs. expanded case-study state & Escape key
│   ├── AvatarDissolve.tsx       # Portrait dissolve + subtle parallax + <canvas> rain/embers
│   ├── ProjectStage.tsx         # Coverflow selector + Option A stage-morph case-study view
│   └── ContactBadges.tsx        # 4 pill/badge triggers with safe links & copy feedback
└── data/
    └── portfolio.ts             # Typed local content (including Project 01) + sanitizers