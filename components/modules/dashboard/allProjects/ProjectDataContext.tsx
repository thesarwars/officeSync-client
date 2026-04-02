
"use client";
import React, { createContext, useContext, useCallback, useMemo, useSyncExternalStore } from "react";
import { Project } from "@/types/projects/Projects";

// ─── Data types ────────────────────────────────────────────────────────────────

interface StatusProjects {
  data: Project[];
  hasMore: boolean;
  totalItems: number;
  lastPage: number;
  filterKey: string;
}

type ProjectsByStatus = Record<string, StatusProjects>;

// ─── Minimal external store ───────────────────────────────────────────────────
// Higher performance than React Context for high-frequency updates (drag/drop).

type Listener = () => void;

interface ProjectStore {
  projectsByStatus: ProjectsByStatus;
  projectIdToStatusId: Map<string, string>; // Maps projectId -> statusId
  allProjects: Map<string, Project>;         // Maps projectId -> Project object for O(1) lookup
  movingProjectIds: Set<string>;
  refreshSignal: number;
  activeProject: Project | null;             // Currently dragged project — owned by store, not component state
}

function createProjectStore() {
  let state: ProjectStore = {
    projectsByStatus: {},
    projectIdToStatusId: new Map(),
    allProjects: new Map(),
    movingProjectIds: new Set<string>(),
    refreshSignal: 0,
    activeProject: null,
  };
  const listeners = new Set<Listener>();

  function getState() { return state; }

  function setState(updater: (prev: ProjectStore) => ProjectStore) {
    state = updater(state);
    listeners.forEach(l => l());
  }

  function subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return { getState, setState, subscribe };
}

export const projectStore = createProjectStore();

const EMPTY_SLICE: StatusProjects = { data: [], hasMore: true, totalItems: 0, lastPage: 0, filterKey: "" };
const EMPTY_SET = new Set<string>();
const EMPTY_OBJECT = {};

// ─── Stable Selectors ──────────────────────────────────────────────────────────

const getProjectsByStatusSnapshot = () => projectStore.getState().projectsByStatus;
const getMovingProjectIdsSnapshot = () => projectStore.getState().movingProjectIds;
const getRefreshSignalSnapshot    = () => projectStore.getState().refreshSignal;

// ─── Context type definitions ─────────────────────────────────────────────────

interface ProjectActionsContextType {
  setProjects: (statusId: string, projects: Project[], pagination: { hasMore: boolean; totalItems: number; page: number; filterKey: string }, isAppend?: boolean) => void;
  addProject: (project: Project) => void;
  removeProject: (projectId: string, statusId: string) => void;
  removeProjectFromAllStatuses: (projectId: string) => void;
  moveProject: (projectId: string, fromStatusId: string, toStatusId: string, toStatusName: string, toStatusColor: string) => void;
  triggerRefresh: () => void;
  setMovingState: (projectId: string, isMoving: boolean) => void;
  setActiveDragProject: (project: Project | null) => void;
  getProjectsByStatus: () => ProjectsByStatus;
  clearProjects: (statusId: string, filterKey: string) => void;
}

const ProjectActionsContext = createContext<ProjectActionsContextType | undefined>(undefined);

