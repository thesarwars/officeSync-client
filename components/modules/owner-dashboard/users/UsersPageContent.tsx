"use client";

import React, { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { mockUsers } from "../data/mockUsers";
import { UserStatusFilter } from "../types";
import PreviewDataBadge from "../PreviewDataBadge";
import UsersTable from "./UsersTable";
import UserFilterDropdown, { UserFilters } from "./UserFilterDropdown";
import Pagination from "./Pagination";

const PAGE_SIZE = 8;
const VALID_STATUS: UserStatusFilter[] = ["all", "free", "paid"];

const UsersPageContent = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // The URL is the source of truth for the active filter so the sidebar
  // sub-items and the dropdown stay in sync.
  const statusParam = searchParams.get("status") as UserStatusFilter | null;
  const status: UserStatusFilter =
    statusParam && VALID_STATUS.includes(statusParam) ? statusParam : "all";
  const planId = searchParams.get("planId");
  const filters: UserFilters = { status, planId: planId || null };

  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  // Reset to the first page whenever the filter or search changes. This uses
  // the "adjust state during render" pattern instead of an effect.
  const filterKey = `${status}|${planId ?? ""}|${query}`;
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  const handleFilterChange = (next: UserFilters) => {
    const params = new URLSearchParams();
    if (next.planId) {
      params.set("planId", next.planId);
    } else if (next.status !== "all") {
      params.set("status", next.status);
    }
    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: false,
    });
  };

  const filtered = useMemo(() => {
    let result = mockUsers;

    if (planId) {
      result = result.filter((user) => user.planId === planId);
    } else if (status !== "all") {
      result = result.filter((user) => user.status === status);
    }

    const term = query.trim().toLowerCase();
    if (term) {
      result = result.filter(
        (user) =>
          user.name.toLowerCase().includes(term) ||
          user.email.toLowerCase().includes(term),
      );
    }
    return result;
  }, [status, planId, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(pageStart, pageStart + PAGE_SIZE);

  const rangeStart = filtered.length === 0 ? 0 : pageStart + 1;
  const rangeEnd = pageStart + pageItems.length;

  return (
    <div className="max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-semibold text-gray-900">Users</h1>
          <PreviewDataBadge />
        </div>
        <p className="mt-1 text-sm text-gray-500">
          All accounts across your workspaces.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border-b border-gray-100">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or email"
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
            />
          </div>
          <UserFilterDropdown filters={filters} onChange={handleFilterChange} />
        </div>

        {/* Table */}
        <UsersTable users={pageItems} />

        {/* Footer */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border-t border-gray-100">
          <p className="text-sm text-gray-500">
            Showing <span className="font-medium text-gray-700">{rangeStart}</span>
            –<span className="font-medium text-gray-700">{rangeEnd}</span> of{" "}
            <span className="font-medium text-gray-700">{filtered.length}</span>{" "}
            users
          </p>
          <Pagination
            page={safePage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      </div>
    </div>
  );
};

export default UsersPageContent;
