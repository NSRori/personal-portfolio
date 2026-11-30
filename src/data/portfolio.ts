export type ProjectStatus = "Live" | "In Progress" | "Archived";
export type StageCardKind = "project" | "cta";
export type FciServiceType =
  | "Custom Website"
  | "Full-Stack MVP"
  | "Audit & Polish"
  | "Other";

export interface ProfileData {
  readonly brand: string;
  readonly name: string;
  readonly heading: string;
  readonly tagline?: string;
  readonly bio: string;
  readonly bioParagraphs: readonly string[];
  readonly directEmail: string;
  readonly avatarSrc: string;
  readonly avatarAlt: string;
}

export interface ProjectItem {
  readonly id: string;
  readonly kind: StageCardKind;
  readonly indexLabel: string;
  readonly badgeLabel?: string;
  readonly title: string;
  readonly status: ProjectStatus;
  readonly summary: string;
  readonly problem?: string;
  readonly architecture?: string;
  readonly tags: readonly string[];
  readonly repoUrl?: string;
  readonly liveUrl?: string;
  readonly ctaService?: FciServiceType;
  /** Reserved B1 hook for future interactive project mini-demos (on hold in v4). */
  readonly demoId?: string;
}

export type ContactAction = "external" | "mailto" | "copy" | "open-fci";

export interface ContactBadge {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly action: ContactAction;
  readonly copyValue?: string;
}

export interface ServiceOffering {
  readonly id: string;
  readonly indexLabel: string;
  readonly title: string;
  readonly tagline: string;
  readonly description: string;
  readonly deliverables: readonly string[];
  readonly fciService: FciServiceType;
}

export interface FaqItem {
  readonly id: string;
  readonly indexLabel: string;
  readonly question: string;
  readonly answer: string;
}

export interface PortfolioData {
  readonly profile: ProfileData;
  readonly projects: readonly ProjectItem[];
  readonly contacts: readonly ContactBadge[];
  readonly services: readonly ServiceOffering[];
  readonly faqs: readonly FaqItem[];
}

export const FCI_SERVICE_OPTIONS: readonly FciServiceType[] = [
  "Custom Website",
  "Full-Stack MVP",
  "Audit & Polish",
  "Other",
] as const;

export const FCI_TIMELINE_OPTIONS = [
  "5–10 Days",
  "2–4 Weeks",
  "1+ Month",
  "Flexible",
] as const;

export const FCI_BUDGET_OPTIONS = [
  "< $500",
  "$500 – $1.5k",
  "$1.5k – $3k+",
  "Let's Scope",
] as const;

const ALLOWED_PROTOCOLS = new Set(["https:", "mailto:"]);

export const CASE_STUDY_FALLBACKS = {
  problem:
    "Problem framing and user constraints are currently being compiled for this project.",
  architecture:
    "Architecture notes, system boundaries, and trade-offs will be documented here soon.",
} as const;

export const DEFAULT_PROFILE: ProfileData = {
  brand: "NSR",
  name: "Navneet Skanda R",
  heading: "About Me:",
  tagline: "FULL-STACK WEB ENGINEER  •  CYBERSECURITY  •  UI ARCHITECTURE",
  bioParagraphs: [
    "I’m Navneet Skanda R (NSR), a Computer Science & Engineering (Cybersecurity) undergraduate at RNSIT in Bengaluru. I build custom web applications and interactive sites engineered around a strict quality over quantity, speed, and time philosophy—pushing back against generic, uninspected AI-slop templates with deliberate design and spec-driven execution.",
    "Across full-stack web development, offensive security, and Linux systems, I work with TypeScript, JavaScript, Python, C/C++, SQL, and Bash—shipping fast, offline-capable Next.js, React, and Tailwind CSS interfaces backed by secure API design, OWASP hardening, and performance budgets tuned for real-world hardware.",
  ],
  bio: "I’m Navneet Skanda R (NSR), a Computer Science & Engineering (Cybersecurity) undergraduate at RNSIT in Bengaluru. I build custom web applications and interactive sites engineered around a strict quality over quantity, speed, and time philosophy—pushing back against generic, uninspected AI-slop templates with deliberate design and spec-driven execution.",
  directEmail: "navneetskandar_pro@proton.me",
  avatarSrc: "/avatar/avatar2-bust-v2.png",
  avatarAlt: "NSR cyberpunk hunter avatar in crimson and obsidian attire",
};

