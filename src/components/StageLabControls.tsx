"use client";

import { useId } from "react";

export type RainDensityLevel = "low" | "medium" | "high";
export type RimGlowLevel = "subtle" | "balanced" | "vivid";

export interface StageLabSettings {
  readonly rainDensity: RainDensityLevel;
  readonly rimIntensity: RimGlowLevel;
  readonly showGridWireframes: boolean;
  readonly forceReducedMotion: boolean;
}

export interface StageLabControlsProps {
  readonly isOpen: boolean;
  readonly settings: StageLabSettings;
  readonly onUpdateSettings: (next: Partial<StageLabSettings>) => void;
  readonly onClose: () => void;
}

const DENSITY_OPTIONS: readonly RainDensityLevel[] = ["low", "medium", "high"];
const RIM_OPTIONS: readonly RimGlowLevel[] = ["subtle", "balanced", "vivid"];

/**
 * B2 Stage Lab micro-controls letting visitors inspect rain density,
 * crimson rim lighting, editorial wireframe grid, and reduced-motion behavior.
 */
export function StageLabControls({
  isOpen,
  settings,
  onUpdateSettings,
  onClose,
}: StageLabControlsProps) {
  const headingId = useId();

  if (!isOpen) return null;

  return (
    <aside
      role="region"
      aria-labelledby={headingId}
      className="fixed top-14 right-4 z-40 w-[min(92vw,310px)] rounded-2xl border border-[#ff0f39]/50 bg-neutral-950/96 p-4 shadow-[0_20px_55px_rgba(0,0,0,0.92),0_0_24px_rgba(255,15,57,0.16)] sm:right-8 lg:right-12"
    >
      <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2">
        <div>
          <p
            id={headingId}
            className="font-mono text-[11px] tracking-[0.18em] text-[#ff4d6d] uppercase"
          >
            Stage Lab // Controls
          </p>
          <p className="font-sans text-[11px] text-neutral-400">
            Live GPU-budgeted atmosphere toggles
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close Stage Lab"
          className="cursor-pointer rounded-full border border-white/20 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.14em] text-neutral-200 uppercase transition hover:border-[#ff0f39] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
        >
          Close
        </button>
      </div>

      <div className="space-y-3.5">
        {/* Rain / Ember Density */}
        <div className="space-y-1.5">
          <span className="block font-mono text-[10px] tracking-[0.16em] text-neutral-300 uppercase">
            Rain &amp; Ember Density
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {DENSITY_OPTIONS.map((level) => {
              const active = settings.rainDensity === level;
              return (
                <button
                  key={level}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdateSettings({ rainDensity: level })}
                  className={`cursor-pointer rounded-md border py-1 font-mono text-[10px] tracking-[0.12em] uppercase transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] ${
                    active
                      ? "border-[#ff0f39] bg-[#ff0f39]/22 text-white"
                      : "border-white/15 bg-white/[0.03] text-neutral-300 hover:border-white/35 hover:text-white"
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </div>

        {/* Rim Light Intensity */}
        <div className="space-y-1.5">
          <span className="block font-mono text-[10px] tracking-[0.16em] text-neutral-300 uppercase">
            Rim Glow Intensity
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {RIM_OPTIONS.map((level) => {
              const active = settings.rimIntensity === level;
              return (
                <button
                  key={level}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdateSettings({ rimIntensity: level })}
                  className={`cursor-pointer rounded-md border py-1 font-mono text-[10px] tracking-[0.12em] uppercase transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] ${
                    active
                      ? "border-[#ff0f39] bg-[#ff0f39]/22 text-white"
                      : "border-white/15 bg-white/[0.03] text-neutral-300 hover:border-white/35 hover:text-white"
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid Wireframes & Reduced Motion */}
        <div className="space-y-2 pt-1">
          <button
            type="button"
            aria-pressed={settings.showGridWireframes}
            onClick={() =>
              onUpdateSettings({
                showGridWireframes: !settings.showGridWireframes,
              })
            }
            className={`flex w-full cursor-pointer items-center justify-between rounded-lg border px-3 py-2 font-mono text-[11px] tracking-[0.12em] uppercase transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] ${
              settings.showGridWireframes
                ? "border-[#ff0f39]/70 bg-[#ff0f39]/18 text-white"
                : "border-white/15 bg-white/[0.03] text-neutral-200 hover:border-white/35"
            }`}
          >
            <span>Layout Wireframes</span>
            <span className="text-[#ff4d6d]">
              {settings.showGridWireframes ? "ON" : "OFF"}
            </span>
          </button>

          <button
            type="button"
            aria-pressed={settings.forceReducedMotion}
            onClick={() =>
              onUpdateSettings({
                forceReducedMotion: !settings.forceReducedMotion,
              })
            }
            className={`flex w-full cursor-pointer items-center justify-between rounded-lg border px-3 py-2 font-mono text-[11px] tracking-[0.12em] uppercase transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] ${
              settings.forceReducedMotion
                ? "border-[#ff0f39]/70 bg-[#ff0f39]/18 text-white"
                : "border-white/15 bg-white/[0.03] text-neutral-200 hover:border-white/35"
            }`}
          >
            <span>Reduced Motion</span>
            <span className="text-[#ff4d6d]">
              {settings.forceReducedMotion ? "ON" : "AUTO"}
            </span>
          </button>
        </div>
      </div>
    </aside>
  );
}
