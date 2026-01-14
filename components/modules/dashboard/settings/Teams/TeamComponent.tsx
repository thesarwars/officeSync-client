/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useMemo, useRef, useEffect, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import { LuPlus, LuSearch } from "react-icons/lu";
import { TiArrowSortedDown } from "react-icons/ti";
import { toast } from "sonner";

import CreateTeamModal from "@/components/modules/dashboard/settings/Teams/CreateTeamModal";
import MobileBackButton from "../MobileBackButton";
import { 
  useGetTeamsQuery, 
  useDeleteTeamMutation 
} from "@/lib/api/teamsApi";
import TeamTable from "./TeamTable";
import Pagination from "@/components/shared/Pagination/Pagination";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import ErrorStateComponent from "@/components/shared/ErrorStateComponent";
import EmptyStateComponent from "@/components/shared/EmptyStateComponent";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import useDebounce from "@/hooks/useDebounce";
import { Team } from "@/types/TeamType";
import { useRole } from "@/hooks/useRole";

type FilterStatus = "All" | "Active" | "Inactive";

const TeamComponent = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("All");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const filterDropdownRef = useRef<HTMLDivElement>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [teamToDelete, setTeamToDelete] = useState<Team | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const { isAdminOrOwner } = useRole();

  useLayoutEffect(() => {
    if (isDropdownOpen && filterButtonRef.current && filterDropdownRef.current) {
      const buttonRect = filterButtonRef.current.getBoundingClientRect();
      Object.assign(filterDropdownRef.current.style, {
        position: "fixed",
        top: `${buttonRect.bottom + 4}px`,
        left: `${buttonRect.left}px`,
        width: `${buttonRect.width}px`,
        minWidth: "98px",
        zIndex: "9999",
      });
    }
  }, [isDropdownOpen]);

  useEffect(() => {
    if (!isDropdownOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        filterDropdownRef.current && 
        !filterDropdownRef.current.contains(event.target as Node) &&
        filterButtonRef.current &&
        !filterButtonRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isDropdownOpen]);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const { data: teamsData, isLoading, isError, refetch } = useGetTeamsQuery({});
  const [deleteTeam, { isLoading: isDeleting }] = useDeleteTeamMutation();

  const teams = useMemo(() => (teamsData?.data as Team[]) || [], [teamsData]);

  const filteredTeams = useMemo(() => {
    return teams.filter((team: Team) => {
      const matchesSearch = team.name.toLowerCase().includes(debouncedSearchQuery.toLowerCase());
      const teamStatus = team.status || "Active"; // Fallback to Active
      const matchesFilter = filterStatus === "All" || teamStatus === filterStatus;
      return matchesSearch && matchesFilter;
    });
  }, [teams, debouncedSearchQuery, filterStatus]);

  const totalPages = Math.ceil(filteredTeams.length / itemsPerPage);
  const paginatedTeams = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredTeams.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredTeams, currentPage]);

  const handleEdit = (team: Team) => {
    setSelectedTeam(team);
    setIsModalOpen(true);
  };

  const handleDeleteClick = (team: Team) => {
    setTeamToDelete(team);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!teamToDelete) return;
    try {
      await deleteTeam(teamToDelete.id).unwrap();
      toast.success("Team deleted successfully");
      setIsDeleteModalOpen(false);
      setTeamToDelete(null);
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to delete team");
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTeam(null);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  if (isLoading) return <LoadingSpinner className="h-[calc(100vh-200px)]" />;
  if (isError) return <ErrorStateComponent onRetry={refetch} />;

  return (
    <>
      <MobileBackButton
        title="Teams"
        actionButton={
          <button
            onClick={() => isAdminOrOwner && setIsModalOpen(true)}
            disabled={!isAdminOrOwner}
            className={`w-[127px] h-10 px-2 py-3.5 rounded-lg text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
              isAdminOrOwner 
                ? "bg-blue-600 hover:bg-blue-700" 
                : "bg-blue-400 cursor-not-allowed opacity-70"
            }`}
          >
            <LuPlus className="w-5 h-5 text-white" />
            <span>New Team</span>
          </button>
        }
      />
      <div className="flex flex-col min-h-[calc(100vh-100px)]">
        <h1 className="hidden lg:block text-[20px] font-medium text-gray-950 mb-6 pt-6 px-4 lg:px-6">
          Teams
        </h1>

        <div className="w-full flex flex-col sm:flex-row justify-between gap-3 mb-6 px-4 lg:px-6 pt-4 lg:pt-0">
          <div className="flex flex-row gap-2 flex-1">
            <div className="relative w-full sm:w-[320px] h-10">
              <LuSearch
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Filter by Name"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full h-full pl-10 pr-4 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </div>

            <div className="relative">
              <button
                ref={filterButtonRef}
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full sm:w-[98px] h-10 px-3.5 py-2.5 bg-gray-100 rounded-lg text-gray-950 text-sm font-medium flex items-center justify-between hover:bg-gray-200 transition-colors"
              >
                <span>{filterStatus}</span>
                <TiArrowSortedDown className="w-4 h-4" />
              </button>

              {isDropdownOpen && createPortal(
                <div 
                  ref={filterDropdownRef}
                  className="bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden animate-in fade-in zoom-in duration-200"
                >
                  {["All", "Active", "Inactive"].map((status) => (
                    <button
                      key={status}
                      onClick={() => {
                        setFilterStatus(status as FilterStatus);
                        setIsDropdownOpen(false);
                        setCurrentPage(1);
                      }}
                      className="w-full px-3.5 py-2 text-left text-sm text-gray-950 hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg transition-colors"
                    >
                      {status}
                    </button>
                  ))}
                </div>,
                document.body
              )}
            </div>
          </div>

          <div className="hidden lg:block">
            <button
              onClick={() => isAdminOrOwner && setIsModalOpen(true)}
              disabled={!isAdminOrOwner}
              className={`w-[127px] h-10 px-2.5 py-3.5 rounded-lg text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                isAdminOrOwner 
                  ? "bg-blue-600 hover:bg-blue-700" 
                  : "bg-blue-400 cursor-not-allowed opacity-70"
              }`}
            >
              <LuPlus className="w-5 h-5" />
              <span>New Team</span>
            </button>
          </div>
        </div>

        <div className="flex-1">
          {filteredTeams.length > 0 ? (
            <div className="bg-white rounded-t-lg">
              <TeamTable 
                teams={paginatedTeams} 
                onEdit={handleEdit} 
                onDelete={handleDeleteClick} 
              />
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredTeams.length}
                itemsPerPage={itemsPerPage}
                onPageChange={handlePageChange}
                itemName="teams"
              />
            </div>
          ) : (
            <EmptyStateComponent 
              title="No teams found"
              message={searchQuery ? `No teams matching "${searchQuery}"` : "You haven't created any teams yet."}
              action={
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm flex items-center gap-2"
                >
                  <LuPlus className="w-4 h-4" />
                  Create Your First Team
                </button>
              }
            />
          )}
        </div>
      </div>

      <CreateTeamModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        team={selectedTeam}
      />

      <DeleteConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
        title="Delete Team"
        message={`Are you sure you want to delete "${teamToDelete?.name}"? This will remove all members and projects associated with this team.`}
      />
    </>
  );
};

export default TeamComponent;
