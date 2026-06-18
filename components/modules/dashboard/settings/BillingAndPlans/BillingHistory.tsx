"use client";

import React from "react";
import { Search, X } from "lucide-react";
import { IoDownloadOutline } from "react-icons/io5";
import { Invoice, InvoiceFilters } from "./types";
import InvoiceFilterDropdown from "./InvoiceFilterDropdown";
import InvoiceTable from "./InvoiceTable";

interface BillingHistoryProps {
  invoices: Invoice[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  filters: InvoiceFilters;
  onFiltersChange: (filters: InvoiceFilters) => void;
  onExport: () => void;
  downloadingId: string | null;
  onView: (invoice: Invoice) => void;
  onDownload: (invoice: Invoice) => void;
}

const BillingHistory = ({
  invoices,
  searchQuery,
  onSearchChange,
  filters,
  onFiltersChange,
  onExport,
  downloadingId,
  onView,
  onDownload,
}: BillingHistoryProps) => {
  return (
    <div className="flex flex-col gap-4">
      {/* Section header + toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <h2 className="text-[20px] font-medium text-gray-950">Billing History</h2>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {/* Search */}
          <div className="relative w-full sm:w-[260px] h-10">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search..."
              className="w-full h-full pl-10 pr-9 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <InvoiceFilterDropdown filters={filters} onChange={onFiltersChange} />

            <button
              type="button"
              onClick={onExport}
              className="h-10 px-3.5 py-2.5 bg-gray-100 border border-gray-200 rounded-lg text-gray-950 text-sm font-medium flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <IoDownloadOutline className="w-5 h-5" />
              <span>Export</span>
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="border border-gray-200 rounded-xl overflow-hidden">
        <InvoiceTable
          invoices={invoices}
          downloadingId={downloadingId}
          onView={onView}
          onDownload={onDownload}
        />
      </div>
    </div>
  );
};

export default BillingHistory;
