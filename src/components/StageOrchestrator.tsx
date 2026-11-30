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
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { AvatarDissolve } from "@/components/AvatarDissolve";
import {
  CommandPalette,
  type PaletteCommand,
} from "@/components/CommandPalette";
import { ContactBadges } from "@/components/ContactBadges";
import { DesktopReticle } from "@/components/DesktopReticle";
import {
  EditorialViews,
  type EditorialTab,
} from "@/components/EditorialViews";
import { FCIModal } from "@/components/FCIModal";
import { ProjectArchitectureDiagram } from "@/components/ProjectArchitectureDiagram";
import { CaseStudyStage, ProjectStage } from "@/components/ProjectStage";
import { ScrambleText } from "@/components/ScrambleText";
import {
  StageLabControls,
  type StageLabSettings,
} from "@/components/StageLabControls";
import {
  EMPTY_PROJECT_FALLBACK,
  buildProjectIndexMap,
  clampProjectIndex,
  type FciServiceType,
  type PortfolioData,
  type ProjectItem,
} from "@/data/portfolio";

export interface StageOrchestratorProps {
  readonly data: PortfolioData;
}

const emptySubscribe = () => () => {};

interface StageState {
  readonly activeIndex: number;
  readonly expandedProjectId: string | null;
}

type StageAction =
  | { readonly type: "SELECT"; readonly index: number }
  | {
      readonly type: "STEP";
      readonly delta: number;
      readonly projects: readonly ProjectItem[];
    }
  | { readonly type: "INSPECT"; readonly index: number; readonly id: string }
  | { readonly type: "CLOSE" };

function stageReducer(state: StageState, action: StageAction): StageState {
  switch (action.type) {
    case "SELECT":
      return {
        ...state,
        activeIndex: action.index,
      };
    case "STEP": {
      const total = action.projects.length;
      if (total <= 1) return state;

      if (state.expandedProjectId !== null) {
        const caseStudies = action.projects.filter(
          (item) => item.kind === "project",
        );
        if (caseStudies.length <= 1) return state;
        const currentStudyIdx = caseStudies.findIndex(
          (item) => item.id === state.expandedProjectId,
        );
        const safeCurrent = currentStudyIdx >= 0 ? currentStudyIdx : 0;
        const nextStudy =
          caseStudies[
            (safeCurrent + action.delta + caseStudies.length) %
              caseStudies.length
          ];
        if (!nextStudy) return state;
        const nextGlobalIdx = action.projects.findIndex(
          (item) => item.id === nextStudy.id,
        );
        return {
          activeIndex: nextGlobalIdx >= 0 ? nextGlobalIdx : state.activeIndex,
          expandedProjectId: nextStudy.id,
        };
      }

      const nextIndex =
        (clampProjectIndex(state.activeIndex, total) + action.delta + total) %
        total;
      return {
        ...state,
        activeIndex: nextIndex,
      };
    }
    case "INSPECT":
      return {
        activeIndex: action.index,
        expandedProjectId: action.id,
      };
    case "CLOSE":
      return state.expandedProjectId === null
        ? state
        : { ...state, expandedProjectId: null };
  }
}