// ─── Provider ──────────────────────────────────────────────────────────────────
export const ProjectDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {

  const setMovingState = useCallback((projectId: string, isMoving: boolean) => {
    projectStore.setState(prev => {
      if (prev.movingProjectIds.has(projectId) === isMoving) return prev;
      const newSet = new Set(prev.movingProjectIds);
      if (isMoving) newSet.add(projectId);
      else newSet.delete(projectId);
      return { ...prev, movingProjectIds: newSet };
    });
  }, []);

  const triggerRefresh = useCallback(() => {
    projectStore.setState(prev => ({ ...prev, refreshSignal: prev.refreshSignal + 1 }));
  }, []);

  const setProjects = useCallback((statusId: string, projects: Project[], pagination: { hasMore: boolean; totalItems: number; page: number; filterKey: string }, isAppend = false) => {
    projectStore.setState(prev => {
      const current = prev.projectsByStatus[statusId] || EMPTY_SLICE;

      // O(N) deduplication using Set
      const currentIds = new Set(current.data.map(p => p.id));
      const uniqueNewProjects = isAppend ? projects.filter(p => !currentIds.has(p.id)) : projects;
      const newData = isAppend ? [...current.data, ...uniqueNewProjects] : projects;

      const newProjectIdToStatusId = new Map(prev.projectIdToStatusId);
      const newAllProjects = new Map(prev.allProjects);

      projects.forEach(project => {
        newAllProjects.set(project.id, project);
        // Only map primary status buckets (not 'all-' composite keys)
        if (!statusId.startsWith('all-')) {
          // Robustly extract the rawStatusId by removing the -my or -all suffix
          const baseStatusId = statusId.replace(/-(my|all)$/, "");
          newProjectIdToStatusId.set(project.id, baseStatusId);
        }
      });

      return {
        ...prev,
        projectsByStatus: {
          ...prev.projectsByStatus,
          [statusId]: {
            data: newData,
            hasMore: pagination.hasMore,
            totalItems: pagination.totalItems,
            lastPage: pagination.page,
            filterKey: pagination.filterKey,
          },
        },
        projectIdToStatusId: newProjectIdToStatusId,
        allProjects: newAllProjects,
      };
    });
  }, []);
  
  /**
   * Helper to check if a project matches the filters encoded in a filterKey.
   * filterKey format: ${apiStatusId}|${limit}|${sortBy}|${sortOrder}|${priority}|${isMyView}|${refreshSignal}
   */
  const matchesFilterKey = useCallback((project: Project, filterKey: string) => {
    if (!filterKey) return true;
    const parts = filterKey.split('|');
    if (parts.length < 6) return true;

    const [apiStatusId, , , , priority, isMyViewStr, deletedOnlyStr] = parts;
    const isMyView = isMyViewStr === 'true';
    const deletedOnly = deletedOnlyStr === 'true';

    // 0. Deleted Status Check
    if (!!project.isDeleted !== deletedOnly) return false;

    // 1. Status Check
    if (apiStatusId && apiStatusId !== "all" && project.status?.id !== apiStatusId) return false;

    // 1. Priority Check
    if (priority && priority !== "All") {
      if (project.priority?.toLowerCase() !== priority.toLowerCase()) return false;
    }

    // 2. My View Check
    if (isMyView) {
      // For now, if it's a "My View" bucket, we assume new/moved projects match 
      // because the user is usually the one performing the action.
    }

    return true;
  }, []);

  const addProject = useCallback((project: Project) => {
    projectStore.setState(prev => {
      const statusId = project?.status?.id || "unassigned";
      const newMap = { ...prev.projectsByStatus };
      const newProjectIdToStatusId = new Map(prev.projectIdToStatusId);
      const newAllProjects = new Map(prev.allProjects);

      newProjectIdToStatusId.set(project.id, statusId);
      newAllProjects.set(project.id, project);

      let updated = false;
      Object.keys(newMap).forEach(key => {
        const isAllProjects = key.includes("all-");
        const isMatchStatus = key.startsWith(`${statusId}-`);
        if (isAllProjects || isMatchStatus) {
          const current = newMap[key];
          
          // ─── Filter Awareness ───
          // If the bucket has a filterKey, ensure the project actually matches it
          if (current.filterKey && !matchesFilterKey(project, current.filterKey)) return;

          // O(1) check: skip if already present
          if (current.data.some(p => p.id === project.id)) return;
          newMap[key] = { ...current, data: [project, ...current.data], totalItems: (current.totalItems || 0) + 1 };
          updated = true;
        }
      });

      if (!updated) {
        // New project not yet in any bucket — only update maps if truly new
        if (prev.allProjects.get(project.id)) return prev;
      }

      return {
        ...prev,
        projectsByStatus: newMap,
        projectIdToStatusId: newProjectIdToStatusId,
        allProjects: newAllProjects,
      };
    });
  }, [matchesFilterKey]);

  const removeProject = useCallback((projectId: string, statusId: string) => {
    projectStore.setState(prev => {
      const current = prev.projectsByStatus[statusId];
      if (!current || !current.data.some(p => p.id === projectId)) return prev;

      return {
        ...prev,
        projectsByStatus: {
          ...prev.projectsByStatus,
          [statusId]: {
            ...current,
            data: current.data.filter(p => p.id !== projectId),
            totalItems: Math.max(0, current.totalItems - 1),
          },
        },
      };
    });
  }, []);

  const removeProjectFromAllStatuses = useCallback((projectId: string) => {
    projectStore.setState(prev => {
      const projectToRemove = prev.allProjects.get(projectId);
      const newMap = { ...prev.projectsByStatus };
      let changed = false;

      Object.keys(newMap).forEach(key => {
        const bucket = newMap[key];
        const index = bucket.data.findIndex(p => p.id === projectId);
        const matches = projectToRemove && matchesFilterKey(projectToRemove, bucket.filterKey);

        if (index !== -1 || matches) {
          const newData = index !== -1 ? bucket.data.filter(p => p.id !== projectId) : bucket.data;
          const newTotal = matches ? Math.max(0, bucket.totalItems - 1) : bucket.totalItems;
          
          newMap[key] = {
            ...bucket,
            data: newData,
            totalItems: newTotal,
          };
          changed = true;
        }
      });
      return changed ? { ...prev, projectsByStatus: newMap } : prev;
    });
  }, [matchesFilterKey]);

  const moveProject = useCallback((projectId: string, fromStatusId: string, toStatusId: string, toStatusName: string, toStatusColor: string) => {
    projectStore.setState(prev => {
      // O(1) project lookup using allProjects map
      const projectToMove = prev.allProjects.get(projectId);
      if (!projectToMove) return prev;

      const updatedProject = {
        ...projectToMove,
        status: { ...projectToMove.status!, id: toStatusId, name: toStatusName, color: toStatusColor }
      };

      const newProjectIdToStatusId = new Map(prev.projectIdToStatusId);
      const newAllProjects = new Map(prev.allProjects);
      newProjectIdToStatusId.set(projectId, toStatusId);
      newAllProjects.set(projectId, updatedProject);

      // ─── Targeted bucket updates ──────────────────────────────────────────────
      // Only update the source, target, and "all-" buckets.
      // All other column buckets keep their references stable (no Context Cascade).
      const newMap = { ...prev.projectsByStatus };

      Object.keys(newMap).forEach(key => {
        const isAllBucket    = key.startsWith("all-");
        const isSourceBucket = !isAllBucket && key.startsWith(`${fromStatusId}-`);
        const isTargetBucket = !isAllBucket && key.startsWith(`${toStatusId}-`);

        // Skip any bucket not involved in this move
        if (!isAllBucket && !isSourceBucket && !isTargetBucket) return;

        const currentBucket = newMap[key];

        if (isAllBucket) {
          // ─── Filter Awareness ───
          if (currentBucket.filterKey && !matchesFilterKey(updatedProject, currentBucket.filterKey)) {
             // If it no longer matches 'all-' filters (e.g. priority changed), remove it
             newMap[key] = {
               ...currentBucket,
               data: currentBucket.data.filter(p => p.id !== projectId),
               totalItems: Math.max(0, currentBucket.totalItems - 1),
             };
             return;
          }

          // In-place index replacement to avoid a full .map() scan
          const idx = currentBucket.data.findIndex(p => p.id === projectId);
          if (idx === -1) return;
          const newData = [...currentBucket.data];
          newData[idx] = updatedProject;
          newMap[key] = { ...currentBucket, data: newData };
        } else if (isSourceBucket) {
          if (!currentBucket.data.some(p => p.id === projectId)) return;
          newMap[key] = {
            ...currentBucket,
            data: currentBucket.data.filter(p => p.id !== projectId),
            totalItems: Math.max(0, currentBucket.totalItems - 1),
          };
        } else if (isTargetBucket) {
          // ─── Filter Awareness ───
          if (currentBucket.filterKey && !matchesFilterKey(updatedProject, currentBucket.filterKey)) return;

          if (currentBucket.data.some(p => p.id === projectId)) {
            // Already in target — just update metadata
            newMap[key] = {
              ...currentBucket,
              data: currentBucket.data.map(p => p.id === projectId ? updatedProject : p),
            };
          } else {
            newMap[key] = {
              ...currentBucket,
              data: [updatedProject, ...currentBucket.data],
              totalItems: currentBucket.totalItems + 1,
            };
          }
        }
      });

      return {
        ...prev,
        projectsByStatus: newMap,
        projectIdToStatusId: newProjectIdToStatusId,
        allProjects: newAllProjects,
      };
    });
  }, [matchesFilterKey]);

  const setActiveDragProject = useCallback((project: Project | null) => {
    projectStore.setState(prev => {
      if (prev.activeProject === project) return prev;
      return { ...prev, activeProject: project };
    });
  }, []);

  const clearProjects = useCallback((statusId: string, filterKey: string) => {
    projectStore.setState(prev => {
      const newMap = { ...prev.projectsByStatus };
      // Always update if specific status exists OR we want to initialize it correctly
      newMap[statusId] = { ...EMPTY_SLICE, filterKey };
      return { ...prev, projectsByStatus: newMap };
    });
  }, []);

  const getProjectsByStatus = useCallback(() => projectStore.getState().projectsByStatus, []);

  const actionsValue = useMemo<ProjectActionsContextType>(() => ({
    setProjects, addProject, removeProject, removeProjectFromAllStatuses,
    moveProject, triggerRefresh, setMovingState, setActiveDragProject, getProjectsByStatus, clearProjects,
  }), [setProjects, addProject, removeProject, removeProjectFromAllStatuses,
      moveProject, triggerRefresh, setMovingState, setActiveDragProject, getProjectsByStatus, clearProjects]);

  return (
    <ProjectActionsContext.Provider value={actionsValue}>
      {children}
    </ProjectActionsContext.Provider>
  );
};

