# PLAN: Personal Website (v1)
Status: Approved

## 1. Visual & Spatial Layout Mapping
- **Root Background:** Custom background gradient applied at the page/shell level (`globals.css`), kept consistent across desktop and mobile.
- **Desktop (`>= 1024px`, single viewport `lg:h-dvh lg:overflow-hidden`):**
  - Top bar: `NSR` wordmark left-aligned above a `1px` horizontal divider.
  - Left column: `About Me:` heading + bio copy (upper) and 4 pill/badge contact triggers (lower) above the bottom divider.
  - Right column: SVG avatar portrait (upper) dissolving downward from the shoulders via a gradient mask + falling angled rain particles into the horizontal **Coverflow Card Carousel** (lower).
- **Mobile (`< 1024px`, two-screen vertical scroll flow):**
  - Screen 1: `NSR` header → SVG avatar dissolving downward via gradient mask + falling rain particles into `About Me:` copy.
  - Screen 2 (on scroll): Vertical **Coverflow Card Stack** (center active card flanked top/bottom by peeking secondary cards) → staggered 4 contact pills/badges → bottom divider.

## 2. Local Data Schema (`src/data/portfolio.ts`)
- `ProfileData`: `{ brand: string; heading: string; bio: string; avatarSvgPath: string; avatarAlt: string }`
- `ProjectItem`: `{ id: string; title: string; status: 'Live' | 'In Progress' | 'Archived'; summary: string; tags: string[]; repoUrl?: string; liveUrl?: string }`
- `ContactBadge`: `{ id: string; label: string; href: string; action: 'external' | 'mailto' | 'copy' }`
- **Lookup Efficiency:** Store `projects` as an ordered array for index-based carousel navigation alongside a `Map<string, number>` (`id -> index`) for O(1) direct selection.

## 3. Component & File Structure
```text
src/
├── app/
│   ├── layout.tsx          # Metadata, fonts, root shell
│   ├── page.tsx            # Server Component loading local data into PortfolioShell
│   └── globals.css         # Custom background gradient, Tailwind v4 tokens & mask utilities
├── components/
│   ├── PortfolioShell.tsx  # Responsive layout orchestrator (desktop 100vh vs mobile scroll)
│   ├── AvatarDissolve.tsx  # SVG portrait, shoulder-down gradient fade & rain particle canvas
│   ├── ProjectCarousel.tsx # Horizontal (desktop) / Vertical (mobile) layered card stack
│   └── ContactBadges.tsx   # 4 pill/badge triggers with safe external/copy behavior
└── data/
    └── portfolio.ts        # Typed static content + fallback defaults