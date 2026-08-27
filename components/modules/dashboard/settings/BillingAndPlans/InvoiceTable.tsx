"use client";

import React from "react";
import { Eye } from "lucide-react";
import { IoDownloadOutline } from "react-icons/io5";
import type { BillingInvoice } from "@/lib/api/billingApi";
import { formatBillingReason, formatDate, formatInvoiceAmount } from "./utils";
import StatusBadge from "./StatusBadge";

interface InvoiceTableProps {
  invoices: BillingInvoice[];
  onView: (invoice: BillingInvoice) => void;
  onDownload: (invoice: BillingInvoice) => void;
}

const GRID = "grid grid-cols-[1.6fr_1fr_1fr_1fr_0.8fr] gap-4";

const InvoiceTable = ({ invoices, onView, onDownload }: InvoiceTableProps) => {
  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[700px]">
        {/* Header */}
        <div
          className={`${GRID} h-12 px-4 border-b border-gray-200 items-center text-sm font-medium text-gray-950 bg-white sticky top-0 z-10`}
        >
          <span>Invoice</span>
          <span>Amount</span>
          <span>Date</span>
          <span>Status</span>
          <span className="text-right">Action</span>
        </div>

        {/* Body — fixed height, vertically scrollable */}
        <div className="h-90 overflow-y-auto">
          {invoices.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <p className="text-sm text-gray-500">No invoices yet</p>
            </div>
          ) : (
            invoices.map((invoice) => {
              const canOpen = Boolean(invoice.hostedInvoiceUrl || invoice.invoicePdfUrl);
              return (
                <div
                  key={invoice.id}
                  className={`${GRID} min-h-[56px] px-4 py-3 border-b border-gray-100 items-center hover:bg-gray-50 transition-colors`}
                >
                  <div className="min-w-0">
                    <p className="text-sm text-gray-900 truncate">
                      {formatBillingReason(invoice.billingReason)}
                    </p>
                    {/* The plan it was for, else Stripe's invoice number — the one a
                        customer would quote to support. Our internal UUID stays as the
                        hover title and never as the visible line: it means nothing to
                        the person reading their own billing history. */}
                    {(invoice.planName || invoice.invoiceNumber) && (
                      <p className="text-xs text-gray-400 truncate" title={invoice.id}>
                        {invoice.planName ?? invoice.invoiceNumber}
                      </p>
                    )}
                  </div>
                  <span className="text-sm text-gray-600">
                    {formatInvoiceAmount(invoice.amountDue, invoice.currency)}
                  </span>
                  <span className="text-sm text-gray-600">
                    {formatDate(invoice.createdAt)}
                  </span>
                  <span>
                    <StatusBadge status={invoice.status} />
                  </span>
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onDownload(invoice)}
                      disabled={!canOpen}
                      aria-label={`Download invoice ${invoice.id}`}
                      title="Download PDF"
                      className="p-1.5 rounded-md border border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <IoDownloadOutline className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onView(invoice)}
                      disabled={!canOpen}
                      aria-label={`View invoice ${invoice.id}`}
                      title="View invoice"
                      className="p-1.5 rounded-md border border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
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
