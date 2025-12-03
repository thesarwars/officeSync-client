"use client";
import React, { useState, useEffect } from "react";
import { IoDownloadOutline } from "react-icons/io5";
import { TiArrowSortedDown } from "react-icons/ti";
import { GoArrowDown } from "react-icons/go";

import { LuSearch, LuPlus } from "react-icons/lu";
import Image from "next/image";
import { mkConfig, generateCsv, download } from "export-to-csv";

import member1Avatar from "@/public/assets/settings/MembersSvg/member1-avatar.png";
import member2Avatar from "@/public/assets/settings/MembersSvg/member2-avatar.png";
import AddNewMemberModal from "@/components/modules/dashboard/settings/Members/AddNewMemberModal";
import MobileBackButton from "../MobileBackButton";

const demoMembersData = [
  {
    avatar: member1Avatar,
    name: "Member 1",
    email: "member1@gmail.com",
    role: "Admin",
    joined: "Jul 20",
    lastSeen: "Online",
    status: "Active",
  },
  {
    avatar: member2Avatar,
    name: "Member 2",
    email: "member2@gmail.com",
    role: "Admin (Invited)",
    joined: "Jul 20",
    lastSeen: "Offline",
    status: "Invited",
  },
];

type FilterStatus = "All" | "Active" | "Inactive" | "Invited";

const MemberComponent = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("All");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<string[]>([
    "Active",
    "Invited",
  ]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Add this effect to close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isDropdownOpen &&
        !(event.target as Element).closest(".dropdown-container")
      ) {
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

  const filteredMembers =
    filterStatus === "All"
      ? demoMembersData
      : demoMembersData.filter((member) => member.status === filterStatus);

  const searchedMembers = filteredMembers.filter(
    (member) =>
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const groupedMembers = searchedMembers.reduce((acc, member) => {
    if (!acc[member.status]) {
      acc[member.status] = [];
    }
    acc[member.status].push(member);
    return acc;
  }, {} as Record<string, typeof demoMembersData>);

  const handleExportCSV = () => {
    const csvConfig = mkConfig({
      useKeysAsHeaders: true,
      filename: `members-${new Date().toISOString().split("T")[0]}`,
    });

    const exportData = searchedMembers.map((member) => ({
      Name: member.name,
      Email: member.email,
      Role: member.role,
      Joined: member.joined,
      "Last Seen": member.lastSeen,
      Status: member.status,
    }));

    const csv = generateCsv(csvConfig)(exportData);
    download(csvConfig)(csv);
  };

  return (
    <>
      <MobileBackButton
        title="Members"
        actionButton={
          <button
            onClick={() => setIsModalOpen(true)}
            className="w-[100px] h-10 px-2 py-3.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
            aria-label="Invite Member"
          >
            <LuPlus className="w-5 h-5 text-white" />
            <span>Invite</span>
          </button>
        }
      />
      <div className="flex flex-col lg:pt-5">
        <h1 className="hidden lg:block text-[20px] font-medium text-gray-950 mb-6 pt-6 px-4 lg:px-6">
          Members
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
                placeholder="Search by name or email"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-full pl-10 pr-4 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </div>

            {/* Status Filter Dropdown */}
            <div className="relative dropdown-container">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full sm:w-auto min-w-[73px] h-10 px-3.5 py-2.5 bg-gray-100 rounded-lg text-gray-950 text-sm font-medium flex items-center justify-between hover:bg-gray-200 transition-colors"
              >
                <span>{filterStatus}</span>
                <TiArrowSortedDown className="w-4 h-4" />
              </button>

              {isDropdownOpen && (
                <div className="absolute top-12 md:left-0 left-[-20px] w-full sm:w-auto min-w-[98px] bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                  {(
                    ["All", "Active", "Inactive", "Invited"] as FilterStatus[]
                  ).map((status) => (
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
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Desktop Buttons */}
          <div className="hidden lg:flex items-center gap-2">
            {/* Export CSV Button */}
            <button
              onClick={handleExportCSV}
              className="h-10 px-3.5 py-2.5 bg-gray-100 border border-gray-200 rounded-lg text-gray-950 text-sm font-medium flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
            >
              <IoDownloadOutline className="w-5 h-5" />
              <span>Export CSV</span>
            </button>

            {/* Invite Button */}
            <button
              onClick={() => setIsModalOpen(true)}
              className="w-[100px] h-10 px-2.5 py-3.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <LuPlus className="w-5 h-5" />
              <span>Invite</span>
            </button>
          </div>

          {/* Mobile Export Button */}
          <div className="lg:hidden">
            <button
              onClick={handleExportCSV}
              className="w-full h-10 px-3.5 py-2.5 bg-gray-100 border border-gray-200 rounded-lg text-gray-950 text-sm font-medium flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
            >
              <IoDownloadOutline className="w-5 h-5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Members Table with Horizontal Scroll */}
        <div className="w-full bg-white overflow-x-auto">
          <div className="min-w-[700px]">
            {/* Table Header */}
            <div className="grid grid-cols-[2fr_2fr_1.5fr_1fr_1fr] gap-4 px-6 py-4 border-b border-gray-200">
              <div className="flex items-center gap-1 text-sm font-medium text-gray-950 pl-6">
                Name
                <GoArrowDown className="w-4 h-4" />
              </div>
              <div className="text-sm font-medium text-gray-950">Email</div>
              <div className="text-sm font-medium text-gray-950">Role</div>
              <div className="text-sm font-medium text-gray-950">Joined</div>
              <div className="text-sm font-medium text-gray-950">Last seen</div>
            </div>

            {/* Table Body */}
            {Object.keys(groupedMembers).length === 0 ? (
              <div className="px-6 py-12 text-center text-gray-500 border-b border-gray-200">
                <p className="text-sm">No members found</p>
                {searchQuery && (
                  <p className="text-sm mt-2">
                    Try adjusting your search or filter
                  </p>
                )}
              </div>
            ) : (
              Object.entries(groupedMembers).map(([status, members]) => (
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
                      {status} ({members.length})
                    </span>{" "}
                  </button>

                  {/* Member Rows */}
                  {expandedGroups.includes(status) &&
                    members.map((member, index) => (
                      <div
                        key={index}
                        className={`grid grid-cols-[2fr_2fr_1.5fr_1fr_1fr] gap-4 px-6 py-3 border-b border-gray-200 hover:bg-gray-50 transition-colors items-center ${index % 2 === 1 ? "bg-black/5" : ""
                          }`}
                      >
                        {/* Name Column - Aligned with group header text */}
                        <div className="flex items-center gap-2 pl-6">
                          <Image
                            src={member.avatar}
                            alt={member.name}
                            width={32}
                            height={32}
                            className="rounded-full"
                          />
                          <span className="text-sm text-gray-950">
                            {member.name}
                          </span>
                        </div>

                        {/* Email Column */}
                        <div className="text-sm text-gray-950">
                          {member.email}
                        </div>

                        {/* Role Column */}
                        <div className="text-sm text-gray-950">{member.role}</div>

                        {/* Joined Column */}
                        <div className="text-sm text-gray-950">
                          {member.joined}
                        </div>

                        {/* Last Seen Column */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {member.lastSeen === "Online" ? (
                              <>
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                <span className="text-sm text-green-600 font-medium">
                                  Online
                                </span>
                              </>
                            ) : (
                              <span className="text-sm text-gray-500">
                                Offline
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Add New Member Modal */}
      <AddNewMemberModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
};

export default MemberComponent;
