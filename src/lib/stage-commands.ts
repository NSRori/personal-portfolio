import type { PaletteCommand } from "@/components/CommandPalette";
import type { EditorialTab } from "@/components/EditorialViews";
import type { FciServiceType, ProjectItem } from "@/data/portfolio";

export function buildStagePaletteCommands(params: {
  readonly caseStudyProjects: readonly ProjectItem[];
  readonly directEmail: string;
  readonly isLabOpen: boolean;
  readonly forceReducedMotion: boolean;
  readonly onInspectProject: (id: string) => void;
  readonly onSelectTab: (tab: EditorialTab) => void;
  readonly onOpenInquiry: (service: FciServiceType) => void;
  readonly onCopyEmail: () => void;
  readonly onToggleLab: () => void;
  readonly onToggleReducedMotion: () => void;
}): readonly PaletteCommand[] {
  const primaryProject = params.caseStudyProjects[0];

  return [
    ...(primaryProject
      ? [
          {
            id: "inspect-project-01",
            category: "Stage",
            label: `Inspect ${primaryProject.title}`,
            shortcut: "01",
            onSelect: () => params.onInspectProject(primaryProject.id),
          },
        ]
      : []),
    {
      id: "tab-overview",
      category: "View",
      label: "View Overview & About Me",
      onSelect: () => params.onSelectTab("overview"),
    },
    {
      id: "tab-services",
      category: "View",
      label: "View Services (3 Offerings)",
      onSelect: () => params.onSelectTab("services"),
    },
    {
      id: "tab-qa",
      category: "View",
      label: "Read Client Q&A",
      onSelect: () => params.onSelectTab("qa"),
    },
    {
      id: "open-fci",
      category: "Action",
      label: "Start Project Inquiry / Email Me",
      shortcut: "FCI",
      onSelect: () => params.onOpenInquiry("Custom Website"),
    },
    {
      id: "copy-email",
      category: "Action",
      label: `Copy Email (${params.directEmail})`,
      onSelect: params.onCopyEmail,
    },
    {
      id: "toggle-lab",
      category: "Lab",
      label: params.isLabOpen ? "Close Stage Lab" : "Open Stage Lab Controls",
      onSelect: params.onToggleLab,
    },
    {
      id: "toggle-motion",
      category: "Lab",
      label: params.forceReducedMotion
        ? "Disable Reduced Motion Override"
        : "Toggle Reduced Motion",
      onSelect: params.onToggleReducedMotion,
    },
  ];
}