export const EMPTY_PROJECT_FALLBACK: ProjectItem = {
  id: "fallback-empty",
  kind: "project",
  indexLabel: "00",
  badgeLabel: "PROJECT 00",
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
  const paragraphs = (profile?.bioParagraphs ?? DEFAULT_PROFILE.bioParagraphs)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
  const resolvedParagraphs =
    paragraphs.length > 0 ? paragraphs : DEFAULT_PROFILE.bioParagraphs;

  return {
    brand: profile?.brand?.trim() || DEFAULT_PROFILE.brand,
    name: profile?.name?.trim() || DEFAULT_PROFILE.name,
    heading: profile?.heading?.trim() || DEFAULT_PROFILE.heading,
    tagline: tagline || DEFAULT_PROFILE.tagline,
    bioParagraphs: resolvedParagraphs,
    bio: profile?.bio?.trim() || resolvedParagraphs.join(" "),
    directEmail: profile?.directEmail?.trim() || DEFAULT_PROFILE.directEmail,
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
    const badgeLabel = item.badgeLabel?.trim();
    const demoId = item.demoId?.trim();

    return {
      id: item.id.trim() || `project-${idx + 1}`,
      kind: item.kind === "cta" ? "cta" : "project",
      indexLabel:
        item.indexLabel.trim() || String(idx + 1).padStart(2, "0"),
      badgeLabel: badgeLabel || undefined,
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
      ctaService: item.ctaService,
      demoId: demoId || undefined,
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

      if (item.action === "open-fci") {
        return {
          id: item.id.trim() || `contact-${idx + 1}`,
          label,
          href: "",
          action: "open-fci",
        };
      }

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
    id: "cta-custom-web",
    kind: "cta",
    indexLabel: "CTA 01",
    badgeLabel: "AVAILABLE FOR WORK",
    title: "WORK WITH ME // WEB",
    status: "Live",
    summary:
      "Need a high-craft landing page, interactive brand showcase, or custom web interface that stands apart from generic templates? Let's scope and ship it.",
    tags: ["Custom UI", "Next.js", "60fps Motion", "Responsive"],
    ctaService: "Custom Website",
  },
  {
    id: "project-01-spatial-stage",
    kind: "project",
    indexLabel: "PROJECT 01",
    badgeLabel: "PROJECT 01",
    title: "NSR // SPATIAL STAGE",
    status: "Live",
    summary:
      "This portfolio itself — a single-viewport spatial proof-of-work stage built with Next.js, Motion container transforms, a Rougepunk slot-machine motto reel, and GPU-budgeted canvas atmosphere.",
    problem:
      "Most developer portfolios rely on bloated 3D templates that stutter on integrated GPUs or generic AI-generated grids that fail to stand out to technical clients.",
    architecture:
      "Built using Spec-Driven Development (SDD) with a state-orchestrated spatial layout. Shared-element Motion transitions morph cards in place while a scoped 2D canvas and static grain layer preserve 60fps performance on mid-range hardware.",
    tags: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Motion",
      "SDD",
      "Security Hardened",
    ],
    repoUrl: "https://github.com/NSRori/personal-portfolio",
  },
  {
    id: "cta-fullstack-mvp",
    kind: "cta",
    indexLabel: "CTA 02",
    badgeLabel: "CLIENT INQUIRIES",
    title: "WORK WITH ME // APPS",
    status: "Live",
    summary:
      "Building a full-stack web application, internal tool, or need a performance and security audit on an existing frontend? Start a project brief in 30 seconds.",
    tags: ["Full-Stack MVP", "TypeScript", "API & Auth", "OWASP Audit"],
    ctaService: "Full-Stack MVP",
  },
];

