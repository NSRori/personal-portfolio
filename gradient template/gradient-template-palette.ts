export interface ColorStopSlot {
  /** Semantic role in the 11-stop smoky fade (e.g. "Stop 1 — Primary Highlight"). */
  readonly role: string;
  /** Hex color (#rrggbb or #rgb). Replace neutral grayscale values with your palette. */
  readonly hex: string;
  /** Base linear stop percentage (0..100). */
  readonly baseOffset: number;
  /** True for key palette colors; false for intermediate transition bridges. */
  readonly isKeyStop: boolean;
}

export interface SpringPhysics {
  readonly stiffness: number;
  readonly damping: number;
  readonly mass: number;
}

export interface OrientationTemplateSpec {
  readonly id: string;
  readonly name: string;
  readonly orientationLabel: string;
  readonly baseAngle: number;
  readonly clockwiseIndex: number;
  readonly travelVector: { readonly ux: number; readonly uy: number };
}

export interface AtmosphericLayerColors {
  /** Soft origin smoke ellipse primary hex (rendered at ~17% opacity). */
  readonly originGlowPrimaryHex: string;
  /** Soft origin smoke ellipse secondary hex (rendered at ~10% opacity). */
  readonly originGlowSecondaryHex: string;
  /** Dark/end shadow ellipse primary hex (rendered at ~58% opacity). */
  readonly endShadowPrimaryHex: string;
  /** Dark/end shadow ellipse secondary hex (rendered at ~31% opacity). */
  readonly endShadowSecondaryHex: string;
  /** Conic silk fold primary hex (rendered at ~15% opacity). */
  readonly silkFoldPrimaryHex: string;
  /** Conic silk fold secondary hex (rendered at ~10% opacity). */
  readonly silkFoldSecondaryHex: string;
}

export interface GradientThemePalette {
  readonly id: string;
  readonly name: string;
  readonly baseColor: string;
  readonly stops: readonly ColorStopSlot[];
  readonly layers: AtmosphericLayerColors;
  readonly spring: SpringPhysics;
  readonly restingPoint: { readonly x: number; readonly y: number };
  /** Full 360-degree clockwise 8-orientation orbit duration in milliseconds. */
  readonly orbitCycleMs: number;
  /** Smoky stop-reach sinusoidal breathing cycle duration in milliseconds. */
  readonly breathCycleMs: number;
  /** Maximum bell-weighted stop reach displacement (+/- percentage points). */
  readonly breathAmplitude: number;
  /** SVG feTurbulence anti-banding grain opacity (0..1). */
  readonly grainOpacity: number;
}

/**
 * Neutral colorless 11-stop structural skeleton.
 * Replace each hex value with your target theme palette while preserving baseOffset spacing.
 */
export const TEMPLATE_STOP_SLOTS: readonly ColorStopSlot[] = [
  { role: "Stop 1 — Key Highlight", hex: "#e5e5e5", baseOffset: 0, isKeyStop: true },
  { role: "Stop 2 — Highlight→Secondary Bridge", hex: "#cccccc", baseOffset: 8, isKeyStop: false },
  { role: "Stop 3 — Key Secondary Tone", hex: "#b3b3b3", baseOffset: 16, isKeyStop: true },
  { role: "Stop 4 — Key Mid Tone", hex: "#949494", baseOffset: 26, isKeyStop: true },
  { role: "Stop 5 — Mid→Deep Bridge", hex: "#7d7d7d", baseOffset: 33, isKeyStop: false },
  { role: "Stop 6 — Key Deep Tone", hex: "#666666", baseOffset: 41, isKeyStop: true },
  { role: "Stop 7 — Deep→Shadow Bridge", hex: "#474747", baseOffset: 52, isKeyStop: false },
  { role: "Stop 8 — Key Dark Shadow", hex: "#292929", baseOffset: 63, isKeyStop: true },
  { role: "Stop 9 — Shadow→Base Bridge", hex: "#171717", baseOffset: 74, isKeyStop: false },
  { role: "Stop 10 — Key Near-Base", hex: "#0a0a0a", baseOffset: 86, isKeyStop: true },
  { role: "Stop 11 — Key Base End", hex: "#010101", baseOffset: 100, isKeyStop: true },
] as const;

export const TEMPLATE_SILK_SPRING: SpringPhysics = {
  stiffness: 70,
  damping: 26,
  mass: 1.05,
};

/**
 * Colorless 8-orientation compass sequence traversed during the orbit animation.
 */
export const TEMPLATE_EIGHT_ORIENTATIONS: readonly OrientationTemplateSpec[] = [
  { id: "B8", name: "Bottom → Top", orientationLabel: "B → T (0°)", baseAngle: 0, clockwiseIndex: 0, travelVector: { ux: 0, uy: -1 } },
  { id: "B4", name: "Bottom-Left → Top-Right", orientationLabel: "BL → TR (45°)", baseAngle: 45, clockwiseIndex: 1, travelVector: { ux: 0.707, uy: -0.707 } },
  { id: "B5", name: "Left → Right", orientationLabel: "L → R (90°)", baseAngle: 90, clockwiseIndex: 2, travelVector: { ux: 1, uy: 0 } },
  { id: "B1", name: "Top-Left → Bottom-Right", orientationLabel: "TL → BR (135°)", baseAngle: 135, clockwiseIndex: 3, travelVector: { ux: 0.707, uy: 0.707 } },
  { id: "B7", name: "Top → Bottom", orientationLabel: "T → B (180°)", baseAngle: 180, clockwiseIndex: 4, travelVector: { ux: 0, uy: 1 } },
  { id: "B3", name: "Top-Right → Bottom-Left", orientationLabel: "TR → BL (225°)", baseAngle: 225, clockwiseIndex: 5, travelVector: { ux: -0.707, uy: 0.707 } },
  { id: "B6", name: "Right → Left", orientationLabel: "R → L (270°)", baseAngle: 270, clockwiseIndex: 6, travelVector: { ux: -1, uy: 0 } },
  { id: "B2", name: "Bottom-Right → Top-Left", orientationLabel: "BR → TL (315°)", baseAngle: 315, clockwiseIndex: 7, travelVector: { ux: -0.707, uy: -0.707 } },
] as const;

/**
 * Default neutral grayscale template theme (zero baked-in brand colors).
 * Pass a customized GradientThemePalette object to <GradientTemplateBackground theme={...} />.
 */
export const NEUTRAL_TEMPLATE_THEME: GradientThemePalette = {
  id: "A7-template",
  name: "Smoky Breathing Orbit (Colorless Template)",
  baseColor: "#010101",
  stops: TEMPLATE_STOP_SLOTS,
  layers: {
    originGlowPrimaryHex: "#e5e5e5",
    originGlowSecondaryHex: "#b3b3b3",
    endShadowPrimaryHex: "#000000",
    endShadowSecondaryHex: "#171717",
    silkFoldPrimaryHex: "#666666",
    silkFoldSecondaryHex: "#949494",
  },
  spring: TEMPLATE_SILK_SPRING,
  restingPoint: { x: 50, y: 50 },
  orbitCycleMs: 24000,
  breathCycleMs: 4500,
  breathAmplitude: 9.5,
  grainOpacity: 0.035,
};
