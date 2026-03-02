"use client";
import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import { Project } from "@/types/projects/Projects";

interface StatusProjects {
  data: Project[];
  hasMore: boolean;
  totalItems: number;
  lastPage: number;
}

// ─── Context type definitions ────────────────────────────────────────────────

/** Stable mutation callbacks — these never change reference. */
interface ProjectActionsContextType {
  setProjects: (statusId: string, projects: Project[], pagination: { hasMore: boolean; totalItems: number; page: number }, isAppend?: boolean) => void;
  removeProject: (projectId: string, statusId: string) => void;
  removeProjectFromAllStatuses: (projectId: string) => void;
  addProject: (project: Project) => void;
  moveProject: (projectId: string, fromStatusId: string, toStatusId: string, toStatusName: string, toStatusColor: string) => void;
  triggerRefresh: () => void;
  setMovingState: (projectId: string, isMoving: boolean) => void;
}

/** Mutable project data — changes when API data arrives or filters reset. */
interface ProjectDataContextType {
  projectsByStatus: Record<string, StatusProjects>;
  refreshSignal: number;
}

/** Drag/moving state — only changes during drag-and-drop. */
interface ProjectMovingContextType {
  movingProjectIds: Set<string>;
}

// ─── Three focused contexts ──────────────────────────────────────────────────
const ProjectActionsContext = createContext<ProjectActionsContextType | undefined>(undefined);
const ProjectDataContext = createContext<ProjectDataContextType | undefined>(undefined);
const ProjectMovingContext = createContext<ProjectMovingContextType | undefined>(undefined);

// ─── Provider ────────────────────────────────────────────────────────────────
export const ProjectDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projectsByStatus, setProjectsByStatus] = useState<Record<string, StatusProjects>>({});
  const [refreshSignal, setRefreshSignal] = useState(0);
  const [movingProjectIds, setMovingProjectIds] = useState<Set<string>>(new Set());

  const triggerRefresh = useCallback(() => {
    setRefreshSignal(prev => prev + 1);
  }, []);

  const setMovingState = useCallback((projectId: string, isMoving: boolean) => {
    setMovingProjectIds((prev) => {
      const newSet = new Set(prev);
      if (isMoving) {
        newSet.add(projectId);
      } else {
        newSet.delete(projectId);
      }
      return newSet;
    });
  }, []);

  const setProjects = useCallback((statusId: string, projects: Project[], pagination: { hasMore: boolean; totalItems: number; page: number }, isAppend = false) => {
    setProjectsByStatus((prev) => {
      const current = prev[statusId] || { data: [], hasMore: true, totalItems: 0, lastPage: 0 };
      const newData = isAppend
        ? [...current.data, ...projects.filter(p => !current.data.some(cp => cp.id === p.id))]
        : projects;

      return {
        ...prev,
        [statusId]: {
          data: newData,
          hasMore: pagination.hasMore,
          totalItems: pagination.totalItems,
          lastPage: pagination.page
        },
      };
    });
  }, []);

  const addProject = useCallback((project: Project) => {
    setProjectsByStatus((prev) => {
      const newMap = { ...prev };
      const statusId = project.status?.id || "unassigned";

      // Iterate through all keys in the context (all-all, all-my, status-all etc)
      // and update any that should contain this project
      Object.keys(newMap).forEach(key => {
        const isAllProjects = key.includes("all-");
        const isMatchStatus = key.startsWith(`${statusId}-`);

        if (isAllProjects || isMatchStatus) {
          const current = newMap[key];
          if (current.data.some(p => p.id === project.id)) return;

          newMap[key] = {
            ...current,
            data: [project, ...current.data],
            totalItems: current.totalItems + 1
          };
        }
      });

      return newMap;
    });
  }, []);

  const removeProject = useCallback((projectId: string, statusId: string) => {
    setProjectsByStatus((prev) => {
      const current = prev[statusId];
      if (!current) return prev;
      return {
        ...prev,
        [statusId]: {
          ...current,
          data: current.data.filter((p) => p.id !== projectId),
          totalItems: Math.max(0, current.totalItems - 1)
        },
      };
    });
  }, []);

  // Removes a project from every status bucket — callers don't need to know
  // which status the project belongs to, avoiding any data context subscription.
  const removeProjectFromAllStatuses = useCallback((projectId: string) => {
    setProjectsByStatus((prev) => {
      const newMap = { ...prev };
      let changed = false;
      Object.keys(newMap).forEach((key) => {
        const bucket = newMap[key];
        if (bucket.data.some((p) => p.id === projectId)) {
          newMap[key] = {
            ...bucket,
            data: bucket.data.filter((p) => p.id !== projectId),
            totalItems: Math.max(0, bucket.totalItems - 1),
          };
          changed = true;
        }
      });
      return changed ? newMap : prev;
    });
  }, []);

  const moveProject = useCallback((projectId: string, fromStatusId: string, toStatusId: string, toStatusName: string, toStatusColor: string) => {
    setProjectsByStatus((prev) => {
      const newMap = { ...prev };
      let projectToMove: Project | undefined;

      // First, find the project in ANY bucket
      for (const key in newMap) {
        const found = newMap[key].data.find(p => p.id === projectId);
        if (found) {
          projectToMove = found;
          break;
        }
      }

      if (!projectToMove) return prev;

      const updatedProject = {
        ...projectToMove,
        status: { ...projectToMove.status!, id: toStatusId, name: toStatusName, color: toStatusColor }
      };

      // Now update all buckets
      Object.keys(newMap).forEach(key => {
        const currentBucket = newMap[key];
        const isAllProjects = key.startsWith("all-");
        const isSourceStatus = key.startsWith(`${fromStatusId}-`);
        const isTargetStatus = key.startsWith(`${toStatusId}-`);

        if (isAllProjects) {
          // In "All Projects" bucket, just update the project instance
          newMap[key] = {
            ...currentBucket,
            data: currentBucket.data.map(p => p.id === projectId ? updatedProject : p)
          };
        } else if (isSourceStatus) {
          // In source status bucket, remove the project
          if (currentBucket.data.some(p => p.id === projectId)) {
            newMap[key] = {
              ...currentBucket,
              data: currentBucket.data.filter(p => p.id !== projectId),
              totalItems: Math.max(0, currentBucket.totalItems - 1)
            };
          }
        } else if (isTargetStatus) {
          // In target status bucket, add the project
          if (!currentBucket.data.some(p => p.id === projectId)) {
            newMap[key] = {
              ...currentBucket,
              data: [updatedProject, ...currentBucket.data],
              totalItems: currentBucket.totalItems + 1
            };
          } else {
            // Already there, just update
            newMap[key] = {
              ...currentBucket,
              data: currentBucket.data.map(p => p.id === projectId ? updatedProject : p)
            };
          }
        }
      });

      return newMap;
    });
  }, []);

  // ── Memoize each context value independently ─────────────────────────────
  // Actions never change (all callbacks have stable refs from useCallback)
  const actionsValue = useMemo<ProjectActionsContextType>(() => ({
    setProjects,
    removeProject,
    removeProjectFromAllStatuses,
    addProject,
    moveProject,
    triggerRefresh,
    setMovingState,
  }), [setProjects, removeProject, removeProjectFromAllStatuses, addProject, moveProject, triggerRefresh, setMovingState]);

  // Data only changes when project lists or refresh signal change
  const dataValue = useMemo<ProjectDataContextType>(() => ({
    projectsByStatus,
    refreshSignal,
  }), [projectsByStatus, refreshSignal]);

  // Moving state only changes on drag start/end
  const movingValue = useMemo<ProjectMovingContextType>(() => ({
    movingProjectIds,
  }), [movingProjectIds]);

  return (
    <ProjectActionsContext.Provider value={actionsValue}>
      <ProjectDataContext.Provider value={dataValue}>
        <ProjectMovingContext.Provider value={movingValue}>
          {children}
        </ProjectMovingContext.Provider>
      </ProjectDataContext.Provider>
    </ProjectActionsContext.Provider>
  );
};

