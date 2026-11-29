export interface ColorStopSpec {
  readonly label: string;
  readonly hex: string;
  /** Base linear stop percentage (0..100). */
  readonly baseOffset: number;
  /** True for the 7 user-named key shades; false for intermediate bridge tones. */
  readonly isKeyStop: boolean;
}

export interface SpringPhysics {
  readonly stiffness: number;
  readonly damping: number;
  readonly mass: number;
}

export interface OrientationSpec {
  readonly id: string;
  readonly name: string;
  readonly orientationLabel: string;
  readonly baseAngle: number;
  readonly clockwiseIndex: number;
  readonly travelVector: { readonly ux: number; readonly uy: number };
  readonly redOrigin: { readonly x: number; readonly y: number };
  readonly blackEnd: { readonly x: number; readonly y: number };
}

export interface CrimsonSmokeConfig {
  readonly id: string;
  readonly name: string;
  readonly baseColor: string;
  readonly stops: readonly ColorStopSpec[];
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
 * Saved favorite 11-stop Crimson Smoke Silk palette:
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

export const CRIMSON_SILK_SPRING: SpringPhysics = {
  stiffness: 70,
  damping: 26,
  mass: 1.05,
};

/**
 * All 8 saved compass orientations traversed smoothly during the 24s orbit.
 */
export const CRIMSON_EIGHT_ORIENTATIONS: readonly OrientationSpec[] = [
  {
    id: "B8",
    name: "Bottom → Top",
    orientationLabel: "B → T (0°)",
    baseAngle: 0,
    clockwiseIndex: 0,
    travelVector: { ux: 0, uy: -1 },
    redOrigin: { x: 50, y: 86 },
    blackEnd: { x: 50, y: 14 },
  },
  {
    id: "B4",
    name: "Bottom-Left → Top-Right",
    orientationLabel: "BL → TR (45°)",
    baseAngle: 45,
    clockwiseIndex: 1,
    travelVector: { ux: 0.707, uy: -0.707 },
    redOrigin: { x: 24.5, y: 75.5 },
    blackEnd: { x: 75.5, y: 24.5 },
  },
  {
    id: "B5",
    name: "Left → Right",
    orientationLabel: "L → R (90°)",
    baseAngle: 90,
    clockwiseIndex: 2,
    travelVector: { ux: 1, uy: 0 },
    redOrigin: { x: 14, y: 50 },
    blackEnd: { x: 86, y: 50 },
  },
  {
    id: "B1",
    name: "Top-Left → Bottom-Right",
    orientationLabel: "TL → BR (135°)",
    baseAngle: 135,
    clockwiseIndex: 3,
    travelVector: { ux: 0.707, uy: 0.707 },
    redOrigin: { x: 24.5, y: 24.5 },
    blackEnd: { x: 75.5, y: 75.5 },
  },
  {
    id: "B7",
    name: "Top → Bottom",
    orientationLabel: "T → B (180°)",
    baseAngle: 180,
    clockwiseIndex: 4,
    travelVector: { ux: 0, uy: 1 },
    redOrigin: { x: 50, y: 14 },
    blackEnd: { x: 50, y: 86 },
  },
  {
    id: "B3",
    name: "Top-Right → Bottom-Left",
    orientationLabel: "TR → BL (225°)",
    baseAngle: 225,
    clockwiseIndex: 5,
    travelVector: { ux: -0.707, uy: 0.707 },
    redOrigin: { x: 75.5, y: 24.5 },
    blackEnd: { x: 24.5, y: 75.5 },
  },
  {
    id: "B6",
    name: "Right → Left",
    orientationLabel: "R → L (270°)",
    baseAngle: 270,
    clockwiseIndex: 6,
    travelVector: { ux: -1, uy: 0 },
    redOrigin: { x: 86, y: 50 },
    blackEnd: { x: 14, y: 50 },
  },
  {
    id: "B2",
    name: "Bottom-Right → Top-Left",
    orientationLabel: "BR → TL (315°)",
    baseAngle: 315,
    clockwiseIndex: 7,
    travelVector: { ux: -0.707, uy: -0.707 },
    redOrigin: { x: 75.5, y: 75.5 },
    blackEnd: { x: 24.5, y: 24.5 },
  },
] as const;

/**
 * Locked A7 ("Single · Breathing Orbit") final configuration.
 */
export const CRIMSON_SMOKE_A7_CONFIG: CrimsonSmokeConfig = {
  id: "A7",
  name: "Crimson Smoke Silk — Single · Breathing Orbit",
  baseColor: "#010101",
  stops: CRIMSON_SMOKE_STOPS,
  spring: CRIMSON_SILK_SPRING,
  restingPoint: { x: 50, y: 50 },
  orbitCycleMs: 24000,
  breathCycleMs: 4500,
  breathAmplitude: 9.5,
  grainOpacity: 0.035,
};
