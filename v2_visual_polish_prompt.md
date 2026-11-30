# Task: v2 Visual Polish & Atmospheric Upgrades (`feat/v2-polish`)

## 1. Execution & SDD Guardrails
- Read `AGENTS.md`, `SPEC.md`, and `PLAN.md` before modifying any code.
- Create and switch to a new branch (`feat/v2-polish`). Do NOT commit directly to `main`.
- **Scope Rule:** Implement the upgrades below cleanly in isolated commits or logical passes without adding unrequested pages, backend services, or heavy WebGL/3D dependencies.
- **Performance Rule:** Ensure all animations remain GPU-composited (`transform`, `opacity`, `mask-image`) or inside the existing lightweight 2D `<canvas>` so frame rates stay smooth on mid-range hardware. Respect `prefers-reduced-motion`.

## 2. Ten Targeted Upgrades to Implement

### Layout, Grid & Negative Space Architecture
1. **Structural Editorial Grid Hairlines:** Add subtle `1px` translucent framing hairlines (`border-white/10`) dividing the header, left bio/contact column, and right avatar/carousel column on desktop (`>= 1024px`) so negative space looks deliberately engineered.
2. **Center Atmospheric Watermark & Telemetry:** Place a low-contrast, non-interactive background watermark monogram (`NSR // 01`) and subtle corner coordinate/system telemetry text in the dead-center negative space (`pointer-events: none`, `opacity: ~0.04`) to anchor wide desktop monitors without adding visual clutter.
3. **Typography Scale & Editorial Hierarchy:** Increase the display scale, tracking, and visual weight of `ABOUT ME:` and the active project title, tightening the bio line-length (`max-w-prose`) for stronger contrast against the negative space.

### Surface Depth, Lighting & Atmosphere
4. **Tactile Film Grain Overlay:** Layer a full-viewport, non-interactive SVG fractal noise grain overlay (`opacity: 0.035`, `pointer-events: none`) over the crimson background gradient to eliminate flat color banding on large displays.
5. **Interactive Pointer Radial Rim Glow:** Add a smooth, throttled pointer-tracking radial glow (`radial-gradient` using CSS custom properties `--mouse-x` / `--mouse-y`) behind the avatar and center canvas so the crimson ambient lighting subtly responds to cursor movement.
6. **Deeper Avatar Dissolve & Depth-Layered Rain:** Raise and soften the bottom `mask-image` gradient on `AvatarDissolve.tsx` so the character's coat fades seamlessly into the background above `PROJECTS`, and render a foreground layer of faint rain streaks passing *over* the lower edge of the coat for true depth.

### Interactive Component Polish
7. **Specular Rim Lighting & Subtle 3D Card Tilt:** Add a `1px` top-edge specular gradient border highlight and subtle pointer-driven 3D perspective tilt (`rotateX` / `rotateY` capped at `±3deg`) on the active foreground card in `ProjectCarousel.tsx`, while dimming/recessing inactive peeking cards.
8. **Cyber-Decode Text Scramble on Hover:** Add a fast (~250ms), deterministic character-scramble micro-interaction when hovering over the `NSR` brand mark or switching active project titles, falling back cleanly under `prefers-reduced-motion`.
9. **Magnetic Tactile Contact Pills:** Enhance `ContactBadges.tsx` with a subtle magnetic cursor pull (`±4px`), crisp crimson border illumination on hover, and a clean animated toast/badge confirmation state when copying the email address.
10. **Fast Staggered Entrance Choreography:** Replace any static initial pop-in with a swift (`0.6s` total) staggered entrance sequence on page load (clip-path reveal on `ABOUT ME:`, smooth opacity/scale settle on the avatar, and upward spring settle on the carousel and contact pills) without blocking user interaction behind a fake loading screen.

## 3. Verification & Reporting
- Verify desktop (`1440x900` / `1920x1080` single viewport, zero vertical scrollbar) and mobile (`390x844` two-screen vertical scroll) layouts.
- Run `pnpm exec tsc --noEmit`, `pnpm lint`, and `pnpm build` and confirm zero errors before reporting back in the `AGENTS.md` Task Output Format.