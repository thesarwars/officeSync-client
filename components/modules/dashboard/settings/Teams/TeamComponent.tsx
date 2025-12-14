"use client";
import React, { useEffect, useState } from "react";
import { TiArrowSortedDown } from "react-icons/ti";
import { GoArrowDown } from "react-icons/go";
import { BsThreeDotsVertical } from "react-icons/bs";
import { LuSearch, LuPlus } from "react-icons/lu";
import Image, { StaticImageData } from "next/image";

import team1Logo from "@/public/assets/settings/TeamsSvg/team1-logo.png";
import team2Logo from "@/public/assets/settings/TeamsSvg/team2-logo.png";
import CreateTeamModal from "@/components/modules/dashboard/settings/Teams/CreateTeamModal";
import MobileBackButton from "../MobileBackButton";
import { getTeamIcon } from "../../../../shared/Teams/teamIcons";

interface Team {
  logo: StaticImageData;
  icon?: string;
  name: string;
  projects: string;
  members: string;
  tasks: string;
  status: "Active" | "Inactive";
  createdAt: string;
}

const demoTeamsData: Team[] = [
  {
    logo: team1Logo,
    icon: "Code",
    name: "Team name 1",
    projects: "02",
    members: "03",
    tasks: "04",
    status: "Active",
    createdAt: "Jan 21",
  },
  {
    logo: team2Logo,
    icon: "Design",
    name: "Team name 2",
    projects: "05",
    members: "06",
    tasks: "07",
    status: "Active",
    createdAt: "Jun 25",
  },
];

type FilterStatus = "All" | "Active" | "Inactive";

const TeamComponent = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("Active");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<string[]>(["Active"]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!isDropdownOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest("[data-dropdown-container]")) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isDropdownOpen]);

  const toggleGroup = (status: string) => {
    if (expandedGroups.includes(status)) {
      setExpandedGroups(expandedGroups.filter((s) => s !== status));
    } else {
      setExpandedGroups([...expandedGroups, status]);
    }
  };

  const filteredTeams =
    filterStatus === "All"
      ? demoTeamsData
      : demoTeamsData.filter((team) => team.status === filterStatus);

  const searchedTeams = filteredTeams.filter((team) =>
    team.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const groupedTeams = searchedTeams.reduce((acc, team) => {
    if (!acc[team.status]) {
      acc[team.status] = [];
    }
    acc[team.status].push(team);
    return acc;
  }, {} as Record<string, Array<(typeof demoTeamsData)[number]>>);

  return (
    <>
      <MobileBackButton
        title="Teams"
        actionButton={
          <button
            onClick={() => setIsModalOpen(true)}
            className="w-[127px] h-10 px-2 py-3.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
            aria-label="New Team"
          >
            <LuPlus className="w-5 h-5 text-white" />
            <span>New Team</span>
          </button>
        }
      />
      <div className="flex flex-col ">

        <h1 className="hidden lg:block text-[20px] font-medium text-gray-950 mb-6 pt-6 px-4 lg:px-6">
          Teams
        </h1>

        {/* Search and Filter Section */}
        <div className="w-full flex flex-col sm:flex-row justify-between gap-3 mb-6 px-4 lg:px-6 pt-4 lg:pt-0">
          <div className="flex flex-row gap-2 flex-1">
            {/* Search Input */}
            <div className="relative w-full sm:w-[320px] h-10">
              <LuSearch
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Filter by Name"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-full pl-10 pr-4 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </div>

            {/* Status Filter Dropdown */}
            <div className="relative" data-dropdown-container>
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full sm:w-[98px] h-10 px-3.5 py-2.5 bg-gray-100 rounded-lg text-gray-950 text-sm font-medium flex items-center justify-between hover:bg-gray-200 transition-colors"
              >
                <span>{filterStatus}</span>
                <TiArrowSortedDown className="w-4 h-4" />
              </button>

              {isDropdownOpen && (
                <div className="absolute top-12 left-0 w-full sm:w-[98px] bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                  {(["All", "Active", "Inactive"] as FilterStatus[]).map(
                    (status) => (
                      <button
                        key={status}
                        onClick={() => {
                          setFilterStatus(status);
                          setIsDropdownOpen(false);
                        }}
                        className="w-full px-3.5 py-2 text-left text-sm text-gray-950 hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg"
                      >
                        {status}
                      </button>
                    )
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Desktop New Team Button */}
          <div className="hidden lg:block">
            <button
              onClick={() => setIsModalOpen(true)}
              className="w-[127px] h-10 px-2.5 py-3.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <LuPlus className="w-5 h-5" />
              <span>New Team</span>
            </button>
          </div>
        </div>

        {/* Teams Table with Horizontal Scroll */}
        <div className="w-full bg-white overflow-x-auto">
          <div className="min-w-[600px]">
            {/* Table Header */}
            <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-4 px-6 py-4 border-b border-gray-200">
              <div className="flex items-center gap-1 text-sm font-medium text-gray-950 pl-6">
                Name
                <GoArrowDown className="w-4 h-4" />
              </div>
              <div className="text-sm font-medium text-gray-950">Projects</div>
              <div className="text-sm font-medium text-gray-950">Members</div>
              <div className="text-sm font-medium text-gray-950">Tasks</div>
              <div className="text-sm font-medium text-gray-950">Created</div>
            </div>

            {/* Table Body */}
            {Object.entries(groupedTeams).map(([status, teams]) => (
              <div key={status}>
                {/* Group Header */}
                <button
                  onClick={() => toggleGroup(status)}
                  className="w-full px-6 py-2 flex items-center gap-2 border-b border-gray-200 bg-black/5 hover:bg-gray-100 transition-colors text-left"
                >
                  <TiArrowSortedDown
                    className={`w-4 h-4 text-gray-500 transition-transform ${expandedGroups.includes(status) ? "" : "-rotate-90"
                      }`}
                  />
                  <span className="text-sm font-medium text-gray-950">
                    {status} {teams.length}
                  </span>
                </button>

                {/* Team Rows */}
                {expandedGroups.includes(status) &&
                  teams.map((team, index) => (
                    <div
                      key={index}
                      className={`grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-4 px-6 py-3 border-b border-gray-200 hover:bg-gray-50 transition-colors items-center ${index % 2 === 1 ? "bg-black/5" : ""
                        }`}
                    >
                      {/* Name Column - Aligned with group header text */}
                      <div className="flex items-center gap-2 pl-6">
                        {team.icon ? (
                          <div className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full text-gray-600">
                            {React.createElement(
                              getTeamIcon(team.icon) || "span",
                              { size: 16 }
                            )}
                          </div>
                        ) : (
                          <Image
                            src={team.logo}
                            alt={team.name}
                            width={16}
                            height={16}
                            className="rounded-full"
                          />
                        )}
                        <span className="text-sm text-gray-950">{team.name}</span>
                      </div>

                      {/* Projects Column */}
                      <div className="text-sm text-gray-950">{team.projects}</div>

                      {/* Members Column */}
                      <div className="text-sm text-gray-950">{team.members}</div>

                      {/* Tasks Column */}
                      <div className="text-sm text-gray-950">{team.tasks}</div>

                      {/* Created Column */}
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-950">
                          {team.createdAt}
                        </span>
                        <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                          <BsThreeDotsVertical className="w-4 h-4 text-gray-500" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Create Team Modal */}
      <CreateTeamModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
};

export default TeamComponent;
