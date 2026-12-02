"use client";

import type { ReactNode } from "react";
import { AvatarDissolve } from "@/components/AvatarDissolve";
import { MottoReel } from "@/components/MottoReel";
import type {
  RainDensityLevel,
  RimGlowLevel,
} from "@/components/StageLabControls";

export interface AvatarStageSlotProps {
  readonly avatarSrc: string;
  readonly avatarAlt: string;
  readonly isDimmed?: boolean;
  readonly isReelPaused?: boolean;
  readonly rainDensity?: RainDensityLevel;
  readonly rimIntensity?: RimGlowLevel;
  readonly forceReducedMotion?: boolean;
  /**
   * Drop-in target for future 2.5D depth-map parallax or `.glb` 3D scene (`exp/3d-avatar`).
   * Defaults to the 2D `AvatarDissolve` portrait cutout.
   */
  readonly mediaSlot?: ReactNode;
  readonly className?: string;
}

/**
 * Reserved desktop center-column stage container (`>= 1024px`) with locked
 * bounding box and z-index layers (`z-0` rim, `z-10` media, `z-20` chest scrim, `z-30` motto).
 */
export function AvatarStageSlot({
  avatarSrc,
  avatarAlt,
  isDimmed = false,
  isReelPaused = false,
  rainDensity = "medium",
  rimIntensity = "balanced",
  forceReducedMotion = false,
  mediaSlot,
  className = "",
}: AvatarStageSlotProps) {
  const rimOpacityClass =
    rimIntensity === "subtle"
      ? "opacity-40"
      : rimIntensity === "vivid"
        ? "opacity-95"
        : "opacity-70";

  return (
    <div
      className={`relative flex h-full min-h-0 w-full items-center justify-center overflow-hidden select-none ${className}`.trim()}
    >
      {/* z-0: Background / rim lighting layer */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_68%_54%_at_50%_42%,rgba(255,15,57,0.22)_0%,rgba(143,11,25,0.1)_45%,transparent_76%)] transition-opacity duration-200 ${rimOpacityClass}`}
      />

      {/* z-10: Avatar media layer (locked bounding slot for future 2.5D/3D swap) */}
      <div className="relative z-10 flex h-full min-h-0 w-full max-w-[540px] items-center justify-center">
        {mediaSlot ?? (
          <AvatarDissolve
            avatarSrc={avatarSrc}
            avatarAlt={avatarAlt}
            isDimmed={isDimmed}
            rainDensity={rainDensity}
            rimIntensity={rimIntensity}
            forceReducedMotion={forceReducedMotion}
          />
        )}
      </div>

      {/* z-20: Chest/abdomen vertical gradient scrim for guaranteed motto legibility */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[44%] bg-gradient-to-t from-[#050102]/95 via-[#050102]/68 to-transparent transition-opacity duration-300 ${
          isDimmed ? "opacity-25" : "opacity-100"
        }`}
      />

      {/* z-30: Rougepunk Slot-Machine Motto layered across chest/abdomen */}
      <div
        className={`pointer-events-none absolute inset-x-4 bottom-[13%] z-30 flex justify-center transition-opacity duration-300 xl:bottom-[15%] ${
          isDimmed ? "opacity-20" : "opacity-100"
        }`}
      >
        <div className="px-4 py-1.5 text-center drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)]">
          <MottoReel
            isPaused={isReelPaused}
            forceReducedMotion={forceReducedMotion}
          />
        </div>
      </div>
    </div>
  );
}
