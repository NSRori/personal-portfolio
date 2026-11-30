export type ProjectStatus = "Live" | "In Progress" | "Archived";

export interface ProfileData {
  readonly brand: string;
  readonly heading: string;
  readonly bio: string;
  readonly tagline?: string;
  readonly avatarSrc: string;
  readonly avatarAlt: string;
}

export interface ProjectItem {
  readonly id: string;
  readonly indexLabel: string;
  readonly title: string;
  readonly status: ProjectStatus;
  readonly summary: string;
  readonly problem?: string;
  readonly architecture?: string;
  readonly tags: readonly string[];
  readonly repoUrl?: string;
  readonly liveUrl?: string;
}

export type ContactAction = "external" | "mailto" | "copy";

export interface ContactBadge {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly action: ContactAction;
  readonly copyValue?: string;
}

export interface PortfolioData {
  readonly profile: ProfileData;
  readonly projects: readonly ProjectItem[];
  readonly contacts: readonly ContactBadge[];
}

const ALLOWED_PROTOCOLS = new Set(["https:", "mailto:"]);

export const CASE_STUDY_FALLBACKS = {
  problem:
    "Problem framing and user constraints are currently being compiled for this project.",
  architecture:
    "Architecture notes, system boundaries, and trade-offs will be documented here soon.",
} as const;

export const DEFAULT_PROFILE: ProfileData = {
  brand: "NSR",
  heading: "About Me:",
  tagline: "Interactive Systems · Atmospheric UI · Developer Tooling",
  bio: "Pranav (Navneet Skanda R) — software builder crafting fast, atmospheric interfaces, systems tooling, and static-first web architectures.",
  avatarSrc: "/avatar/avatar2-bust-v2.png",
  avatarAlt: "Stylized cyberpunk hunter portrait in crimson and black",
};

export const EMPTY_PROJECT_FALLBACK: ProjectItem = {
  id: "fallback-empty",
  indexLabel: "00",
  title: "Projects Updating",
  status: "In Progress",
  summary:
    "No project entries are currently published. New builds and case studies will appear here soon.",
  problem: CASE_STUDY_FALLBACKS.problem,
  architecture: CASE_STUDY_FALLBACKS.architecture,
  tags: ["Placeholder"],
};

/**
 * Validates URLs against an allowlist of safe schemes (`https:`, `mailto:`)
 * or root-relative paths (`/path`), rejecting `javascript:`, `data:`, and protocol-relative URLs.
 */
export function sanitizeSafeUrl(rawUrl?: string): string | undefined {
  if (!rawUrl) return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;

  // Reject control characters and protocol-relative URLs (`//evil.example`).
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return undefined;
  if (trimmed.startsWith("//")) return undefined;

  if (trimmed.startsWith("/")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
      return undefined;
    }
    return parsed.href;
  } catch {
    return undefined;
  }
}

export function normalizeProfile(profile?: Partial<ProfileData>): ProfileData {
  const tagline = profile?.tagline?.trim();
  return {
    brand: profile?.brand?.trim() || DEFAULT_PROFILE.brand,
    heading: profile?.heading?.trim() || DEFAULT_PROFILE.heading,
    bio: profile?.bio?.trim() || DEFAULT_PROFILE.bio,
    tagline: tagline || DEFAULT_PROFILE.tagline,
    avatarSrc:
      sanitizeSafeUrl(profile?.avatarSrc) || DEFAULT_PROFILE.avatarSrc,
    avatarAlt: profile?.avatarAlt?.trim() || DEFAULT_PROFILE.avatarAlt,
  };
}

export function sanitizeProjects(
  items?: readonly ProjectItem[],
): readonly ProjectItem[] {
  if (!items || items.length === 0) return [];

  return items.map((item, idx) => {
    const problem = item.problem?.trim();
    const architecture = item.architecture?.trim();

    return {
      id: item.id.trim() || `project-${idx + 1}`,
      indexLabel:
        item.indexLabel.trim() || String(idx + 1).padStart(2, "0"),
      title: item.title.trim() || "Untitled Project",
      status: item.status,
      summary:
        item.summary.trim() ||
        "Project overview coming soon. Placeholder summary active.",
      problem: problem || undefined,
      architecture: architecture || undefined,
      tags: item.tags
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0),
      repoUrl: sanitizeSafeUrl(item.repoUrl),
      liveUrl: sanitizeSafeUrl(item.liveUrl),
    };
  });
}

export function sanitizeContacts(
  items?: readonly ContactBadge[],
): readonly ContactBadge[] {
  if (!items || items.length === 0) return [];

  return items
    .map((item, idx): ContactBadge | null => {
      const label = item.label.trim();
      if (!label) return null;

      if (item.action === "copy") {
        const copyValue = item.copyValue?.trim() || item.href.trim();
        if (!copyValue) return null;
        return {
          id: item.id.trim() || `contact-${idx + 1}`,
          label,
          href: sanitizeSafeUrl(item.href) ?? "",
          action: "copy",
          copyValue,
        };
      }

      const safeHref = sanitizeSafeUrl(item.href);
      if (!safeHref) return null;

      return {
        id: item.id.trim() || `contact-${idx + 1}`,
        label,
        href: safeHref,
        action: item.action,
      };
    })
    .filter((entry): entry is ContactBadge => entry !== null);
}

/**
 * Builds an O(1) lookup map from project ID to ordered array index.
 */
export function buildProjectIndexMap(
  projects: readonly ProjectItem[],
): ReadonlyMap<string, number> {
  const indexMap = new Map<string, number>();
  for (let i = 0; i < projects.length; i += 1) {
    const project = projects[i];
    if (project && !indexMap.has(project.id)) {
      indexMap.set(project.id, i);
    }
  }
  return indexMap;
}

