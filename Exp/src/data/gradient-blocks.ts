export interface ColorStopSpec {
  readonly label: string;
  readonly hex: string;
  /** Base linear stop percentage (0..100). */
  readonly baseOffset: number;
  /** Whether this stop is one of the primary user-named stops. */
  readonly isKeyStop: boolean;
}

export interface SpringPhysics {
  readonly stiffness: number;
  readonly damping: number;
  readonly mass: number;
}

export interface OrientationBlockPreset {
  readonly id: string;
  readonly name: string;
  readonly orientationLabel: string;
  readonly description: string;
  /** Base CSS linear-gradient angle in degrees (0=B->T, 90=L->R, 135=TL->BR, etc.). */
  readonly baseAngle: number;
  /** Clockwise compass slot (0=0°, 1=45°, ..., 7=315°). */
  readonly clockwiseIndex: number;
  /** Unit travel vector (ux, uy) pointing from Neon red origin toward Jet Black end. */
  readonly travelVector: { readonly ux: number; readonly uy: number };
  /** Resting percentage coordinate of the Neon red smoke origin. */
  readonly redOrigin: { readonly x: number; readonly y: number };
  /** Resting percentage coordinate of the Jet Black shadow end. */
  readonly blackEnd: { readonly x: number; readonly y: number };
  readonly baseColor: string;
  readonly stops: readonly ColorStopSpec[];
  readonly spring: SpringPhysics;
  readonly restingPoint: { readonly x: number; readonly y: number };
}

/**
 * Saved favorite palette ("Crimson Smoke Silk" from draw.rnote "Final BG plan"):
 * Neon -> Deep Garnet -> Dark Red -> Maroon -> Espresso Black -> Black -> Jet Black.
 */
export const CRIMSON_SMOKE_STOPS: readonly ColorStopSpec[] = [
  { label: "Neon", hex: "#ff0f39", baseOffset: 0, isKeyStop: true },
  { label: "Neon-Garnet Bridge", hex: "#d41337", baseOffset: 8, isKeyStop: false },
  { label: "Deep Garnet", hex: "#a61635", baseOffset: 16, isKeyStop: true },
  { label: "Dark Red", hex: "#8f0b19", baseOffset: 26, isKeyStop: true },
  { label: "Garnet-Maroon Bridge", hex: "#7e0e23", baseOffset: 33, isKeyStop: false },
  { label: "Maroon", hex: "#6a1027", baseOffset: 41, isKeyStop: true },
  { label: "Maroon-Espresso Bridge", hex: "#420917", baseOffset: 52, isKeyStop: false },
  { label: "Espresso Black", hex: "#21050b", baseOffset: 63, isKeyStop: true },
  { label: "Espresso-Black Bridge", hex: "#100306", baseOffset: 74, isKeyStop: false },
  { label: "Black", hex: "#060203", baseOffset: 86, isKeyStop: true },
  { label: "Jet Black", hex: "#010101", baseOffset: 100, isKeyStop: true },
] as const;

const SILK_SPRING: SpringPhysics = {
  stiffness: 70,
  damping: 26,
  mass: 1.05,
};

interface OrientationMeta {
  readonly id: string;
  readonly name: string;
  readonly orientationLabel: string;
  readonly description: string;
  readonly baseAngle: number;
  readonly clockwiseIndex: number;
}

