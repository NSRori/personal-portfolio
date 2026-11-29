# Red and Black Gradient (`Crimson Smoke Silk` — Locked `A7`)

Standalone, ready-to-use implementation of the locked **`A7 — Single · Breathing Orbit`** background animation.

## Files Included
- `crimson-smoke-palette.ts` — Locked 11-stop `Crimson Smoke Silk` color palette (`#ff0f39` → `#010101`), all 8 compass orientations (`B8 → B4 → B5 → B1 → B7 → B3 → B6 → B2`), spring physics (`70 / 26 / 1.05`), and `A7` animation timing (`24s` orbit, `4.5s` `±9.5%` breathing).
- `crimson-smoke-background.tsx` — Standalone React / Next.js component (`<CrimsonSmokeBackground />`) using `motion/react`.
- `draw.rnote` — Polished visual Rnote guideline diagram showing the exact color swatches, 8 compass orientations, and 5-layer stack.

## Requirements
- `react` (`18+` or `19+`)
- `motion` (`motion/react`)
- Tailwind CSS (or equivalent utility classes for `fixed inset-0 -z-10 overflow-hidden`)

## Quick Usage (Next.js App Router / React)
Copy `crimson-smoke-palette.ts` and `crimson-smoke-background.tsx` into your project (e.g., `src/components/background/`), then render:

```tsx
import { CrimsonSmokeBackground } from "@/components/background/crimson-smoke-background";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <CrimsonSmokeBackground />
      {children}
    </>
  );
}
```

> **Tip:** Add `<meta name="darkreader-lock" />` in your document `<head>` and `suppressHydrationWarning` on `<html>` to keep Dark Reader from altering the red/black palette.

### Container Mode (Non-Fullscreen)
```tsx
<div className="relative h-96 w-full overflow-hidden rounded-2xl">
  <CrimsonSmokeBackground fixedFullscreen={false} initialAngle={135} />
</div>
```

## Locked 11-Stop Palette (`CRIMSON_SMOKE_STOPS`)
| Stop | Name | Hex | Base Offset | Role |
| --- | --- | --- | --- | --- |
| 1 | **Neon** | `#ff0f39` | `0%` | Primary key glow |
| 2 | Neon-Garnet Bridge | `#d41337` | `8%` | Ruby transition bridge |
| 3 | **Deep Garnet** | `#a61635` | `16%` | Rich garnet key tone |
| 4 | **Dark Red** | `#8f0b19` | `26%` | Deep crimson key tone |
| 5 | Garnet-Maroon Bridge | `#7e0e23` | `33%` | Soft transition bridge |
| 6 | **Maroon** | `#6a1027` | `41%` | Velvet maroon midtone |
| 7 | Maroon-Espresso Bridge | `#420917` | `52%` | Wine-espresso bridge |
| 8 | **Espresso Black** | `#21050b` | `63%` | Warm dark espresso |
| 9 | Espresso-Black Bridge | `#100306` | `74%` | Deep shadow bridge |
| 10 | **Black** | `#060203` | `86%` | Near-neutral deep black |
| 11 | **Jet Black** | `#010101` | `100%` | Anchored dark end |
