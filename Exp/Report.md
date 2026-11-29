# Background Experiment Report (`Exp`)

## 1. Experiment Overview & Goal
- **Purpose:** Localhost laboratory to explore, compare, and shortlist reusable interactive website backgrounds (and eventually reusable background templates) for your personal website and other projects.
- **Git Branch:** `exp/gradient-backgrounds`
- **Source Sketch:** `Exp/draw.rnote` (originally sketched as 5 blocks, later refined into a responsive multi-column grid).
- **Stack:**
  - Next.js `16.4.6` (App Router, Turbopack)
  - React `19.3.1`
  - TypeScript `5.9.3` (`strict: true`, `noUncheckedIndexedAccess: true`)
  - Tailwind CSS `4.3.5` (`@tailwindcss/postcss`)
  - Motion `14.14.0` (`motion/react`)
  - Package Manager: `pnpm` `12.21.0`

---

## 2. Architecture & Code Structure

| File | Role | Key Exports / Responsibilities |
| --- | --- | --- |
| `Exp/src/data/gradient-blocks.ts` | Favorite palette, 8 orientations & 9 animation presets | `CRIMSON_SMOKE_STOPS`, `ORIENTATION_BLOCKS`, `CLOCKWISE_ORIENTATION_BLOCKS`, `ANIMATION_DESIGN_PRESETS`, `OrientationBlockPreset`, `AnimationDesignPreset`, `ColorStopSpec`, `SpringPhysics`. Saves the 11-stop favorite palette, all 8 compass orientations (`B1`–`B8`), and the `3×3` animation matrix (`A1`–`A9`). |
| `Exp/src/components/gradient-block.tsx` | Shared smoky-silk builders & static block | `SilkSmokeBackground`, `buildOrientedGradient`, `buildSilkSmokeLayer`, `FilmGrainOverlay`, `getTravelUnitVector`. Projects pointer motion onto any orientation vector `(ux, uy)` and exposes shared gradient/noise builders. |
| `Exp/src/components/animated-gradient-block.tsx` | Animated 8-orientation background | `AnimatedOrientationBackground`. Renders `single` canvas, `4×2` `mosaic`, and `hybrid` animations driven at 60fps via Motion `useTime` + `useTransform` + pointer `useSpring`. |
| `Exp/src/components/gradient-lab.tsx` | `3×3` matrix & fullscreen preview | `GradientLab`, `getGridClass`. Responsive `3×3` matrix (`3` layout columns × `3` motion rows) + `AnimatePresence` fullscreen preview (`Esc` exit, `←`/`→` cycle designs, `H` hide UI). |
| `Exp/src/app/layout.tsx` | Root layout & metadata | Sets dark base styling, `suppressHydrationWarning` on `<html>`, and `<meta name="darkreader-lock" />` to prevent Dark Reader from altering colors or causing hydration mismatches. |
| `Exp/src/app/page.tsx` | Entry page (Locked `A7`) | Renders `<GradientLab presets={[LOCKED_FAVORITE_PRESET]} />` locking `A7` (`Single · Breathing Orbit`). |

### Reusable Hover Motion Engine
- Pointer position inside a block is normalized to `[0..100]` percentages (`rawX`, `rawY`) so the exact same preset scales seamlessly between a grid card and fullscreen (`100vw × 100vh`).
- `useSpring` applies per-preset physics (`stiffness`, `damping`, `mass`) and smoothly eases back to `restingPoint` on `pointerleave`.
- `useTransform([smoothX, smoothY], ...)` computes the CSS `background` string directly in Motion's subscription pipeline.

---

## 3. Saved Color Palettes

All red-and-black color palettes saved from the experiment (`B1`–`B5` preserved from the initial build, plus `B6` added for the 6-card grid):