const ORIENTATION_SPECS: readonly OrientationMeta[] = [
  {
    id: "B1",
    name: "Top-Left → Bottom-Right",
    orientationLabel: "TL → BR (135°)",
    description: "Original Final BG plan: Neon top-left melting into Jet Black bottom-right.",
    baseAngle: 135,
    clockwiseIndex: 3,
  },
  {
    id: "B2",
    name: "Bottom-Right → Top-Left",
    orientationLabel: "BR → TL (315°)",
    description: "Inverted diagonal: Neon rising from bottom-right into Jet Black top-left.",
    baseAngle: 315,
    clockwiseIndex: 7,
  },
  {
    id: "B3",
    name: "Top-Right → Bottom-Left",
    orientationLabel: "TR → BL (225°)",
    description: "Opposite diagonal: Neon sweeping from top-right to Jet Black bottom-left.",
    baseAngle: 225,
    clockwiseIndex: 5,
  },
  {
    id: "B4",
    name: "Bottom-Left → Top-Right",
    orientationLabel: "BL → TR (45°)",
    description: "Ascending diagonal: Neon lifting from bottom-left into Jet Black top-right.",
    baseAngle: 45,
    clockwiseIndex: 1,
  },
  {
    id: "B5",
    name: "Left → Right",
    orientationLabel: "L → R (90°)",
    description: "Horizontal flow: Neon anchored left fading gradually to Jet Black right.",
    baseAngle: 90,
    clockwiseIndex: 2,
  },
  {
    id: "B6",
    name: "Right → Left",
    orientationLabel: "R → L (270°)",
    description: "Reverse horizontal: Neon anchored right fading gradually to Jet Black left.",
    baseAngle: 270,
    clockwiseIndex: 6,
  },
  {
    id: "B7",
    name: "Top → Bottom",
    orientationLabel: "T → B (180°)",
    description: "Vertical drop: Neon glowing at the top edge descending into Jet Black below.",
    baseAngle: 180,
    clockwiseIndex: 4,
  },
  {
    id: "B8",
    name: "Bottom → Top",
    orientationLabel: "B → T (0°)",
    description: "Vertical rise: Neon rising from the bottom edge into deep Jet Black above.",
    baseAngle: 0,
    clockwiseIndex: 0,
  },
] as const;

