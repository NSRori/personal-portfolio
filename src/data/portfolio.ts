export type ProjectStatus = "Live" | "In Progress" | "Archived";

export interface ProfileData {
  readonly brand: string;
  readonly heading: string;
  readonly bio: string;
  readonly avatarPath: string;
  readonly avatarAlt: string;
}

export interface ProjectItem {
  readonly id: string;
  readonly title: string;
  readonly status: ProjectStatus;
  readonly summary: string;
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

export const DEFAULT_PROFILE: ProfileData = {
  brand: "NSR",
  heading: "About Me:",
  bio: "Pranav (Navneet Skanda R) — software builder exploring interactive interfaces, systems tooling, and atmospheric web design. Content here is currently placeholder copy while v1 ships.",
  avatarPath: "/avatar/avatar2-bust-v2.png",
  avatarAlt: "Stylized cyberpunk hunter portrait in crimson and black",
};

export const EMPTY_PROJECT_FALLBACK: ProjectItem = {
  id: "fallback-empty",
  title: "Projects Updating",
  status: "In Progress",
  summary:
    "No project entries are currently published. New builds and case studies will appear here soon.",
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
  return {
    brand: profile?.brand?.trim() || DEFAULT_PROFILE.brand,
    heading: profile?.heading?.trim() || DEFAULT_PROFILE.heading,
    bio: profile?.bio?.trim() || DEFAULT_PROFILE.bio,
    avatarPath:
      sanitizeSafeUrl(profile?.avatarPath) || DEFAULT_PROFILE.avatarPath,
    avatarAlt: profile?.avatarAlt?.trim() || DEFAULT_PROFILE.avatarAlt,
  };
}

export function sanitizeProjects(
  items?: readonly ProjectItem[],
): readonly ProjectItem[] {
  if (!items || items.length === 0) return [];

  return items.map((item, idx) => ({
    id: item.id.trim() || `project-${idx + 1}`,
    title: item.title.trim() || "Untitled Project",
    status: item.status,
    summary:
      item.summary.trim() ||
      "Project overview coming soon. Placeholder summary active.",
    tags: item.tags
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0),
    repoUrl: sanitizeSafeUrl(item.repoUrl),
    liveUrl: sanitizeSafeUrl(item.liveUrl),
  }));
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
    id: "crimson-smoke-engine",
    title: "Crimson Smoke Silk",
    status: "Live",
    summary:
      "Motion-driven 11-stop atmospheric gradient engine with 8-orientation orbital sweep, bell-weighted breathing stops, and spring pointer physics.",
    tags: ["Next.js", "Motion", "Tailwind v4", "Shaders/CSS"],
    repoUrl: "https://github.com/example/crimson-smoke-placeholder",
    liveUrl: "https://example.com/crimson-smoke",
  },
  {
    id: "sentinel-cli",
    title: "Sentinel Workspace CLI",
    status: "In Progress",
    summary:
      "Placeholder entry for a developer productivity and local workflow automation tool focused on deterministic checks and zero-friction scripts.",
    tags: ["TypeScript", "Node.js", "CLI", "Automation"],
    repoUrl: "https://github.com/example/sentinel-cli-placeholder",
  },
  {
    id: "neural-canvas-notes",
    title: "Vector Sketch Archive",
    status: "In Progress",
    summary:
      "Placeholder entry exploring spatial UI wireframing, custom typography pairings, and fast static-first portfolio architectures.",
    tags: ["React 19", "Canvas", "Typography", "UI Systems"],
    liveUrl: "https://example.com/vector-sketch",
  },
  {
    id: "obsidian-telemetry",
    title: "Obsidian Telemetry UI",
    status: "Archived",
    summary:
      "Placeholder entry for an earlier dark-mode telemetry dashboard concept built around crisp contrast, keyboard navigation, and minimal motion.",
    tags: ["TypeScript", "Design System", "Accessibility"],
    repoUrl: "https://github.com/example/obsidian-telemetry-placeholder",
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
    bio: "I'm Pranav (Navneet Skanda R) — building fast, atmospheric web experiences and thoughtful developer tools. This v1 portfolio runs on static data with placeholder entries ready to swap as projects ship.",
    avatarPath: "/avatar/avatar2-bust-v2.png",
    avatarAlt: "NSR cyberpunk hunter avatar in crimson and obsidian attire",
  }),
  projects: sanitizeProjects(RAW_PROJECTS),
  contacts: sanitizeContacts(RAW_CONTACTS),
};
