# SPEC: Personal Website (v3 — Spatial Portfolio & Case-Study Stage)
Status: Approved

## 1. Goal
Provide prospective clients, recruiters, and visitors with a high-craft personal portfolio for Pranav (Navneet Skanda R) that acts both as an interactive proof-of-work stage and as Project #1 in the portfolio itself, backed by local static data.

## 2. Core Flows
- Flow 1 (Stage Overview & Identity): When a visitor loads the site, the system shall display brand identity, positioning/bio, contact triggers, and project selection in a balanced, responsive layout with no unanchored center void.
- Flow 2 (Stage Morph Case-Study View): When a visitor selects a project to inspect, the system shall morph the stage smoothly into an expanded case-study view displaying the project's problem statement, architectural approach, status, tags, and safe links—and return cleanly to the overview stage on close or `Escape`.
- Flow 3 (Featured Self-Referential Project): The local project dataset shall include this portfolio itself ("Project 01") with architectural notes and repository metadata alongside other projects.
- Flow 4 (Contact & Safe External Actions): When a visitor activates a contact badge or project link, the system shall open `https:` or `mailto:` destinations safely in a new tab with `rel="noopener noreferrer"` or copy contact info with clear status feedback.
- Flow 5 (Fallback & Reduced-Motion Resilience): When optional case-study fields are missing or `prefers-reduced-motion` is enabled, the system shall render clean fallbacks and disable non-essential motion without runtime errors.

## 3. Edge Cases & Security Boundaries
- Keyboard & state transitions: Pressing `Escape` (or clicking the close/back trigger) exits case-study mode back to the overview stage; out-of-bounds indices clamp safely.
- Missing or malformed local data: Missing optional case-study sections or empty project arrays render safe fallbacks without throwing runtime errors.
- Strict link & HTML safety: Only `https:`, `mailto:`, and safe internal paths are allowed; raw HTML injection (`dangerouslySetInnerHTML`) is prohibited.

## 4. Explicit Non-Goals (Out of Scope for v3)
- Do NOT build a backend server, database, CMS admin dashboard, or authentication system.
- Do NOT add a blocking preloader/loading screen.
- Do NOT require heavy 3D WebGL (`.glb` / Three.js) engines that degrade frame rates on integrated GPUs.
- Do NOT integrate the external 30-aesthetic `UI Library/` folder in v3.

## 5. Acceptance Criteria (Binary Pass/Fail)
- [ ] Visitor can browse projects, trigger Option A stage-morph expansion into a structured case study (including Project 01 as the portfolio itself), and return cleanly to overview via button or `Escape`.
- [ ] Desktop (`1440×900`, `1366×768`) and mobile (`390×844`) layouts maintain visual balance, legible labels (`PROJECTS`), and clear contrast without clipped text.
- [ ] `prefers-reduced-motion` pauses or disables ambient particle and parallax motion cleanly.
- [ ] External links enforce `rel="noopener noreferrer"` and reject unsafe URL schemes.
- [ ] `pnpm exec tsc --noEmit`, `pnpm lint`, and `pnpm build` succeed with zero errors.