// ─── Granular Data Reading Hooks (Bypass Context Cascade) ─────────────────────

/** Stable mutation callbacks. Does NOT trigger re-renders when data changes. */
export const useProjectActions = () => {
  const context = useContext(ProjectActionsContext);
  if (!context) {
    return {
      setProjects: () => {},
      addProject: () => {},
      removeProject: () => {},
      removeProjectFromAllStatuses: () => {},
      moveProject: () => {},
      triggerRefresh: () => {},
      setMovingState: () => {},
      setActiveDragProject: () => {},
      getProjectsByStatus: () => ({}),
      clearProjects: () => {},
    } as unknown as ProjectActionsContextType;
  }
  return context;
};

/** Re-renders ONLY when the specific column slice changes. */
export function useProjectSlice(contextKey: string): StatusProjects {
  const getSnapshot = useCallback(
    () => projectStore.getState().projectsByStatus[contextKey] ?? EMPTY_SLICE,
    [contextKey]
  );
  return useSyncExternalStore(projectStore.subscribe, getSnapshot, () => EMPTY_SLICE);
}

/** Re-renders ONLY when movingProjectIds set changes. */
export const useProjectMovingState = () => {
  const movingProjectIds = useSyncExternalStore(
    projectStore.subscribe,
    getMovingProjectIdsSnapshot,
    () => EMPTY_SET
  );
  const { setMovingState } = useProjectActions();
  return { movingProjectIds, setMovingState };
};