export function StageOrchestrator({ data }: StageOrchestratorProps) {
  const { profile, projects, contacts, services, faqs } = data;
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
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
    } catch {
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

  const paletteCommands: readonly PaletteCommand[] = useMemo(() => {
    const primaryProject = caseStudyProjects[0];
    return [
      ...(primaryProject
        ? [
            {
              id: "inspect-project-01",
              category: "Stage",
              label: `Inspect ${primaryProject.title}`,
              shortcut: "01",
              onSelect: () => handleInspectProject(primaryProject.id),
            },
          ]
        : []),
      {
        id: "tab-overview",
        category: "View",
        label: "View Overview & About Me",
        onSelect: () => {
          handleCloseCaseStudy();
          setEditorialTab("overview");
        },
      },
      {
        id: "tab-services",
        category: "View",
        label: "View Services (3 Offerings)",
        onSelect: () => {
          handleCloseCaseStudy();
          setEditorialTab("services");
        },
      },
      {
        id: "tab-qa",
        category: "View",
        label: "Read Client Q&A",
        onSelect: () => {
          handleCloseCaseStudy();
          setEditorialTab("qa");
        },
      },
      {
        id: "open-fci",
        category: "Action",
        label: "Start Project Inquiry / Email Me",
        shortcut: "FCI",
        onSelect: () => handleOpenInquiry("Custom Website"),
      },
      {
        id: "copy-email",
        category: "Action",
        label: `Copy Email (${profile.directEmail})`,
        onSelect: () => void handleCopyDirectEmail(),
      },
      {
        id: "toggle-lab",
        category: "Lab",
        label: isLabOpen ? "Close Stage Lab" : "Open Stage Lab Controls",
        onSelect: () => setIsLabOpen((prev) => !prev),
      },
      {
        id: "toggle-motion",
        category: "Lab",
        label: labSettings.forceReducedMotion
          ? "Disable Reduced Motion Override"
          : "Toggle Reduced Motion",
        onSelect: () =>
          handleUpdateLabSettings({
            forceReducedMotion: !labSettings.forceReducedMotion,
          }),
      },
    ];
  }, [
    caseStudyProjects,
    handleCloseCaseStudy,
    handleCopyDirectEmail,
    handleInspectProject,
    handleOpenInquiry,
    handleUpdateLabSettings,
    isLabOpen,
    labSettings.forceReducedMotion,
    profile.directEmail,
  ]);

  // Global keyboard shortcuts: Cmd/Ctrl+K palette, Escape layering, Left/Right carousel stepping.
  useEffect(() => {
    const handleWindowKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsPaletteOpen((prev) => !prev);
        return;
      }

      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return;
      }

      if (event.key === "Escape") {
        if (isPaletteOpen) {
          event.preventDefault();
          setIsPaletteOpen(false);
        } else if (fciState.isOpen) {
          event.preventDefault();
          handleCloseInquiry();
        } else if (isLabOpen) {
          event.preventDefault();
          setIsLabOpen(false);
        } else if (expandedProject) {
          event.preventDefault();
          dispatch({ type: "CLOSE" });
        }
        return;
      }

      if (isPaletteOpen || fciState.isOpen) {
        return;
      }

      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        dispatch({ type: "STEP", delta: 1, projects: displayProjects });
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        dispatch({ type: "STEP", delta: -1, projects: displayProjects });
      }
    };

    window.addEventListener("keydown", handleWindowKeyDown);
    return () => window.removeEventListener("keydown", handleWindowKeyDown);
  }, [
    displayProjects,
    expandedProject,
    fciState.isOpen,
    handleCloseInquiry,
    isLabOpen,
    isPaletteOpen,
  ]);

  // Throttled GPU-composited spotlight + portrait parallax (zero React state, zero gradient recalculation).
  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    if (shouldReduceMotion || expandedProject !== null || fciState.isOpen) {
      shell.style.setProperty("--parallax-x", "0px");
      shell.style.setProperty("--parallax-y", "0px");
      if (shouldReduceMotion) {
        shell.style.setProperty("--glow-x", "calc(68vw - 320px)");
        shell.style.setProperty("--glow-y", "calc(36vh - 320px)");
      }
      return;
    }

    let vw = window.innerWidth || 1280;
    let vh = window.innerHeight || 720;
    let rafId = 0;
    let latestGlowX = vw * 0.68 - 320;
    let latestGlowY = vh * 0.36 - 320;
    let latestParallaxX = 0;
    let latestParallaxY = 0;

    const handleResize = () => {
      vw = window.innerWidth || 1280;
      vh = window.innerHeight || 720;
    };

    const flushPointerVars = () => {
      rafId = 0;
      shell.style.setProperty("--glow-x", `${latestGlowX.toFixed(1)}px`);
      shell.style.setProperty("--glow-y", `${latestGlowY.toFixed(1)}px`);
      shell.style.setProperty(
        "--parallax-x",
        `${latestParallaxX.toFixed(2)}px`,
      );
      shell.style.setProperty(
        "--parallax-y",
        `${latestParallaxY.toFixed(2)}px`,
      );
    };

    const handlePointerMove = (event: globalThis.PointerEvent) => {
      if (event.pointerType === "touch") return;
      const normX = Math.max(0, Math.min(1, event.clientX / vw));
      const normY = Math.max(0, Math.min(1, event.clientY / vh));

      latestGlowX = event.clientX - 320;
      latestGlowY = event.clientY - 320;
      latestParallaxX = (normX - 0.5) * -16;
      latestParallaxY = (normY - 0.5) * -10;

      if (rafId === 0) {
        rafId = window.requestAnimationFrame(flushPointerVars);
      }
    };

    const handlePointerLeave = () => {
      latestGlowX = vw * 0.68 - 320;
      latestGlowY = vh * 0.36 - 320;
      latestParallaxX = 0;
      latestParallaxY = 0;
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(flushPointerVars);
      }
    };

    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.documentElement.addEventListener(
      "pointerleave",
      handlePointerLeave,
    );

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener(
        "pointerleave",
        handlePointerLeave,
      );
    };
  }, [shouldReduceMotion, expandedProject, fciState.isOpen]);

  const headerMetaText = expandedProject
    ? `Case Study // ${expandedProject.indexLabel}`
    : `Stage // v4 · ${String(activeIndex + 1).padStart(2, "0")}/${String(total).padStart(2, "0")}`;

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
      {/* Fixed-size GPU-composited radial glow layer */}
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

      {/* C3 Desktop Precision Reticle */}
      <DesktopReticle forceReducedMotion={labSettings.forceReducedMotion} />

      {/* Structural desktop frame with subtle 1px translucent editorial hairlines */}
      <div className="relative z-10 flex flex-1 flex-col lg:min-h-0 lg:border lg:border-white/10">
        {/* Optional B2 Editorial 12-Col Grid Wireframe Overlay */}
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

        {/* Top Brand Header + Controls + 1px Structural Divider */}
        <motion.header
          initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: 0.34, ease: [0.22, 1, 0.36, 1] }
          }
          className="relative z-20 shrink-0 lg:border-b lg:border-white/10"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 lg:px-10 lg:py-3 xl:px-14">
            <span
              tabIndex={0}
              className="inline-block cursor-default font-brand text-3xl tracking-[0.14em] text-white drop-shadow-[0_0_16px_rgba(255,15,57,0.5)] transition hover:drop-shadow-[0_0_22px_rgba(255,15,57,0.75)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] sm:text-4xl lg:text-[2.3rem]"
            >
              <ScrambleText
                text={profile.brand}
                scrambleOnHover
                durationMs={250}
              />
            </span>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setIsLabOpen((prev) => !prev)}
                aria-expanded={isLabOpen}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-[12.5px] tracking-[0.14em] uppercase transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39] ${
                  isLabOpen
                    ? "border-[#ff0f39] bg-[#ff0f39]/22 text-white"
                    : "border-white/15 bg-neutral-950/85 text-neutral-300 hover:border-[#ff0f39]/60 hover:text-white"
                }`}
              >
                Stage Lab
              </button>

              <button
                type="button"
                onClick={() => setIsPaletteOpen(true)}
                aria-label="Open command palette"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-neutral-950/85 px-3.5 py-1.5 font-mono text-[12.5px] tracking-[0.14em] text-neutral-300 uppercase transition hover:border-[#ff0f39]/60 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff0f39]"
              >
                <span>Cmd</span>
                <span className="text-[#ff4d6d]">⌘K</span>
              </button>

              <span className="hidden font-mono text-[13px] tracking-[0.18em] text-white/70 uppercase sm:inline">
                {headerMetaText}
              </span>
            </div>
          </div>
          <div className="h-px w-full bg-gradient-to-r from-[#ff0f39]/75 via-white/20 to-white/10 lg:hidden" />
        </motion.header>

        {/* B2 Stage Lab Micro-Controls */}
        <StageLabControls
          isOpen={isLabOpen}
          settings={labSettings}
          onUpdateSettings={handleUpdateLabSettings}
          onClose={() => setIsLabOpen(false)}
        />

        {/* Quick Toast for Command Palette Copy Email */}
        {quickStatusToast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 rounded-full border border-[#ff0f39]/60 bg-neutral-950/96 px-4 py-2 font-mono text-xs text-rose-100 shadow-[0_12px_32px_rgba(0,0,0,0.85)]"
          >
            {quickStatusToast}
          </div>
        )}

        {/* Main Content: Balanced 3-zone Desktop 100dvh vs Mobile vertical scroll */}
        <LayoutGroup>
          <main className="relative z-10 flex flex-1 flex-col lg:min-h-0 lg:grid lg:grid-cols-12">
            {/* Center atmospheric watermark & system telemetry (desktop negative space) */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 z-0 hidden select-none transition-opacity duration-300 lg:block ${
                expandedProject ? "opacity-35" : "opacity-100"
              }`}
            >
              <div className="absolute inset-y-0 right-0 left-[41.6667%] flex items-center justify-center px-6 opacity-[0.028]">
                <span className="font-brand text-[clamp(3rem,5.2vw,5.75rem)] tracking-[0.18em] text-white whitespace-nowrap">
                  NSR // 01
                </span>
              </div>

              <span className="absolute top-3 left-4 font-mono text-[10px] tracking-[0.26em] text-white uppercase opacity-[0.05]">
                GRID // 12-COL · STAGE 04
              </span>
              <span className="absolute top-3 right-4 font-mono text-[10px] tracking-[0.26em] text-white uppercase opacity-[0.05]">
                12.9716° N · 77.5946° E
              </span>
              <span className="absolute bottom-3 left-[41.6667%] ml-4 font-mono text-[10px] tracking-[0.26em] text-white uppercase opacity-[0.05]">
                SYS // ACTIVE · V4.0
              </span>
            </div>

            {/* Mobile Screen 1 Avatar (hidden on desktop where avatar lives in right column) */}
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

            {/* Left Column (Desktop: Editorial Views + Contact Badges) */}
            <section
              aria-label="About, services, and Q&A"
              className="flex flex-col justify-between pb-6 lg:col-span-5 lg:min-h-0 lg:border-r lg:border-white/10 lg:p-0"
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

              {/* Zone 3: Desktop Contact Badges */}
              <div className="hidden lg:block lg:border-t lg:border-white/10 lg:px-6 lg:py-4 xl:px-8 xl:py-5">
                <ContactBadges
                  contacts={contacts}
                  variant="desktop"
                  onOpenInquiry={() => handleOpenInquiry("Custom Website")}
                />
              </div>
            </section>

            {/* Right Column (Desktop: Avatar + Dissolve Zone + Horizontal Coverflow) / Mobile Screen 2 */}
            <section
              aria-label="Featured projects and inquiry cards"
              className="flex flex-col justify-between gap-6 pb-6 lg:col-span-7 lg:min-h-0 lg:items-end lg:gap-0 lg:px-8 lg:py-3 xl:px-14"
            >
              <div className="flex w-full flex-col justify-between gap-6 lg:ml-auto lg:h-full lg:min-h-0 lg:max-w-[620px] lg:gap-0 xl:max-w-[660px]">
                {/* Desktop Avatar Dissolve + Foreground Rain */}
                <div className="hidden lg:flex lg:min-h-0 lg:w-full lg:flex-1 lg:items-start lg:justify-center">
                  <AvatarDissolve
                    avatarSrc={profile.avatarSrc}
                    avatarAlt={profile.avatarAlt}
                    isDimmed={expandedProject !== null || fciState.isOpen}
                    rainDensity={labSettings.rainDensity}
                    rimIntensity={labSettings.rimIntensity}
                    forceReducedMotion={labSettings.forceReducedMotion}
                  />
                </div>

                {/* Interactive Coverflow Selector (Project 01 + Flanking Work With Me CTAs) */}
                <div className="w-full shrink-0 lg:pt-1">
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

                {/* Mobile Staggered Contact Badges */}
                <div className="pt-2 lg:hidden">
                  <ContactBadges
                    contacts={contacts}
                    variant="mobile"
                    onOpenInquiry={() => handleOpenInquiry("Custom Website")}
                  />
                </div>
              </div>
            </section>

            {/* Option A Stage-Morph Expanded Case-Study View */}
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

        {/* Bottom 1px Structural Divider */}
        <footer className="relative z-10 shrink-0 pt-2 lg:border-t lg:border-white/10 lg:pt-0">
          <div className="h-px w-full bg-gradient-to-r from-white/15 via-[#ff0f39]/55 to-white/15 lg:hidden" />
        </footer>
      </div>

      {/* Frictionless Client Inquiry (FCI) Modal */}
      <FCIModal
        isOpen={fciState.isOpen}
        initialService={fciState.service}
        directEmail={profile.directEmail}
        forceReducedMotion={labSettings.forceReducedMotion}
        onClose={handleCloseInquiry}
      />

      {/* B3 Keyboard Command Palette (Cmd/Ctrl + K) */}
      <CommandPalette
        isOpen={isPaletteOpen}
        commands={paletteCommands}
        forceReducedMotion={labSettings.forceReducedMotion}
        onClose={() => setIsPaletteOpen(false)}
      />
    </div>
  );
}