const RAW_CONTACTS: readonly ContactBadge[] = [
  {
    id: "github",
    label: "GitHub",
    href: "https://github.com/NSRori",
    action: "external",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/navneet-skanda-r-25339b409",
    action: "external",
  },
  {
    id: "instagram",
    label: "Instagram",
    href: "https://instagram.com/18ns_r",
    action: "external",
  },
  {
    id: "email-me",
    label: "Email Me",
    href: "",
    action: "open-fci",
  },
];

const RAW_SERVICES: readonly ServiceOffering[] = [
  {
    id: "service-custom-web",
    indexLabel: "01",
    title: "Custom Interactive Websites & Landing Pages",
    tagline: "High-craft brand showcases & conversion-focused frontends",
    description:
      "Bespoke, responsive websites engineered in Next.js, Tailwind CSS, and Motion—designed with strong visual identity, fast load times, and zero bloated page-builder themes.",
    deliverables: [
      "Custom Art Direction & UI",
      "Responsive Desktop & Mobile",
      "SEO & OpenGraph Setup",
      "Production Deployment",
    ],
    fciService: "Custom Website",
  },
  {
    id: "service-fullstack-mvp",
    indexLabel: "02",
    title: "Full-Stack Web Applications & MVPs",
    tagline: "End-to-end product engineering from spec to deployment",
    description:
      "Scalable web apps, dashboards, and offline-capable PWAs built with TypeScript, React/Next.js, and structured databases—complete with clean authentication and input validation.",
    deliverables: [
      "Written Technical Spec",
      "Frontend + API + Database",
      "Auth & Role Security",
      "Clean Git Handover",
    ],
    fciService: "Full-Stack MVP",
  },
  {
    id: "service-audit-polish",
    indexLabel: "03",
    title: "Frontend Polish, Performance & Security Audits",
    tagline: "Turning sluggish or unpolished builds into 60fps, hardened apps",
    description:
      "Targeted refactoring for slow, laggy, or AI-generated codebases—eliminating frame drops, layout bugs, accessibility gaps, and common OWASP security vulnerabilities.",
    deliverables: [
      "60fps GPU & Lighthouse Audit",
      "Responsive & UI Cleanup",
      "CSP & OWASP Hardening",
      "Actionable Fix Report",
    ],
    fciService: "Audit & Polish",
  },
];

const RAW_FAQS: readonly FaqItem[] = [
  {
    id: "faq-process-timeline",
    indexLabel: "Q1",
    question: "How do you work, and how long does a project take?",
    answer:
      "Every build starts with a clear written specification locking down scope, pages, and deliverables before code is written. A custom interactive website typically takes 5–10 days; full-stack MVPs take 2–4 weeks with milestone previews along the way.",
  },
  {
    id: "faq-custom-vs-templates",
    indexLabel: "Q2",
    question: "Do you use templates or build from scratch?",
    answer:
      "Everything is custom-built in Next.js and TypeScript tailored to your exact brand and goals—never a recycled template or uninspected AI-slop theme.",
  },
  {
    id: "faq-performance",
    indexLabel: "Q3",
    question: "Will my website run smoothly on mobile phones and older laptops?",
    answer:
      "Yes. Every interface is tested across mobile and desktop viewports and performance-budgeted to run smoothly on integrated graphics and everyday devices.",
  },
  {
    id: "faq-getting-started",
    indexLabel: "Q4",
    question: "What do you need from me to get started?",
    answer:
      "Just your core goal, any rough notes or brand assets you already have, and a quick brief via the inquiry form—I handle architecture, UI engineering, security headers, and deployment.",
  },
];

export const PORTFOLIO_DATA: PortfolioData = {
  profile: normalizeProfile(DEFAULT_PROFILE),
  projects: sanitizeProjects(RAW_PROJECTS),
  contacts: sanitizeContacts(RAW_CONTACTS),
  services: RAW_SERVICES,
  faqs: RAW_FAQS,
};
