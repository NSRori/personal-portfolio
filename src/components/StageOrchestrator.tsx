"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { LayoutGroup, useReducedMotion } from "motion/react";
import { AvatarDissolve } from "@/components/AvatarDissolve";
import { AvatarStageSlot } from "@/components/AvatarStageSlot";
import { CaseStudyStage } from "@/components/CaseStudyStage";
import { CommandPalette } from "@/components/CommandPalette";
import { ContactBadges } from "@/components/ContactBadges";
import { DesktopProjectStack } from "@/components/DesktopProjectStack";
import { DesktopReticle } from "@/components/DesktopReticle";
import {
  EditorialViews,
  type EditorialTab,
} from "@/components/EditorialViews";
import { FCIModal } from "@/components/FCIModal";
import { ProjectArchitectureDiagram } from "@/components/ProjectArchitectureDiagram";
import { ProjectStage } from "@/components/ProjectStage";
import {
  StageLabControls,
  type StageLabSettings,
} from "@/components/StageLabControls";
import { StageTopBar } from "@/components/StageTopBar";
import {
  EMPTY_PROJECT_FALLBACK,
  buildProjectIndexMap,
  clampProjectIndex,
  type FciServiceType,
  type PortfolioData,
  type ProjectItem,
} from "@/data/portfolio";
import {
  useIsDesktop,
  useStageKeyboard,
  useStagePointerVars,
} from "@/hooks/useStageInteractions";
import { buildStagePaletteCommands } from "@/lib/stage-commands";
import { stageReducer } from "@/lib/stage-reducer";

export interface StageOrchestratorProps {
  readonly data: PortfolioData;
}

const emptySubscribe = () => () => {};