export function clampProjectIndex(index: number, total: number): number {
  if (total <= 0 || !Number.isFinite(index)) return 0;
  const normalized = Math.trunc(index);
  return Math.max(0, Math.min(total - 1, normalized));
}

const RAW_PROJECTS: readonly ProjectItem[] = [
  {
    id: "project-01-spatial-stage",
    indexLabel: "01",
    title: "Project 01 · Spatial Stage",
    status: "Live",
    summary:
      "This portfolio itself — a single-viewport spatial proof-of-work stage with shared-layout case-study morphing, 2D canvas atmosphere, and static typed data.",
    problem:
      "Most developer portfolios scatter work across generic card grids or rely on heavy WebGL scenes that stutter on integrated GPUs and leave wide desktop monitors with unanchored center space.",
    architecture:
      "Built on Next.js 16 (App Router) and Tailwind CSS v4 with Motion shared layoutId transitions (Option A stage morph) instead of route jumps or Three.js overhead. Project lookups use an O(1) Map index with strict URL-scheme allowlisting and full prefers-reduced-motion degradation.",
    tags: ["Next.js 16", "React 19", "Motion", "Tailwind v4", "TypeScript"],
    repoUrl: "https://github.com/example-nsr/personal-portfolio",
  },
  {
    id: "crimson-smoke-engine",
    indexLabel: "02",
    title: "Crimson Smoke Silk",
    status: "Live",
    summary:
      "Motion-driven 11-stop atmospheric gradient engine with 8-orientation orbital sweep, bell-weighted breathing stops, and spring pointer physics.",
    problem:
      "Static CSS gradients band visibly on dark 10-bit displays, while full-screen fragment shaders add WebGL context startup cost and drain laptop batteries.",
    architecture:
      "Pairs a GPU-composited multi-layer CSS gradient synthesizer with bell-curve stop modulation, a lightweight SVG feTurbulence anti-banding grain pass, and a reduced-motion static lock.",
    tags: ["Motion", "CSS Gradients", "SVG Noise", "TypeScript"],
    repoUrl: "https://github.com/example-nsr/crimson-smoke-silk",
    liveUrl: "https://example.com/crimson-smoke",
  },
  {
    id: "sentinel-cli",
    indexLabel: "03",
    title: "Sentinel Workspace CLI",
    status: "In Progress",
    summary:
      "Developer productivity and local workflow automation CLI focused on deterministic repository checks, branch hygiene, and zero-friction scripts.",
    problem:
      "Ad-hoc shell scripts drift across repositories, silently skip static verification steps, and make pre-commit checks inconsistent between local terminals and CI.",
    architecture:
      "Typed Node.js runner executing declarative pipeline manifests with structured exit codes, cached step hashing, and zero external daemon dependencies.",
    tags: ["TypeScript", "Node.js", "CLI", "Automation"],
    repoUrl: "https://github.com/example-nsr/sentinel-cli",
  },
  {
    id: "vector-sketch-archive",
    indexLabel: "04",
    title: "Vector Sketch Archive",
    status: "In Progress",
    summary:
      "Experimental workspace exploring spatial UI wireframing, custom display typography pairings, and fast static-first editorial layouts.",
    problem:
      "Early-stage visual layout studies often live in disconnected screenshot folders without interactive viewport constraints or typography scale testing.",
    architecture:
      "Static React 19 canvas cataloguing responsive breakpoint tokens, custom font metrics, and keyboard-navigable inspection frames.",
    tags: ["React 19", "Canvas", "Typography", "UI Systems"],
    liveUrl: "https://example.com/vector-sketch",
  },
  {
    id: "obsidian-telemetry",
    indexLabel: "05",
    title: "Obsidian Telemetry UI",
    status: "Archived",
    summary:
      "Earlier dark-mode telemetry interface concept built around crisp WCAG contrast, keyboard navigation, and restrained motion.",
    problem:
      "High-density monitoring panels frequently sacrifice readability for decorative glow effects and lack predictable keyboard focus rings.",
    architecture:
      "Tokenized dark-surface component primitives enforcing strict contrast ratios, semantic landmarks, and zero-dependency state transitions.",
    tags: ["TypeScript", "Design System", "Accessibility"],
    repoUrl: "https://github.com/example-nsr/obsidian-telemetry",
  },
];

const RAW_CONTACTS: readonly ContactBadge[] = [
  {
    id: "github",
    label: "GitHub",
    href: "https://github.com/example-nsr",
    action: "external",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/example-nsr",
    action: "external",
  },
  {
    id: "email-link",
    label: "Email Me",
    href: "mailto:hello@nsr-placeholder.example",
    action: "mailto",
  },
  {
    id: "copy-email",
    label: "Copy Email",
    href: "",
    action: "copy",
    copyValue: "hello@nsr-placeholder.example",
  },
];

export const PORTFOLIO_DATA: PortfolioData = {
  profile: normalizeProfile({
    brand: "NSR",
    heading: "About Me:",
    tagline: "Interactive Systems · Atmospheric UI · Developer Tooling",
    bio: "I'm Pranav (Navneet Skanda R) — building fast, atmospheric web experiences and thoughtful developer tools. Select any project on the stage to inspect its problem framing, architecture, and trade-offs.",
    avatarSrc: "/avatar/avatar2-bust-v2.png",
    avatarAlt: "NSR cyberpunk hunter avatar in crimson and obsidian attire",
  }),
  projects: sanitizeProjects(RAW_PROJECTS),
  contacts: sanitizeContacts(RAW_CONTACTS),
};
