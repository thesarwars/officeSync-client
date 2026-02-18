"use client";
import React, { createContext, useContext, useState, useCallback } from "react";
import { Project } from "@/types/projects/Projects";

interface StatusProjects {
  data: Project[];
  hasMore: boolean;
  totalItems: number;
  lastPage: number;
}

interface ProjectDataContextType {
  projectsByStatus: Record<string, StatusProjects>;
  setProjects: (statusId: string, projects: Project[], pagination: { hasMore: boolean; totalItems: number; page: number }, isAppend?: boolean) => void;
  removeProject: (projectId: string, statusId: string) => void;
  addProject: (project: Project) => void;
  moveProject: (projectId: string, fromStatusId: string, toStatusId: string, toStatusName: string, toStatusColor: string) => void;
  refreshSignal: number;
  triggerRefresh: () => void;
  movingProjectIds: Set<string>;
  setMovingState: (projectId: string, isMoving: boolean) => void;
}

const ProjectDataContext = createContext<ProjectDataContextType | undefined>(undefined);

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

  return (
    <ProjectDataContext.Provider value={{ 
      projectsByStatus, 
      setProjects, 
      addProject, 
      removeProject, 
      moveProject,
      refreshSignal,
      triggerRefresh,
      movingProjectIds,
      setMovingState
    }}>
      {children}
    </ProjectDataContext.Provider>
  );
};

export const useProjectData = () => {
  const context = useContext(ProjectDataContext);
  if (!context) {
    // Return dummy values to prevent app crash if used outside provider
    return {
      projectsByStatus: {} as Record<string, StatusProjects>,
      setProjects: () => {},
      removeProject: () => {},
      addProject: () => {},
      moveProject: () => {},
      refreshSignal: 0,
      triggerRefresh: () => {},
      movingProjectIds: new Set<string>(),
      setMovingState: () => {},
    };
  }
  return context;
};