export function StageOrchestrator({ data }: StageOrchestratorProps) {
  const { profile, projects, contacts, services, faqs } = data;
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const isDesktop = useIsDesktop(true);
  const shellRef = useRef<HTMLDivElement>(null);

  const hasProjects = projects.length > 0;
  const displayProjects = useMemo(
    () => (hasProjects ? projects : [EMPTY_PROJECT_FALLBACK]),
    [hasProjects, projects],
  );
  const caseStudyProjects = useMemo(
    () => displayProjects.filter((item) => item.kind === "project"),
    [displayProjects],
  );
  const projectIndexById = useMemo(
    () => buildProjectIndexMap(displayProjects),
    [displayProjects],
  );

  const initialProjectIndex = useMemo(() => {
    const primaryIdx = displayProjects.findIndex(
      (item) => item.kind === "project",
    );
    return primaryIdx >= 0 ? primaryIdx : 0;
  }, [displayProjects]);

  const total = displayProjects.length;
  const [stageState, dispatch] = useReducer(stageReducer, {
    activeIndex: initialProjectIndex,
    expandedProjectId: null,
  });

  const [editorialTab, setEditorialTab] = useState<EditorialTab>("overview");
  const [fciState, setFciState] = useState<{
    readonly isOpen: boolean;
    readonly service: FciServiceType;
  }>({
    isOpen: false,
    service: "Custom Website",
  });
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isLabOpen, setIsLabOpen] = useState(false);
  const [labSettings, setLabSettings] = useState<StageLabSettings>({
    rainDensity: "medium",
    rimIntensity: "balanced",
    showGridWireframes: false,
    forceReducedMotion: false,
  });
  const [quickStatusToast, setQuickStatusToast] = useState<string | null>(null);

  const shouldReduceMotion =
    prefersReducedMotion || labSettings.forceReducedMotion;

  const activeIndex = clampProjectIndex(stageState.activeIndex, total);

  const expandedProject: ProjectItem | null = useMemo(() => {
    if (!stageState.expandedProjectId) return null;
    const idx = projectIndexById.get(stageState.expandedProjectId);
    if (idx === undefined) return null;
    const candidate = displayProjects[idx];
    return candidate && candidate.kind === "project" ? candidate : null;
  }, [displayProjects, projectIndexById, stageState.expandedProjectId]);

  const handleOpenInquiry = useCallback((service: FciServiceType) => {
    setIsPaletteOpen(false);
    setIsLabOpen(false);
    setFciState({ isOpen: true, service });
  }, []);

  const handleCloseInquiry = useCallback(() => {
    setFciState((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const handleSelectProject = useCallback(
    (id: string) => {
      const targetIndex = projectIndexById.get(id);
      if (targetIndex === undefined) return;
      dispatch({
        type: "SELECT",
        index: clampProjectIndex(targetIndex, total),
      });
    },
    [projectIndexById, total],
  );

  const handleStepProject = useCallback(
    (delta: number) => {
      dispatch({ type: "STEP", delta, projects: displayProjects });
    },
    [displayProjects],
  );

  const handleInspectProject = useCallback(
    (id: string) => {
      const targetIndex = projectIndexById.get(id);
      if (targetIndex === undefined) return;
      const item = displayProjects[targetIndex];
      if (!item || item.kind !== "project") return;
      dispatch({
        type: "INSPECT",
        index: clampProjectIndex(targetIndex, total),
        id,
      });
    },
    [displayProjects, projectIndexById, total],
  );

  const handleCloseCaseStudy = useCallback(() => {
    dispatch({ type: "CLOSE" });
  }, []);

  const handleUpdateLabSettings = useCallback(
    (next: Partial<StageLabSettings>) => {
      setLabSettings((prev) => ({ ...prev, ...next }));
    },
    [],
  );

  const handleCopyDirectEmail = useCallback(async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(profile.directEmail);
        setQuickStatusToast(`Copied ${profile.directEmail}`);
      } else {
        setQuickStatusToast(`Email: ${profile.directEmail}`);
      }
    } catch (error) {
      void error;
      setQuickStatusToast(`Email: ${profile.directEmail}`);
    }
  }, [profile.directEmail]);

  useEffect(() => {
    if (!quickStatusToast) return;
    const timer = window.setTimeout(() => {
      setQuickStatusToast(null);
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [quickStatusToast]);

  const paletteCommands = useMemo(
    () =>
      buildStagePaletteCommands({
        caseStudyProjects,
        directEmail: profile.directEmail,
        isLabOpen,
        forceReducedMotion: labSettings.forceReducedMotion,
        onInspectProject: handleInspectProject,
        onSelectTab: (tab) => {
          handleCloseCaseStudy();
          setEditorialTab(tab);
        },
        onOpenInquiry: handleOpenInquiry,
        onCopyEmail: () => void handleCopyDirectEmail(),
        onToggleLab: () => setIsLabOpen((prev) => !prev),
        onToggleReducedMotion: () =>
          handleUpdateLabSettings({
            forceReducedMotion: !labSettings.forceReducedMotion,
          }),
      }),
    [
      caseStudyProjects,
      handleCloseCaseStudy,
      handleCopyDirectEmail,
      handleInspectProject,
      handleOpenInquiry,
      handleUpdateLabSettings,
      isLabOpen,
      labSettings.forceReducedMotion,
      profile.directEmail,
    ],
  );

  useStageKeyboard({
    isDesktop,
    isPaletteOpen,
    isFciOpen: fciState.isOpen,
    isLabOpen,
    hasExpandedProject: expandedProject !== null,
    projects: displayProjects,
    onTogglePalette: () => setIsPaletteOpen((prev) => !prev),
    onClosePalette: () => setIsPaletteOpen(false),
    onCloseInquiry: handleCloseInquiry,
    onCloseLab: () => setIsLabOpen(false),
    onCloseCaseStudy: handleCloseCaseStudy,
    onStepProject: handleStepProject,
  });

  useStagePointerVars(
    shellRef,
    expandedProject !== null || fciState.isOpen,
    shouldReduceMotion,
  );

  const headerMetaText = expandedProject
    ? `Case Study · ${expandedProject.indexLabel}`
    : `${String(activeIndex + 1).padStart(2, "0")}/${String(total).padStart(2, "0")}`;

  const spotlightOpacityClass =
    labSettings.rimIntensity === "subtle"
      ? "opacity-45"
      : labSettings.rimIntensity === "vivid"
        ? "opacity-100"
        : "opacity-80";

  const activeCaseStudyIndex = expandedProject
    ? Math.max(
        0,
        caseStudyProjects.findIndex((item) => item.id === expandedProject.id),
      )
    : 0;

  return (
    <div
      id="top"
      ref={shellRef}
      className="relative z-10 flex min-h-dvh w-full flex-col px-5 pt-4 pb-6 sm:px-8 lg:h-dvh lg:overflow-hidden lg:px-10 lg:pt-5 lg:pb-5 xl:px-14"
    >
      {isHydrated && (
        <div
          aria-hidden="true"
          style={{
            transform:
              "translate3d(var(--glow-x, calc(68vw - 320px)), var(--glow-y, calc(36vh - 320px)), 0)",
          }}
          className={`pointer-events-none fixed top-0 left-0 z-0 hidden h-[640px] w-[640px] rounded-full bg-[radial-gradient(circle,rgba(255,15,57,0.18)_0%,rgba(166,22,53,0.09)_42%,transparent_72%)] transition-opacity duration-200 will-change-transform lg:block ${spotlightOpacityClass}`}
        />
      )}

      <DesktopReticle forceReducedMotion={labSettings.forceReducedMotion} />

      <div className="relative z-10 flex flex-1 flex-col lg:min-h-0 lg:border lg:border-white/10">
        {labSettings.showGridWireframes && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 hidden grid-cols-12 gap-0 lg:grid"
          >
            {Array.from({ length: 12 }).map((_, col) => (
              <div
                key={col}
                className="border-r border-[#ff0f39]/16 first:border-l"
              />
            ))}
          </div>
        )}

        <StageTopBar
          brand={profile.brand}
          editorialTab={editorialTab}
          isLabOpen={isLabOpen}
          headerMetaText={headerMetaText}
          shouldReduceMotion={shouldReduceMotion}
          onSelectTab={(tab) => {
            handleCloseCaseStudy();
            setEditorialTab(tab);
          }}
          onToggleLab={() => setIsLabOpen((prev) => !prev)}
          onOpenPalette={() => setIsPaletteOpen(true)}
        />

        <StageLabControls
          isOpen={isLabOpen}
          settings={labSettings}
          onUpdateSettings={handleUpdateLabSettings}
          onClose={() => setIsLabOpen(false)}
        />

        {quickStatusToast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 rounded-full border border-[#ff0f39]/60 bg-neutral-950/96 px-4 py-2 font-mono text-xs text-rose-100 shadow-[0_12px_32px_rgba(0,0,0,0.85)]"
          >
            {quickStatusToast}
          </div>
        )}

        <LayoutGroup>
          <main className="relative z-10 flex flex-1 flex-col lg:min-h-0 lg:grid lg:grid-cols-[minmax(0,29fr)_minmax(0,39fr)_minmax(0,32fr)]">
            <section
              aria-label="Portrait"
              className="flex items-center justify-center pt-4 pb-2 lg:hidden"
            >
              <AvatarDissolve
                avatarSrc={profile.avatarSrc}
                avatarAlt={profile.avatarAlt}
                rainDensity={labSettings.rainDensity}
                rimIntensity={labSettings.rimIntensity}
                forceReducedMotion={labSettings.forceReducedMotion}
              />
            </section>

            <section
              aria-label="About, services, and Q&A"
              className="flex flex-col justify-between pb-6 lg:min-h-0 lg:border-r lg:border-white/10 lg:p-0"
            >
              <EditorialViews
                activeTab={editorialTab}
                onChangeTab={setEditorialTab}
                profile={profile}
                services={services}
                faqs={faqs}
                projects={displayProjects}
                activeIndex={activeIndex}
                expandedProjectId={expandedProject?.id ?? null}
                isReelPaused={
                  expandedProject !== null ||
                  fciState.isOpen ||
                  isPaletteOpen
                }
                shouldReduceMotion={shouldReduceMotion}
                onInspectProject={handleInspectProject}
                onOpenInquiry={handleOpenInquiry}
              />

              <div className="hidden lg:block lg:border-t lg:border-white/10 lg:px-6 lg:py-4 xl:px-8">
                <ContactBadges
                  contacts={contacts}
                  variant="desktop"
                  onOpenInquiry={() => handleOpenInquiry("Custom Website")}
                />
              </div>
            </section>

            <section
              aria-label="Avatar centerpiece"
              className="hidden lg:flex lg:min-h-0 lg:items-stretch lg:justify-center lg:border-r lg:border-white/10 lg:px-3 lg:py-2"
            >
              <AvatarStageSlot
                avatarSrc={profile.avatarSrc}
                avatarAlt={profile.avatarAlt}
                isDimmed={expandedProject !== null || fciState.isOpen}
                isReelPaused={
                  expandedProject !== null ||
                  fciState.isOpen ||
                  isPaletteOpen
                }
                rainDensity={labSettings.rainDensity}
                rimIntensity={labSettings.rimIntensity}
                forceReducedMotion={labSettings.forceReducedMotion}
              />
            </section>

            <section
              aria-label="Featured projects and inquiry cards"
              className="flex flex-col justify-between gap-6 pb-6 lg:min-h-0 lg:gap-0 lg:px-5 lg:py-5 xl:px-7 xl:py-6"
            >
              <div className="hidden lg:flex lg:h-full lg:min-h-0 lg:w-full">
                <DesktopProjectStack
                  projects={displayProjects}
                  isCaseStudyOpen={expandedProject !== null}
                  isDesktop={isDesktop}
                  shouldReduceMotion={shouldReduceMotion}
                  onInspectProject={handleInspectProject}
                  onOpenInquiry={handleOpenInquiry}
                  onOpenStageLab={() => setIsLabOpen((prev) => !prev)}
                />
              </div>

              <div className="flex w-full flex-col justify-between gap-6 lg:hidden">
                <div className="w-full shrink-0">
                  <ProjectStage
                    projects={projects}
                    activeIndex={activeIndex}
                    isCaseStudyOpen={expandedProject !== null}
                    forceReducedMotion={labSettings.forceReducedMotion}
                    onSelectProject={handleSelectProject}
                    onStepProject={handleStepProject}
                    onInspectProject={handleInspectProject}
                    onOpenInquiry={handleOpenInquiry}
                  />
                </div>

                <div className="pt-2">
                  <ContactBadges
                    contacts={contacts}
                    variant="mobile"
                    onOpenInquiry={() => handleOpenInquiry("Custom Website")}
                  />
                </div>
              </div>
            </section>

            <CaseStudyStage
              project={expandedProject}
              totalProjects={caseStudyProjects.length}
              activeIndex={activeCaseStudyIndex}
              forceReducedMotion={labSettings.forceReducedMotion}
              architectureSlot={
                expandedProject?.id === "project-01-spatial-stage" ? (
                  <ProjectArchitectureDiagram />
                ) : undefined
              }
              onStepProject={handleStepProject}
              onClose={handleCloseCaseStudy}
            />
          </main>
        </LayoutGroup>

        <footer className="relative z-10 shrink-0 pt-2 lg:border-t lg:border-white/10 lg:pt-0">
          <div className="h-px w-full bg-gradient-to-r from-white/15 via-[#ff0f39]/55 to-white/15 lg:hidden" />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 font-mono text-[11px] tracking-[0.08em] text-neutral-300 lg:px-8 lg:py-2 xl:px-10">
            <span>© 2026 Navneet Skanda R</span>
            <div className="flex items-center gap-4">
              <Link
                href="/privacy"
                className="transition hover:text-white focus:outline-none focus-visible:underline"
              >
                Privacy
              </Link>
              <Link
                href="/terms"
                className="transition hover:text-white focus:outline-none focus-visible:underline"
              >
                Terms
              </Link>
            </div>
          </div>
        </footer>
      </div>

      <FCIModal
        isOpen={fciState.isOpen}
        initialService={fciState.service}
        directEmail={profile.directEmail}
        forceReducedMotion={labSettings.forceReducedMotion}
        onClose={handleCloseInquiry}
      />

      <CommandPalette
        isOpen={isPaletteOpen}
        commands={paletteCommands}
        forceReducedMotion={labSettings.forceReducedMotion}
        onClose={() => setIsPaletteOpen(false)}
      />
    </div>
  );
}