/**
 * Granular hook — re-renders ONLY when THIS SPECIFIC project's moving state changes.
 * Use this instead of useProjectMovingState() in ProjectCard to prevent all cards
 * from re-rendering when any single project starts/stops moving.
 */
export function useIsProjectMoving(projectId: string): boolean {
  const getSnapshot = useCallback(
    () => projectStore.getState().movingProjectIds.has(projectId),
    [projectId]
  );
  return useSyncExternalStore(projectStore.subscribe, getSnapshot, () => false);
}

/** Re-renders ONLY when global refresh is triggered. */
export function useProjectRefreshSignal() {
  return useSyncExternalStore(
    projectStore.subscribe,
    getRefreshSignalSnapshot,
    () => 0
  );
}

/**
 * Granular hook — ONLY the DragOverlay subscribes to activeProject changes.
 * ProjectBoard itself does NOT maintain activeProject in useState, so it never
 * re-renders during drag. This is the key fix for the 30+ render problem.
 */
export function useActiveDragProject(): Project | null {
  const getSnapshot = useCallback(() => projectStore.getState().activeProject, []);
  return useSyncExternalStore(projectStore.subscribe, getSnapshot, () => null);
}

/**
 * Compatibility hook — subscribes to projectsByStatus snapshot.
 * Note: Re-renders on ANY project change across ALL columns.
 * Prefer useProjectSlice() for column-scoped reads.
 */
export const useProjectDataStore = () => {
  const projectsByStatus = useSyncExternalStore(
    projectStore.subscribe,
    getProjectsByStatusSnapshot,
    () => EMPTY_OBJECT as ProjectsByStatus
  );
  const refreshSignal = useSyncExternalStore(
    projectStore.subscribe,
    getRefreshSignalSnapshot,
    () => 0
  );

  return useMemo(() => ({
    projectsByStatus,
    refreshSignal,
  }), [projectsByStatus, refreshSignal]);
};

/** Compatibility alias — use granular hooks above for new code. */
export const useProjectData = () => {
  const { projectsByStatus, refreshSignal } = useProjectDataStore();
  const actions = useProjectActions();
  const { movingProjectIds } = useProjectMovingState();

  return useMemo(() => ({
    projectsByStatus,
    refreshSignal,
    movingProjectIds,
    ...actions,
  }), [projectsByStatus, refreshSignal, movingProjectIds, actions]);
};