| ID | Name | Shade Theme | `base` | `secondary` | `primary` | `accent` | Spring (`stiffness / damping / mass`) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **B1** | Obsidian Crimson | Dark Red & Black | `#000000` | `#42030a` | `#8f0b19` | `#c41628` | `90 / 26 / 0.95` |
| **B2** | Neon Cyber Red | Neon Red & Jet Black | `#000000` | `#6b0016` | `#ff0f39` | `#ff4d6d` | `105 / 25 / 0.85` |
| **B3** | Scarlet Horizon | Bright Red & Black | `#000000` | `#590810` | `#e02424` | `#eb5757` | `95 / 24 / 0.90` |
| **B4** | Velvet Maroon | Maroon & Espresso Black | `#000000` | `#380513` | `#7a112d` | `#a61c3c` | `80 / 26 / 1.00` |
| **B5** | Ember Pillars | Ruby Ember & Black | `#000000` | `#470606` | `#d92626` | `#eb5757` | `90 / 24 / 0.92` |
| **B6** | Garnet Lattice | Deep Garnet & Black | `#000000` | `#4a0718` | `#a61635` | `#d62849` | `92 / 26 / 0.92` |

---

## 4. Saved Favorite Pattern (`Crimson Smoke Silk` — #1 Favorite) & 8-Orientation Grid (`v9`)

**Saved Favorite Pattern (`Crimson Smoke Silk`):** Your confirmed favorite (`"This is good, very nice, good work, save this pattern as my fav"`), built from `draw.rnote` ("Final BG plan") combining the favorite shades from `B1`, `B2`, `B4`, and `B6` with the **smoky, silky gradual texture** of `B1`/`B4`:

### Favorite 11-Stop Color Progression (`CRIMSON_SMOKE_STOPS`)

| Stop | Name | Hex | Base Offset | Role |
| --- | --- | --- | --- | --- |
| 1 | **Neon** | `#ff0f39` | `0%` | Key shade (`B2` Neon Cyber Red) |
| 2 | Neon-Garnet Bridge | `#d41337` | `8%` | Intermediate ruby bridge for smooth Neon → Garnet fade |
| 3 | **Deep Garnet** | `#a61635` | `16%` | Key shade (`B6` Garnet Lattice) |
| 4 | **Dark Red** | `#8f0b19` | `26%` | Key shade (`B1` Obsidian Crimson) |
| 5 | Garnet-Maroon Bridge | `#7e0e23` | `33%` | Intermediate tone softening Dark Red → Maroon |
| 6 | **Maroon** | `#6a1027` | `41%` | Key shade (`B4` Velvet Maroon) |
| 7 | Maroon-Espresso Bridge | `#420917` | `52%` | Intermediate wine-espresso bridge |
| 8 | **Espresso Black** | `#21050b` | `63%` | Key shade (`B4` warm dark espresso) |
| 9 | Espresso-Black Bridge | `#100306` | `74%` | Intermediate dark shadow bridge |
| 10 | **Black** | `#060203` | `86%` | Key shade (deep neutral black) |
| 11 | **Jet Black** | `#010101` | `100%` | Key shade (`B2` deep jet black) |

### Saved 8-Orientation Blocks Specification (`B1`–`B8`, `v9`)
Every block shares the 11-stop `CRIMSON_SMOKE_STOPS` palette above, `baseColor: "#010101"`, spring physics (`stiffness: 70, damping: 26, mass: 1.05`), `restingPoint: (50%, 50%)`, and `3.5%` SVG `feTurbulence` grain (`baseFrequency="0.72"`, `numOctaves="2"`).

- **Clockwise Compass Sequence (`CLOCKWISE_ORIENTATION_BLOCKS`):** `B8 (0°)` → `B4 (45°)` → `B5 (90°)` → `B1 (135°)` → `B7 (180°)` → `B3 (225°)` → `B6 (270°)` → `B2 (315°)`.

