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
}

const ProjectDataContext = createContext<ProjectDataContextType | undefined>(undefined);

export const ProjectDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projectsByStatus, setProjectsByStatus] = useState<Record<string, StatusProjects>>({});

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
      const statusId = project.status?.id || "unassigned";
      const current = prev[statusId] || { data: [], hasMore: true, totalItems: 0, lastPage: 0 };
      
      if (current.data.some(p => p.id === project.id)) return prev;

      return {
        ...prev,
        [statusId]: {
          ...current,
          data: [project, ...current.data],
          totalItems: current.totalItems + 1
        }
      };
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
      const source = prev[fromStatusId];
      const project = source?.data.find((p) => p.id === projectId);
      
      if (!project) return prev;

      const updatedProject = {
        ...project,
        status: { ...project.status!, id: toStatusId, name: toStatusName, color: toStatusColor }
      };

      const targetCount = prev[toStatusId] || { data: [], hasMore: true, totalItems: 0, lastPage: 0 };
      
      const newSourceData = source.data.filter((p) => p.id !== projectId);
      const newTargetData = [updatedProject, ...targetCount.data.filter(p => p.id !== projectId)];

      return {
        ...prev,
        [fromStatusId]: { 
          ...source, 
          data: newSourceData,
          totalItems: Math.max(0, source.totalItems - 1)
        },
        [toStatusId]: { 
          ...targetCount, 
          data: newTargetData,
          totalItems: targetCount.totalItems + 1
        },
      };
    });
  }, []);

  return (
    <ProjectDataContext.Provider value={{ projectsByStatus, setProjects, addProject, removeProject, moveProject }}>
      {children}
    </ProjectDataContext.Provider>
  );
};

export const useProjectData = () => {
  const context = useContext(ProjectDataContext);
  if (!context) {
    // Return dummy values to prevent app crash if used outside provider
    return {
      projectsByStatus: {},
      setProjects: () => {},
      removeProject: () => {},
      addProject: () => {},
      moveProject: () => {},
    };
  }
  return context;
};
