"use client";

import React, { useMemo, useState } from "react";
import { LuPlus } from "react-icons/lu";
import { toast } from "sonner";
import useDebounce from "@/hooks/useDebounce";
import { useRole } from "@/hooks/useRole";
import MobileBackButton from "../../MobileBackButton";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";
import GuestsToolbar from "./GuestsToolbar";
import GuestsTable from "./GuestsTable";
import InviteGuestModal from "./InviteGuestModal";
import { useListGuestsQuery, useRevokeGuestMutation } from "@/lib/api/guestsApi";
import { Guest, GuestFilter } from "./types";

const ITEMS_PER_PAGE = 8;

const GuestComponent = () => {
  const { isAdminOrOwner } = useRole();

  const { data: guests = [], isLoading, isError, error } = useListGuestsQuery();
  const errorStatus = (error as { status?: number } | undefined)?.status;
  const [revokeGuest] = useRevokeGuestMutation();

  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 300);
  const [filter, setFilter] = useState<GuestFilter>({ type: "all" });
  const [currentPage, setCurrentPage] = useState(1);

  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [cancelGuest, setCancelGuest] = useState<Guest | null>(null);
  const [resendingId, setResendingId] = useState<string | null>(null);

  const filteredGuests = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase();
    return guests.filter((guest) => {
      // Search by name or email.
      if (
        term &&
        !guest.name.toLowerCase().includes(term) &&
        !guest.email.toLowerCase().includes(term)
      ) {
        return false;
      }

      // Filter by status / project.
      if (filter.type === "status" && guest.status !== filter.status) {
        return false;
      }
      if (filter.type === "project") {
        const projectName = filter.projectName.toLowerCase();
        const matchesProject = guest.projects.some(
          (p) =>
            p.id === filter.projectId || p.name.toLowerCase() === projectName,
        );
        if (!matchesProject) return false;
      }

      return true;
    });
  }, [guests, debouncedSearch, filter]);

  const totalPages = Math.max(1, Math.ceil(filteredGuests.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const pageStart = (safePage - 1) * ITEMS_PER_PAGE;
  const pageItems = filteredGuests.slice(pageStart, pageStart + ITEMS_PER_PAGE);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handleFilterChange = (next: GuestFilter) => {
    setFilter(next);
    setCurrentPage(1);
  };

  const handleResend = (guest: Guest) => {
    // Guests sign in passwordlessly via the self-serve page; there is no resend.
    setResendingId(guest.id);
    toast.message("Guests sign in from the guest sign-in page — no resend needed.");
    setResendingId(null);
  };

  const handleConfirmCancel = async () => {
    if (!cancelGuest) return;
    try {
      await revokeGuest({ userId: cancelGuest.id }).unwrap();
      toast.success("Guest removed");
    } catch {
      toast.error("Could not remove guest. Please try again.");
    } finally {
      setCancelGuest(null);
    }
  };

  return (
    <>
      <MobileBackButton
        title="Guests"
        actionButton={
          <button
            onClick={() => isAdminOrOwner && setIsInviteOpen(true)}
            disabled={!isAdminOrOwner}
            className={`h-10 px-3 rounded-lg text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
              isAdminOrOwner
                ? "bg-blue-600 hover:bg-blue-700"
                : "bg-blue-400 cursor-not-allowed opacity-70"
            }`}
            aria-label="Invite Guest"
          >
            <LuPlus className="w-5 h-5" />
            <span>Invite</span>
          </button>
        }
      />

      <div className="flex flex-col">
        <h1 className="hidden lg:block text-[20px] font-medium text-gray-950 mb-6 pt-6 px-4 lg:px-6">
          Guests
        </h1>

        <GuestsToolbar
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          filter={filter}
          onFilterChange={handleFilterChange}
          onInvite={() => setIsInviteOpen(true)}
        />

        <GuestsTable
          guests={pageItems}
          isLoading={isLoading}
          isError={isError}
          errorStatus={errorStatus}
          searchQuery={searchQuery}
          hasActiveFilter={filter.type !== "all"}
          onResend={handleResend}
          onCancel={setCancelGuest}
          resendingId={resendingId}
        />

        {/* Pagination */}
        {!isLoading && !isError && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50/50">
            <div className="text-sm text-gray-500">
              Showing{" "}
              <span className="font-medium text-gray-900">
                {filteredGuests.length > 0 ? pageStart + 1 : 0}
              </span>{" "}
              to{" "}
              <span className="font-medium text-gray-900">
                {pageStart + pageItems.length}
              </span>{" "}
              of{" "}
              <span className="font-medium text-gray-900">
                {filteredGuests.length}
              </span>{" "}
              guests
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                Previous
              </button>

              <div className="flex items-center gap-1 mx-1">
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-all ${
                      safePage === i + 1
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
                disabled={safePage === totalPages}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Invite Guest modal — keyed so it resets on each open */}
      <InviteGuestModal
        key={isInviteOpen ? "invite-open" : "invite-closed"}
        isOpen={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
      />

      {/* Cancel invitation confirmation */}
      <DeleteConfirmationModal
        isOpen={!!cancelGuest}
        onClose={() => setCancelGuest(null)}
        onConfirm={handleConfirmCancel}
        title="Cancel Invitation"
        message={`Are you sure you want to cancel the invitation for "${cancelGuest?.email}"? They will no longer be able to join using this link.`}
        confirmButtonName="Cancel"
      />
    </>
  );
};

export default GuestComponent;