| Block | Name | Orientation (`baseAngle`) | Clockwise Slot | Travel Vector `(ux, uy)` | Red Origin (Resting) | Jet Black End (Resting) | Hover & Veil Formula |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **B1** | Top-Left → Bottom-Right | `TL → BR` (`135°`) | `3` | `(+0.707, +0.707)` | `(24.5%, 24.5%)` | `(75.5%, 75.5%)` | `±7°` perp tilt, `±6.5%` bell-weighted reach, `conic-gradient` fold at `135°` |
| **B2** | Bottom-Right → Top-Left | `BR → TL` (`315°`) | `7` | `(-0.707, -0.707)` | `(75.5%, 75.5%)` | `(24.5%, 24.5%)` | `±7°` perp tilt, `±6.5%` bell-weighted reach, `conic-gradient` fold at `315°` |
| **B3** | Top-Right → Bottom-Left | `TR → BL` (`225°`) | `5` | `(-0.707, +0.707)` | `(75.5%, 24.5%)` | `(24.5%, 75.5%)` | `±7°` perp tilt, `±6.5%` bell-weighted reach, `conic-gradient` fold at `225°` |
| **B4** | Bottom-Left → Top-Right | `BL → TR` (`45°`) | `1` | `(+0.707, -0.707)` | `(24.5%, 75.5%)` | `(75.5%, 24.5%)` | `±7°` perp tilt, `±6.5%` bell-weighted reach, `conic-gradient` fold at `45°` |
| **B5** | Left → Right | `L → R` (`90°`) | `2` | `(+1.000, 0.000)` | `(14.0%, 50.0%)` | `(86.0%, 50.0%)` | `±7°` perp tilt, `±6.5%` bell-weighted reach, `conic-gradient` fold at `90°` |
| **B6** | Right → Left | `R → L` (`270°`) | `6` | `(-1.000, 0.000)` | `(86.0%, 50.0%)` | `(14.0%, 50.0%)` | `±7°` perp tilt, `±6.5%` bell-weighted reach, `conic-gradient` fold at `270°` |
| **B7** | Top → Bottom | `T → B` (`180°`) | `4` | `(0.000, +1.000)` | `(50.0%, 14.0%)` | `(50.0%, 86.0%)` | `±7°` perp tilt, `±6.5%` bell-weighted reach, `conic-gradient` fold at `180°` |
| **B8** | Bottom → Top | `B → T` (`0°`) | `0` | `(0.000, -1.000)` | `(50.0%, 86.0%)` | `(50.0%, 14.0%)` | `±7°` perp tilt, `±6.5%` bell-weighted reach, `conic-gradient` fold at `0°` |

### Exact Smoky-Silk Layering Per Block
1. **Linear Base:** `linear-gradient(angle, #ff0f39 0%, #d41337 8%, #a61635 16%, #8f0b19 26%, #7e0e23 33%, #6a1027 41%, #420917 52%, #21050b 63%, #100306 74%, #060203 86%, #010101 100%)`
2. **Red Origin Smoke Ellipse:** `radial-gradient(ellipse 100% 75% at redOriginX% redOriginY%, #ff0f392c 0%, #a616351a 38%, transparent 76%)`
3. **Jet-Black Shadow Ellipse:** `radial-gradient(ellipse 105% 80% at blackEndX% blackEndY%, #00000094 0%, #14030750 44%, transparent 82%)`
4. **Silk Fold Conic:** `conic-gradient(from conicAngle at centerX% centerY%, transparent 0deg, #6a102726 70deg, #8f0b191a 135deg, transparent 225deg)`
5. **Anti-Banding Grain:** `3.5%` opacity SVG `feTurbulence` (`mix-blend-overlay`).

---

## 4B. 8-Orientation Animation Matrix (`v10` — `3×3` Grid)

Combines **3 layout columns** (`Single Canvas`, `4×2 Mosaic`, `Hybrid System`) × **3 motion rows** (`Continuous Orbit`, `8-Step Sequence`, `Smoky Breathing`), all built from the saved `Crimson Smoke Silk` palette & 8 orientations (`B1`–`B8`):