// ─── Granular hooks ───────────────────────────────────────────────────────────

/**
 * Returns stable mutation callbacks.
 * Consumers of this hook will NEVER re-render due to project data changes.
 * Use in: ProjectBoard, CreateProjectDrawer, any mutation-only component.
 */
export const useProjectActions = () => {
  const context = useContext(ProjectActionsContext);
  if (!context) {
    return {
      setProjects: () => {},
      removeProject: () => {},
      removeProjectFromAllStatuses: () => {},
      addProject: () => {},
      moveProject: () => {},
      triggerRefresh: () => {},
      setMovingState: () => {},
    } as ProjectActionsContextType;
  }
  return context;
};

/**
 * Returns projectsByStatus and refreshSignal.
 * Re-renders only when project data changes.
 * Use in: useProjectStatusData.
 */
export const useProjectDataStore = () => {
  const context = useContext(ProjectDataContext);
  if (!context) {
    return { projectsByStatus: {} as Record<string, StatusProjects>, refreshSignal: 0 };
  }
  return context;
};

/**
 * Returns movingProjectIds (the Set of project IDs currently being dragged).
 * Re-renders only during drag-and-drop, NOT when project lists change.
 * Use in: ProjectCard only.
 */
export const useProjectMovingState = () => {
  const context = useContext(ProjectMovingContext);
  if (!context) return { movingProjectIds: new Set<string>() };
  return context;
};


export const useProjectData = () => {
  const { projectsByStatus, refreshSignal } = useProjectDataStore();
  const actions = useProjectActions();
  const { movingProjectIds } = useProjectMovingState();

  return {
    projectsByStatus,
    refreshSignal,
    movingProjectIds,
    ...actions,
  };
};