function round3(value: number): number {
  return Math.round(value * 1000) / 1000;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * All 8 compass orientations (4 diagonals + 4 cardinals) using the saved Crimson Smoke Silk palette.
 * Remove entries from ORIENTATION_SPECS to shortlist your favorite orientations.
 */
export const ORIENTATION_BLOCKS: readonly OrientationBlockPreset[] =
  ORIENTATION_SPECS.map((spec) => {
    const rad = (spec.baseAngle * Math.PI) / 180;
    const ux = round3(Math.sin(rad));
    const uy = round3(-Math.cos(rad));
    return {
      ...spec,
      travelVector: { ux, uy },
      redOrigin: { x: round1(50 - ux * 36), y: round1(50 - uy * 36) },
      blackEnd: { x: round1(50 + ux * 36), y: round1(50 + uy * 36) },
      baseColor: "#010101",
      stops: CRIMSON_SMOKE_STOPS,
      spring: SILK_SPRING,
      restingPoint: { x: 50, y: 50 },
    };
  });

/**
 * All 8 saved orientations ordered clockwise starting from Bottom -> Top (0°):
 * B8 (0°) -> B4 (45°) -> B5 (90°) -> B1 (135°) -> B7 (180°) -> B3 (225°) -> B6 (270°) -> B2 (315°).
 */
export const CLOCKWISE_ORIENTATION_BLOCKS: readonly OrientationBlockPreset[] = [
  ...ORIENTATION_BLOCKS,
].sort((a, b) => a.clockwiseIndex - b.clockwiseIndex);

export type AnimationLayoutMode = "single" | "mosaic" | "hybrid";
export type AnimationMotionStyle = "orbit" | "compass-step" | "breathing-wave";

export interface AnimationDesignPreset {
  readonly id: string;
  readonly name: string;
  readonly layoutMode: AnimationLayoutMode;
  readonly layoutLabel: string;
  readonly motionStyle: AnimationMotionStyle;
  readonly motionLabel: string;
  readonly cycleMs: number;
  readonly description: string;
  readonly stops: readonly ColorStopSpec[];
  readonly spring: SpringPhysics;
}

/**
 * 3x3 matrix combining the 3 layout architectures (columns) x 3 motion designs (rows)
 * built from all 8 saved Crimson Smoke Silk orientations.
 */
export const ANIMATION_DESIGN_PRESETS: readonly AnimationDesignPreset[] = [
  // Row 1: Continuous Clockwise Orbit
  {
    id: "A1",
    name: "Single · Orbit Sweep",
    layoutMode: "single",
    layoutLabel: "Single Canvas",
    motionStyle: "orbit",
    motionLabel: "Continuous Orbit",
    cycleMs: 18000,
    description:
      "One seamless Crimson Smoke Silk canvas rotating continuously through all 8 compass orientations.",
    stops: CRIMSON_SMOKE_STOPS,
    spring: SILK_SPRING,
  },
  {
    id: "A2",
    name: "Mosaic · Synced Orbit",
    layoutMode: "mosaic",
    layoutLabel: "4×2 Mosaic",
    motionStyle: "orbit",
    motionLabel: "Continuous Orbit",
    cycleMs: 18000,
    description:
      "All 8 B1–B8 tiles keep their relative compass offsets while orbiting clockwise in unison.",
    stops: CRIMSON_SMOKE_STOPS,
    spring: SILK_SPRING,
  },
  {
    id: "A3",
    name: "Hybrid · Phase Cascade",
    layoutMode: "hybrid",
    layoutLabel: "Hybrid System",
    motionStyle: "orbit",
    motionLabel: "Continuous Orbit",
    cycleMs: 16000,
    description:
      "8 tiles orbit with a 45° staggered wave delay across the 4×2 grid under a drifting crimson aura.",
    stops: CRIMSON_SMOKE_STOPS,
    spring: SILK_SPRING,
  },
  // Row 2: 8-Step Compass Sequence
  {
    id: "A4",
    name: "Single · 8-Beat Compass",
    layoutMode: "single",
    layoutLabel: "Single Canvas",
    motionStyle: "compass-step",
    motionLabel: "8-Step Sequence",
    cycleMs: 19200,
    description:
      "Glides smoothly between each of the 8 exact compass bearings (B8→B4→B5→B1→B7→B3→B6→B2) with brief pauses.",
    stops: CRIMSON_SMOKE_STOPS,
    spring: SILK_SPRING,
  },
  {
    id: "A5",
    name: "Mosaic · Compass Beacon",
    layoutMode: "mosaic",
    layoutLabel: "4×2 Mosaic",
    motionStyle: "compass-step",
    motionLabel: "8-Step Sequence",
    cycleMs: 19200,
    description:
      "Each of the 8 fixed tiles surges softly in clockwise compass order as a roving silk spotlight passes through.",
    stops: CRIMSON_SMOKE_STOPS,
    spring: SILK_SPRING,
  },
  {
    id: "A6",
    name: "Hybrid · Rotating Cells",
    layoutMode: "hybrid",
    layoutLabel: "Hybrid System",
    motionStyle: "compass-step",
    motionLabel: "8-Step Sequence",
    cycleMs: 19200,
    description:
      "All 8 orientations march one step forward around the 4×2 grid every beat while glowing at the lead slot.",
    stops: CRIMSON_SMOKE_STOPS,
    spring: SILK_SPRING,
  },
  // Row 3: Smoky Breathing Wave
  {
    id: "A7",
    name: "Single · Breathing Orbit",
    layoutMode: "single",
    layoutLabel: "Single Canvas",
    motionStyle: "breathing-wave",
    motionLabel: "Smoky Breathing",
    cycleMs: 24000,
    description:
      "Slow 8-orientation rotation paired with calm bell-weighted smoky reach breathing across the full canvas.",
    stops: CRIMSON_SMOKE_STOPS,
    spring: SILK_SPRING,
  },
  {
    id: "A8",
    name: "Mosaic · Tidal Silk Wave",
    layoutMode: "mosaic",
    layoutLabel: "4×2 Mosaic",
    motionStyle: "breathing-wave",
    motionLabel: "Smoky Breathing",
    cycleMs: 5200,
    description:
      "All 8 fixed orientations stay anchored while a diagonal tidal wave breathes Crimson reach across the grid.",
    stops: CRIMSON_SMOKE_STOPS,
    spring: SILK_SPRING,
  },
  {
    id: "A9",
    name: "Hybrid · Counter-Flow Horizon",
    layoutMode: "hybrid",
    layoutLabel: "Hybrid System",
    motionStyle: "breathing-wave",
    motionLabel: "Smoky Breathing",
    cycleMs: 7200,
    description:
      "Diagonal row (B1–B4) and cardinal row (B5–B8) sway and breathe in calm opposing phases with shared silk mist.",
    stops: CRIMSON_SMOKE_STOPS,
    spring: SILK_SPRING,
  },
] as const;

/**
 * Locked #1 favorite background animation selected from the 3x3 matrix (v11):
 * A7 — Single · Breathing Orbit.
 */
export const LOCKED_FAVORITE_PRESET: AnimationDesignPreset =
  ANIMATION_DESIGN_PRESETS[6]!;
