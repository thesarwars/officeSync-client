/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState,  useMemo, useCallback } from "react";
import { LuPlus } from "react-icons/lu";
import { mkConfig, generateCsv, download } from "export-to-csv";

import MemberModal from "@/components/modules/dashboard/settings/Members/MemberModal";
import MobileBackButton from "../MobileBackButton";
import {  useGetMembersQuery, 
  useRestoreMemberMutation 
} from "@/lib/api/membersApi";
import MembersToolbar from "./MembersToolbar";
import MembersList from "./MembersList";
import { FilterStatus, UnifiedMember, Member, Invite } from "./types";
import useDebounce from "@/hooks/useDebounce";
import { useRole } from "@/hooks/useRole";
import { useGetPendingInvitesQuery } from "@/lib/api/invitesApi";
import { usePresence } from "@/hooks/usePresence";
import { toast } from "sonner";

// Define API response types to avoid 'any'
interface ApiMember {
  id: string;
  displayName: string;
  email: string;
  role: string;
  createdAt: string;
  avatarUrl: string | null;
  isDeleted: boolean;
  team?: {
    teamId: string;
    teamName: string;
  };
}

interface ApiInvite {
  id: string;
  email: string;
  tenantRole: string;
  createdAt: string;
}

const MemberComponent = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("All");
  const [expandedGroups, setExpandedGroups] = useState<string[]>(["Active", "Invited", "Archive"]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<UnifiedMember | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [restoringMemberId, setRestoringMemberId] = useState<string | null>(null);
  const itemsPerPage = 10;

  const { isUserOnline } = usePresence();
  const { isAdminOrOwner } = useRole();

  // Fetch data
  const { 
    data: membersData, 
    isLoading: isMembersLoading, 
    isFetching: isMembersFetching,
    isError: isMembersError,
    error: membersError
  } = useGetMembersQuery({
    deletedOnly: filterStatus === "Archive"
  });
  
  // `GET /invites/pending` is `@Roles('admin','owner')`, so it 403s for a member — while
  // `GET /members` has no role guard and succeeds for them. Skipped rather than requested and
  // ignored: pending invites are administrative information a member has no business seeing,
  // and firing a request that is guaranteed to 403 also writes a needless denial into the
  // logs on every page load.
  const {
    data: invitesData,
    isLoading: isInvitesLoading,
  } = useGetPendingInvitesQuery({}, { skip: !isAdminOrOwner });

  const [restoreMember] = useRestoreMemberMutation();

  // Combine and format data
  const unifiedData: UnifiedMember[] = useMemo(() => {
    const activeMembers: Member[] = (membersData?.data || []).map((m: ApiMember) => ({
      id: m?.id,
      name: m?.displayName || (m as any)?.name || "Unknown",
      email: m?.email,
      role: m?.role || "Member",
      joined: m?.createdAt && !isNaN(new Date(m.createdAt).getTime())
        ? new Date(m.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
        : (m as any)?.joined || "Unknown",
      lastSeen: "", // Handled real-time in MembersList
      status: m?.isDeleted || (m as any)?.status === "Archive" ? "Archive" : "Active",
      avatarUrl: m?.avatarUrl || (m as any)?.avatarUrl,
      teamId: m?.team?.teamId,
      teamName: m?.team?.teamName,
    }));

    // Only include invites if not in Archive view
    const invitedMembers: Invite[] = filterStatus === "Archive" ? [] : (invitesData?.data || []).map((i: ApiInvite) => ({
      id: i?.id,
      name: i?.email.split("@")[0], // Fallback name from email
      email: i?.email,
      role: `${i?.tenantRole} (Invited)`,
      joined: new Date(i?.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      lastSeen: "", // Handled real-time in MembersList
      status: "Invited",
      avatarUrl: null,
    }));

    return [...activeMembers, ...invitedMembers];
  }, [membersData, invitesData, filterStatus]);

  // Filtering and Searching
  const filteredData = useMemo(() => {
    let data = unifiedData;

    // Filter by Status
    if (filterStatus === "Active") {
      data = data?.filter((item) => item?.status === "Active" && isUserOnline(item?.id));
    } else if (filterStatus === "Invited") {
      data = data?.filter((item) => item?.status === "Invited");
    } else if (filterStatus === "Archive") {
      data = data?.filter((item) => item?.status === "Archive");
    }

    // Search
    if (debouncedSearchQuery.trim()) {
      const query = debouncedSearchQuery.toLowerCase();
      data = data?.filter(
        (item) =>
          item?.name?.toLowerCase()?.includes(query) ||
          item?.email?.toLowerCase()?.includes(query)
      );
    }

    return data;
  }, [unifiedData, filterStatus, debouncedSearchQuery, isUserOnline]);

  // Pagination Logic
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredData, currentPage]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  // Grouping for Display
  const groupedMembers = useMemo(() => {
    return paginatedData.reduce((acc, member) => {
      if (!acc[member?.status]) acc[member?.status] = [];
      acc[member?.status].push(member);
      return acc;
    }, {} as Record<string, UnifiedMember[]>);
  }, [paginatedData]);

  // Handlers
  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1); 
  }, []);

  const handleFilterChange = useCallback((status: FilterStatus) => {
    setFilterStatus(status);
    setCurrentPage(1);
  }, []);

  const handleRestore = useCallback(async (member: UnifiedMember) => {
    try {
      setRestoringMemberId(member.id);
      await restoreMember(member.id).unwrap();
      toast.success("Member restored successfully");
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to restore member");
    } finally {
      setRestoringMemberId(null);
    }
  }, [restoreMember]);

  const toggleGroup = useCallback((status: string) => {
    setExpandedGroups((prev) =>
      prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]
    );
  }, []);

  const handleEdit = useCallback((member: UnifiedMember) => {
    setSelectedMember(member);
    setIsModalOpen(true);
  }, []);

  const handleExportCSV = () => {
    const csvConfig = mkConfig({
      useKeysAsHeaders: true,
      filename: `members-${new Date().toISOString().split("T")[0]}`,
    });

    const exportData = filteredData.map((member) => ({
      Name: member?.name,
      Email: member?.email,
      Role: member?.role,
      Joined: member?.joined,
      "Last Seen": member?.lastSeen,
      Status: member?.status,
    }));

    const csv = generateCsv(csvConfig)(exportData);
    download(csvConfig)(csv);
  };

  const isLoading = isMembersLoading || isInvitesLoading;
  // Only the members read decides whether this page failed. Folding the invites error in here
  // meant one admin-only 403 replaced a member list the user was fully entitled to see with
  // "Failed to load members."
  const isError = isMembersError;
  const membersErrorStatus = (membersError as { status?: number } | undefined)?.status;

  return (
    <>
      <MobileBackButton
        title="Members"
        actionButton={
          <button
            onClick={() => isAdminOrOwner && setIsModalOpen(true)}
            disabled={!isAdminOrOwner}
            className={`w-[100px] h-10 px-2 py-3.5 rounded-lg text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
              isAdminOrOwner 
                ? "bg-blue-600 hover:bg-blue-700" 
                : "bg-blue-400 cursor-not-allowed opacity-70"
            }`}
            aria-label="Invite Member"
          >
            <LuPlus className="w-5 h-5 text-white" />
            <span>Invite</span>
          </button>
        }
      />
      <div className="flex flex-col ">
        <h1 className="hidden lg:block text-[20px] font-medium text-gray-950 mb-6 pt-6 px-4 lg:px-6">
          Members
        </h1>

        <MembersToolbar
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          filterStatus={filterStatus}
          onFilterChange={handleFilterChange}
          onExport={handleExportCSV}
          onInvite={() => {
            setSelectedMember(null);
            setIsModalOpen(true);
          }}
        />

        <MembersList
          isLoading={isLoading}
          isFetchingData={isMembersFetching}
          isError={isError}
          errorStatus={membersErrorStatus}
          groupedMembers={groupedMembers}
          expandedGroups={expandedGroups}
          toggleGroup={toggleGroup}
          searchQuery={searchQuery}
          onEdit={handleEdit}
          isArchiveView={filterStatus === "Archive"}
          onRestore={handleRestore}
          restoringMemberId={restoringMemberId}
        />

        {/* Pagination Controls */}
        {!isLoading && !isError && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/50">
            <div className="text-sm text-gray-500">
              Showing <span className="font-medium text-gray-900">{filteredData.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</span> to <span className="font-medium text-gray-900">{Math.min(currentPage * itemsPerPage, filteredData.length)}</span> of <span className="font-medium text-gray-900">{filteredData.length}</span> members
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex items-center gap-2"
              >
                Previous
              </button>
              
              <div className="flex items-center gap-1 mx-2">
                {[...Array(totalPages || 1)].map((_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-all duration-200 ${
                      currentPage === i + 1
                        ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                        : "text-gray-600 hover:bg-white hover:border-gray-300 border border-transparent"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages || totalPages === 0}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex items-center gap-2"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      <MemberModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        memberToEdit={selectedMember}
      />
    </>
  );
};

export default MemberComponent;
