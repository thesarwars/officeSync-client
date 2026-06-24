"use client";

import React from "react";
import { Eye } from "lucide-react";
import { IoDownloadOutline } from "react-icons/io5";
import { ImSpinner2 } from "react-icons/im";
import { Invoice } from "./types";
import { formatCurrency, formatDate } from "./utils";
import StatusBadge from "./StatusBadge";

interface InvoiceTableProps {
  invoices: Invoice[];
  downloadingId: string | null;
  onView: (invoice: Invoice) => void;
  onDownload: (invoice: Invoice) => void;
}

const GRID = "grid grid-cols-[1.6fr_0.9fr_1fr_1fr_1fr_0.8fr] gap-4";

const InvoiceTable = ({
  invoices,
  downloadingId,
  onView,
  onDownload,
}: InvoiceTableProps) => {
  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[760px]">
        {/* Header */}
        <div
          className={`${GRID} h-12 px-4 border-b border-gray-200 items-center text-sm font-medium text-gray-950 bg-white sticky top-0 z-10`}
        >
          <span>Plan Name</span>
          <span>Amount</span>
          <span>Purchase Date</span>
          <span>End Date</span>
          <span>Status</span>
          <span className="text-right">Action</span>
        </div>

        {/* Body — fixed height, vertically scrollable */}
        <div className="h-90 overflow-y-auto">
          {invoices.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <p className="text-sm text-gray-500">No Results Found</p>
            </div>
          ) : (
            invoices.map((invoice) => {
            const isDownloading = downloadingId === invoice.id;
            return (
              <div
                key={invoice.id}
                className={`${GRID} min-h-[56px] px-4 py-3 border-b border-gray-100 items-center hover:bg-gray-50 transition-colors`}
              >
                <span className="text-sm text-gray-900 truncate" title={invoice.planName}>
                  {invoice.planName}
                </span>
                <span className="text-sm text-gray-600">
                  {formatCurrency(invoice.amount)}
                </span>
                <span className="text-sm text-gray-600">
                  {formatDate(invoice.purchaseDate)}
                </span>
                <span className="text-sm text-gray-600">
                  {formatDate(invoice.endDate)}
                </span>
                <span>
                  <StatusBadge status={invoice.status} />
                </span>
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => onDownload(invoice)}
                    disabled={isDownloading}
                    aria-label={`Download ${invoice.invoiceNo}`}
                    title="Download PDF"
                    className="p-1.5 rounded-md border border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isDownloading ? (
                      <ImSpinner2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <IoDownloadOutline className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onView(invoice)}
                    aria-label={`View ${invoice.invoiceNo}`}
                    title="View invoice"
                    className="p-1.5 rounded-md border border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default InvoiceTable;
