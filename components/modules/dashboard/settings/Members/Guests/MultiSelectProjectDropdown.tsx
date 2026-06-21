/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { FaCaretDown } from "react-icons/fa6";
import { IoCheckmark, IoSearch, IoClose } from "react-icons/io5";
import { ImSpinner2 } from "react-icons/im";
import { useGetAllProjectsQuery } from "@/lib/api/projectsApi";
import { getLibraryIcon } from "@/components/shared/Icons/libraryIcons";

interface MultiSelectProjectDropdownProps {
  value: string[];
  onChange: (ids: string[]) => void;
  error?: string;
  placeholder?: string;
}

interface ProjectOption {
  id: string;
  name: string;
  icon?: string;
}

const MultiSelectProjectDropdown = ({
  value,
  onChange,
  error,
  placeholder = "Select projects",
}: MultiSelectProjectDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const {
    data: projectsResponse,
    isLoading,
    isError,
    refetch,
  } = useGetAllProjectsQuery({ page: 1, limit: 100 });

  const projects: ProjectOption[] = useMemo(() => {
    if (!projectsResponse) return [];
    const list = Array.isArray(projectsResponse)
      ? projectsResponse
      : projectsResponse?.data || [];
    return list.map((p: any) => ({ id: p?.id, name: p?.name, icon: p?.icon }));
  }, [projectsResponse]);

  // Map for resolving selected ids to names (chips stay correct while searching).
  const projectById = useMemo(() => {
    const map = new Map<string, ProjectOption>();
    projects.forEach((p) => map.set(p.id, p));
    return map;
  }, [projects]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return projects;
    return projects.filter((p) => p.name?.toLowerCase().includes(term));
  }, [projects, search]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggle = (id: string) => {
    if (value.includes(id)) {
      onChange(value.filter((v) => v !== id));
    } else {
      onChange([...value, id]);
    }
  };

  const removeChip = (id: string) => onChange(value.filter((v) => v !== id));

  const renderIcon = (icon?: string) => {
    if (!icon) return null;
    const Icon = getLibraryIcon(icon);
    return Icon ? <Icon className="w-4 h-4 text-gray-500 shrink-0" /> : null;
  };

  return (
    <div className="relative w-full" ref={containerRef}>
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full min-h-11 px-3 py-2 rounded-lg border text-sm flex items-center justify-between gap-2 bg-white transition-colors ${
          error
            ? "border-red-500"
            : isOpen
              ? "border-blue-500"
              : "border-gray-200 hover:border-gray-300"
        }`}
      >
        <div className="flex flex-wrap items-center gap-1.5 flex-1 min-w-0">
          {value.length === 0 ? (
            <span className="text-gray-400">{placeholder}</span>
          ) : (
            value.map((id) => {
              const project = projectById.get(id);
              return (
                <span
                  key={id}
                  className="inline-flex items-center gap-1 max-w-full pl-2 pr-1 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-medium"
                >
                  <span className="truncate">{project?.name ?? "Project"}</span>
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      removeChip(id);
                    }}
                    className="p-0.5 rounded hover:bg-blue-100 transition-colors cursor-pointer"
                    aria-label={`Remove ${project?.name ?? "project"}`}
                  >
                    <IoClose className="w-3 h-3" />
                  </span>
                </span>
              );
            })
          )}
        </div>
        <FaCaretDown className="w-4 h-4 text-gray-500 shrink-0" />
      </button>

      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-50 overflow-hidden">
          {/* Search */}
          <div className="p-2 border-b border-gray-100 sticky top-0 bg-white">
            <div className="relative">
              <IoSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects..."
                className="w-full h-9 pl-9 pr-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Options */}
          <div className="max-h-56 overflow-y-auto py-1">
            {isLoading ? (
              <div className="flex items-center justify-center gap-2 py-8 text-gray-500">
                <ImSpinner2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">Loading projects...</span>
              </div>
            ) : isError ? (
              <div className="flex flex-col items-center gap-2 py-8 px-4 text-center">
                <p className="text-sm text-red-500">Failed to load projects.</p>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                  Retry
                </button>
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-8 px-4 text-center text-sm text-gray-500">
                {search ? "No projects match your search." : "No projects found."}
              </div>
            ) : (
              filtered.map((project) => {
                const selected = value.includes(project.id);
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => toggle(project.id)}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 text-left hover:bg-gray-50 transition-colors ${
                      selected ? "bg-blue-50" : ""
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {renderIcon(project.icon)}
                      <span className="text-sm text-gray-900 truncate">
                        {project.name}
                      </span>
                    </span>
                    {selected && (
                      <IoCheckmark className="w-4 h-4 text-blue-600 shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MultiSelectProjectDropdown;
