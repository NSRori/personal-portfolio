import { clampProjectIndex, type ProjectItem } from "@/data/portfolio";

export interface StageState {
  readonly activeIndex: number;
  readonly expandedProjectId: string | null;
}

export type StageAction =
  | { readonly type: "SELECT"; readonly index: number }
  | {
      readonly type: "STEP";
      readonly delta: number;
      readonly projects: readonly ProjectItem[];
    }
  | { readonly type: "INSPECT"; readonly index: number; readonly id: string }
  | { readonly type: "CLOSE" };

export function stageReducer(
  state: StageState,
  action: StageAction,
): StageState {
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
