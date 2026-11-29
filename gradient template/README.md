# Gradient Template (Colorless Smoky Breathing Orbit)

Color-agnostic reusable template of the locked **`A7 — Single · Breathing Orbit`** background engine. Every gradient stop, atmospheric smoke glow, shadow veil, and conic silk fold derives dynamically from your `theme` object—zero brand colors are hardcoded.

## Files Included
- `gradient-template-palette.ts` — Neutral grayscale 11-stop structural skeleton (`TEMPLATE_STOP_SLOTS`), 8 orientation specs (`TEMPLATE_EIGHT_ORIENTATIONS`), spring physics (`70 / 26 / 1.05`), and `GradientThemePalette` type.
- `gradient-template-background.tsx` — Standalone React / Next.js component (`<GradientTemplateBackground />`) with `hexWithAlpha` overlay derivation and `motion/react` animation.
- `draw.rnote` — Polished neutral Rnote architectural diagram showing the 11 stop slots (`0%..100%`), 8 compass orientations (`0°..315°`), and 5-layer formulas.

## Requirements
- `react` (`18+` or `19+`)
- `motion` (`motion/react`)
- Tailwind CSS (or equivalent utility classes for `fixed inset-0 -z-10 overflow-hidden`)

## How to Apply Your Own Colors
1. Copy `gradient-template-palette.ts` and `gradient-template-background.tsx` into your project.
2. Create a `GradientThemePalette` object replacing the 11 stop hex values (`Stop 1` brightest highlight → `Stop 11` deepest base) and the 6 `layers` hex tokens (`originGlowPrimaryHex`, `originGlowSecondaryHex`, `endShadowPrimaryHex`, `endShadowSecondaryHex`, `silkFoldPrimaryHex`, `silkFoldSecondaryHex`).
3. Render `<GradientTemplateBackground theme={myCustomTheme} />`.

### Example Custom Palette
```tsx
import { GradientTemplateBackground } from "./gradient-template-background";
import {
  NEUTRAL_TEMPLATE_THEME,
  type GradientThemePalette,
} from "./gradient-template-palette";

const MY_THEME: GradientThemePalette = {
  ...NEUTRAL_TEMPLATE_THEME,
  id: "custom-ocean",
  name: "Custom Theme",
  baseColor: "#020617",
  stops: [
    { role: "Stop 1 — Key Highlight", hex: "#22d3ee", baseOffset: 0, isKeyStop: true },
    { role: "Stop 2 — Bridge", hex: "#14b8a6", baseOffset: 8, isKeyStop: false },
    { role: "Stop 3 — Key Secondary", hex: "#0891b2", baseOffset: 16, isKeyStop: true },
    { role: "Stop 4 — Key Mid", hex: "#0e7490", baseOffset: 26, isKeyStop: true },
    { role: "Stop 5 — Bridge", hex: "#155e75", baseOffset: 33, isKeyStop: false },
    { role: "Stop 6 — Key Deep", hex: "#164e63", baseOffset: 41, isKeyStop: true },
    { role: "Stop 7 — Bridge", hex: "#0f3a4a", baseOffset: 52, isKeyStop: false },
    { role: "Stop 8 — Key Dark", hex: "#0b2536", baseOffset: 63, isKeyStop: true },
    { role: "Stop 9 — Bridge", hex: "#071826", baseOffset: 74, isKeyStop: false },
    { role: "Stop 10 — Near-Base", hex: "#030c1a", baseOffset: 86, isKeyStop: true },
    { role: "Stop 11 — Base End", hex: "#020617", baseOffset: 100, isKeyStop: true },
  ],
  layers: {
    originGlowPrimaryHex: "#22d3ee",
    originGlowSecondaryHex: "#0891b2",
    endShadowPrimaryHex: "#000000",
    endShadowSecondaryHex: "#071826",
    silkFoldPrimaryHex: "#164e63",
    silkFoldSecondaryHex: "#0e7490",
  },
};

export function Background() {
  return <GradientTemplateBackground theme={MY_THEME} />;
}
```