| Motion Row \ Layout Col | Col 1: Single Canvas | Col 2: `4×2` Mosaic | Col 3: Hybrid System |
| --- | --- | --- | --- |
| **Row 1: Continuous Orbit** | **A1 — Single · Orbit Sweep** (`18s` smooth `360°` clockwise sweep across all 8 angles + gentle reach breath) | **A2 — Mosaic · Synced Orbit** (`18s` synced clockwise rotation preserving the 8 relative offsets) | **A3 — Hybrid · Phase Cascade** (`16s` orbit with `45°` staggered wave delay across the 8 tiles + drifting crimson mist) |
| **Row 2: 8-Step Sequence** | **A4 — Single · 8-Beat Compass** (`19.2s` loop dwelling `55%` on each compass bearing `B8→B4→B5→B1→B7→B3→B6→B2` then easing `45°`) | **A5 — Mosaic · Compass Beacon** (`19.2s` roving crimson surge walking clockwise across the 8 fixed orientation tiles) | **A6 — Hybrid · Rotating Cells** (`19.2s` loop where all 8 orientations step sequentially around the `4×2` grid) |
| **Row 3: Smoky Breathing** | **A7 — Single · Breathing Orbit** (`24s` slow rotation paired with `±9.5%` bell-weighted smoky reach breathing) **[LOCKED #1]** | **A8 — Mosaic · Tidal Silk Wave** (`5.2s` diagonal traveling sine wave breathing reach & `±10°` sway across fixed tiles) | **A9 — Hybrid · Counter-Flow Horizon** (`7.2s` opposing diagonal-row vs cardinal-row pendulum sway + shared silk drift) |

---

## 4C. Locked #1 Background Specification (`A7 — Single · Breathing Orbit`, `v11`)

- **Status:** **LOCKED FINAL BACKGROUND** (`"Lock A7, I am genuinely in love with it, the single canvas smoky breathing, its perfect"`).
- **Concept:** A single full-viewport `Crimson Smoke Silk` canvas that continuously glides clockwise through all **8 compass orientations** (`0° → 45° → 90° → 135° → 180° → 225° → 270° → 315° → 360°`) while gently breathing its inner color stops in and out and reacting smoothly to pointer movement.
- **Exact Motion & Physics Parameters:**
  - **8-Orientation Orbit:** `cycleMs = 24000` (`24s` per full `360°` clockwise sweep, ~`3s` per compass bearing).
  - **Smoky Reach Breathing:** `reachDelta = Math.sin((t / 4500) * 2π) * 9.5` (`4.5s` calm sinusoidal breath weighted by `Math.sin(baseOffset / 100 * π)` so `0%` Neon and `100%` Jet Black stay anchored while middle garnet/maroon/espresso stops breathe `±9.5%`).
  - **Pointer Hover Physics:** Spring `stiffness: 70`, `damping: 26`, `mass: 1.05`; perpendicular tilt `±7°`; parallel reach shift `±6.5%`; smoke origin shift `±11%`.
  - **5-Layer Visual Stack:** 11-stop `linear-gradient` + red-origin `ellipse 100% 75%` + black-end `ellipse 105% 80%` + rotating `conic-gradient` silk fold + `3.5%` `feTurbulence` grain (`baseFrequency="0.72"`, `numOctaves="2"`).

### Extracted Standalone Deliverables
1. **`Red and Black gradient/`** — Ready-to-use locked `A7` component & palette package:
   - `crimson-smoke-palette.ts` (11-stop `Crimson Smoke Silk` palette, 8 orientation specs, `A7` motion config)
   - `crimson-smoke-background.tsx` (standalone `<CrimsonSmokeBackground />` React component)
   - `README.md` (integration guide)
   - `draw.rnote` (polished Rnote visual guideline with exact color swatches, 8 compass bearings, and layer specs)
2. **`gradient template/`** — Color-agnostic reusable template of the exact same `A7` engine:
   - `gradient-template-palette.ts` (colorless 11-slot structural schema + 8 orientations + `A7` motion config)
   - `gradient-template-background.tsx` (theme-driven `<GradientTemplateBackground theme={...} />` component with `withAlpha` overlay derivation and zero hardcoded colors)
   - `README.md` (how to plug in any custom palette)
   - `draw.rnote` (polished colorless architectural guideline for Rnote)

---

## 5. Saved Liked Patterns & Grids (Archive)

### A. Mirrored Linear-Gradient Grids (v7.1 — On Hold)
Placed on hold when moving to the single background; uses `MirroredLinearGridSvg` (`1200×1200` integer SVG `<pattern>` with 7-stop smoothstep interpolation into `#000000`):
- `B1` (`2×2` Diagonal Black-Diamond), `B2` (`3×6` Neon Mirrored Grid), `B3` (`2×3` Horizontal Scarlet Bands), `B4` (`2×2` Silk-Sheen Diagonal Grid), `B5` (`3×2` Vertical Ember Pillars), `B6` (`2×3` Inverted Garnet-Diamond Grid).

### B. Earlier Silk & Atmospheric Patterns (v5 Archive)
1. **`B1` — Silk Aurora Fold (`silk-aurora` + `silk-aurora` wave overlay):** 4 CSS layers + 2 SVG `<linearGradient>` aurora wave paths.
2. **`B3` — Scarlet Silk Ribbon (`silk-neon`):** Opposite-corner `ellipse 95% 75%` drapes + `conic-gradient` sheen.
3. **`B4` — Silk Corner Mesh (`silk-mesh`):** 4-stop feathered `ellipse 110% 80%` corner drapes + `conic-gradient` velvet fold.
4. **`B6` — Multi-Circle Cloud (`multi-circle-cloud`):** 3 large overlapping radial washes (`78%`, `74%`, `82%`) over a `135°` silk linear sheen.

### How to Shortlist or Reuse a Template
1. **Shortlist in the Lab:** Delete unwanted presets from `GRADIENT_BLOCKS` in `Exp/src/data/gradient-blocks.ts`. `getGridClass` in `GradientLab` automatically rebalances (`1` col, `2` cols, `3` cols, `2×2`, or `3×2`).
2. **Reuse in Another Website:** Copy `GradientBlock` (`Exp/src/components/gradient-block.tsx`) and your chosen preset object from `GRADIENT_BLOCKS`, then render `<GradientBlock preset={chosenPreset} hideChrome />` inside a `fixed inset-0 -z-10` or container wrapper.

---

## 6. User Preferences (Likes & Dislikes)

### Likes
- **Color Direction:** Red-and-black themes with distinct shade variations per block (dark crimson, neon red, bright scarlet, maroon, ruby ember, deep garnet).
- **Texture & Transition Feel:** **Smooth, gradual transitions** like `uiGradients` `#Coal` (`#eb5757 → #000000` full-span gradual fade with zero sharp creases or abrupt drops into black), **Silk Colour Mesh** smoothness (`B4` `Velvet Maroon` silk texture is a favorite), and **smooth merging between sub-grid cells** so tiles flow into one another instead of showing harsh seams.
- **Liked Saved Patterns:**
  - **#1 Favorite (`Crimson Smoke Silk`):** 11-stop smoky-silk linear gradient (`Neon → Deep Garnet → Dark Red → Maroon → Espresso Black → Black → Jet Black`) with bridge tones and anti-banding fractal grain.
  - `v5` archive patterns from `B1` (`silk-aurora`), `B3` (`silk-neon`), `B4` (`silk-mesh`), and `B6` (`multi-circle-cloud`) — archived in Section 5.
- **Interactivity:** Mouse-reactive gradients that glide smoothly on hover with calm, silky spring physics.
- **Preview Workflow:**
  - Fullscreen preview mode (`Esc` exit, `←` / `→` cycling, `H` hide HUD) to test how a background feels across a full viewport.
  - Responsive **grid layout** (`2×3` on desktop) so cards have balanced proportions.
  - Easy shortlisting down to 1–2 favorites.
- **Future Additions Planned:** Grids and additional background UI layers once base gradient templates are shortlisted.

### Dislikes
- **Multi-Circle S-Mesh (`B5` `multi-circle-scurve` from v5):** Disliked (`"I dont like b5, its a lil weird"`) — removed from active grid.
- **Hard Sub-Block Seams:** Dislikes unmerged tiled cells where one tile ends in black and the adjacent tile starts abruptly in bright red.
- **Center Bulbs / Repetitive Circle Spots:** Strongly dislikes the harsh round spotlight "bulb" look—especially having a circular bulb sitting in the middle or repeated across every block (`"remove the bubl in the centre one , I hate it , looks ugly"`, `"u have the same bubl or circle gradint in all 5 blocks"`).
- **Skinny Vertical Columns:** Dislikes tall narrow side-by-side column layouts for many blocks because each block looks like a thin stick.
- **Extension Interference:** Browser extensions like Dark Reader mutating inline CSS gradients (`darkreader-lock` + post-hydration rendering applied).

---

## 7. Iteration Log
1. **v1 — Initial 5-Column Sketch (`draw.rnote` → Next.js app):** Built 5 vertical columns (`B1`–`B5`) with red-and-black radial/spotlight gradients and fullscreen preview.
2. **v2 — Hydration & Color Integrity Fix:** Diagnosed Dark Reader hydration mismatch and color dimming; added `darkreader-lock` metadata and `suppressHydrationWarning` on `<html>`.
3. **v3 — 6-Block Grid, Basic Types & Bulb Removal:** Replaced skinny vertical columns with a `3×2` responsive grid (`B1`–`B6`), removed the fixed `50% 50%` ambient center circle overlay and hot center bulbs, assigned each block a distinct basic gradient type, and created `Exp/Report.md`.
4. **v4 — Complex Multi-Gradient & Wave Upgrade:** Upgraded all 6 blocks to multi-layered CSS gradient stacks (`3`–`6` layers per block) and added Motion-animated SVG gradient wave ribbons (`Aurora Waves` on `B1`, `Fluid Sine Waves` on `B3`).
5. **v5 — Silk Mesh Iterations & Multi-Circle S-Curve Meshes:** Expanded `Silk Corner Mesh` (`B4`) into 4 silk variations (`B1`–`B4`), added 2 soft multi-circle meshes (`B5` following `draw.rnote` Block 4's S-curve flow, `B6` atmospheric garnet cloud), softened spring physics and multi-stop alpha feathering for smooth gradual transitions, and logged these preferences in `Exp/Report.md`.
6. **v5.1 — B5/B6 CSS Syntax Fix & Extension-Safe Hydration:** Fixed invalid `radial-gradient(circle <pct> ...)` syntax in `B5`/`B6` (replaced with valid `62% 62%`–`82% 82%` radial radii so both render properly), and deferred inline gradient styles + `<WaveLayers>` SVG stops until after hydration via `useSyncExternalStore` so Dark Reader cannot trigger hydration mismatches.
7. **v5.2 — B3 Linear Gradient:** Switched `B3` (`Scarlet Horizon`) to a pure dual-layer smooth multi-stop `linear-gradient` (`silk-linear`, no wave overlay).
8. **v5.3 — B3 Top-Left Red to Bottom-Right Black:** Anchored `B3` (`silk-linear`) at `135deg` (`to bottom right`) so vibrant scarlet starts in the top-left and fades gradually into charcoal black at the bottom-right while staying responsive on hover.
9. **v5.4 — Swap B2/B3 Gradients & 30–40% Linear Red Ratio:** Swapped `silk-linear` onto `B2` (`Neon Cyber Red`) and `silk-neon` onto `B3` (`Scarlet Horizon`), and tightened `silk-linear` stops so red occupies `30%–40%` from the top-left with the remaining `60%–70%` fading into pure black.
10. **v5.5 — Rebalance B2 Linear to 50/50:** Adjusted `silk-linear` stops to a balanced ~50/50 split (`46%–56%` red reach on hover) so black isn't overly dominant.
11. **v5.6 — B3 Invisible Linear Grid (`draw.rnote` Page 2):** Replaced `B3` (`Scarlet Horizon`) with `silk-linear-grid`, an invisible `3×6` tiled grid repeating the `50/50` directional linear gradient (`buildDirectionalLinear`) across all cells.
12. **v5.7 — Move Invisible Linear Grid to B2 & Restore B3:** Moved `silk-linear-grid` onto `B2` (`Neon Cyber Red`) and restored `B3` (`Scarlet Horizon`) back to `silk-neon` (`Scarlet Silk Ribbon`).
13. **v6 — Smoothly Merged Sub-Grid Orientations & Saved Archive:** Archived `v5` liked patterns (`B1`, `B3`, `B4`, `B6`) in Section 5, logged `B5` (`multi-circle-scurve`) under Dislikes, smoothed `B2` (`3×6`) sub-block boundaries via symmetric edge feathering + half-tile offset layers (`buildMergedSubGrid`), explored 6 distinct merged sub-grid orientations (`2×3` diagonal, `3×6` linear, `2×4` horizontal, `2×2` pure silk weave, `4×2` vertical, `3×3` diamond), and kept `B4` as the smooth silk-texture benchmark.
14. **v7 — True Mirrored Linear-Gradient Grids (`draw.rnote` Page 2 Diamonds & Bands):** Replaced translucent overlapping CSS tile layers (which hid black and showed blocky seams) with `MirroredLinearGridSvg` (`2×2` mirrored `<linearGradient>` quadrants inside an SVG `<pattern>`). Adjacent cells now mirror across shared borders (`red` meets `red`, `black` meets `black`), restoring ~50% deep black across all 6 blocks while testing 6 distinct linear-grid orientations (`B4` retains a soft Velvet Maroon silk sheen).
15. **v7.1 — Full-Span Smoothstep Stops (`uiGradients` `#Coal` Reference):** Replaced early `30%/56%` compression stops with a 7-stop smoothstep interpolation (`0% → 18% → 35% → 50% → 65% → 82% → 100%` into `#000000`) via `mixHex` and `useShiftedOffset`, and widened grids (`2×2`, `2×3`, `3×2`) to eliminate sharp mirror creases and abrupt drops into black.
16. **v8 — Single Background (`Final BG plan` from `draw.rnote`):** Put grids on hold in Section 5 and scrapped the multi-block showcase for 1 full-viewport diagonal smoky-silk background (`Crimson Smoke Silk`, `SilkSmokeBackground`) transitioning smoothly across Neon → Deep Garnet → Dark Red → Maroon → Espresso Black → Black → Jet Black using intermediate bridge tones, a mouse-reactive silk fold veil, and anti-banding `feTurbulence` grain.
17. **v9 — Save Favorite Pattern & 8-Orientation Comparison Grid:** Saved `Crimson Smoke Silk` as the #1 Favorite Pattern in Section 4 and built a `4×2` responsive grid (`B1`–`B8`) rendering all 8 directional orientations (`TL→BR`, `BR→TL`, `TR→BL`, `BL→TR`, `L→R`, `R→L`, `T→B`, `B→T`) with unified vector-projected hover physics and fullscreen preview.
18. **v10 — `3×3` 8-Orientation Animation Matrix (`A1`–`A9`):** Saved full `B1`–`B8` compass slot, travel vector, and origin coordinates in `gradient-blocks.ts` & Section 4, and replaced the static grid with a `3×3` matrix combining 3 layout columns (`Single Canvas`, `4×2 Mosaic`, `Hybrid System`) × 3 motion rows (`Continuous Orbit`, `8-Step Sequence`, `Smoky Breathing`) driven at 60fps via Motion `useTime` + `useTransform`.
19. **v11 — Lock `A7` (`Single · Breathing Orbit`) & Extract Reusable Folders:** Locked `A7` as the #1 final background in `Exp`, completed `Exp/Report.md`, and extracted two standalone folders at the repository root—`Red and Black gradient/` (ready-to-use locked `Crimson Smoke Silk` implementation) and `gradient template/` (color-agnostic reusable template)—each accompanied by a polished `draw.rnote` guideline diagram.
