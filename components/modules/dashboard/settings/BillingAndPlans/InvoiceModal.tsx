"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { IoClose, IoDownloadOutline } from "react-icons/io5";
import { ImSpinner2 } from "react-icons/im";
import { toast } from "sonner";
import logo from "@/public/assets/auth/brandLogo.png";
import { Invoice } from "./types";
import { billingCompany, billingProfile } from "./mockData";
import { formatCurrency, formatDate } from "./utils";
import { downloadInvoicePdf } from "./downloadInvoicePdf";
import StatusBadge from "./StatusBadge";

interface InvoiceModalProps {
  invoice: Invoice | null;
  onClose: () => void;
}

const InvoiceModal = ({ invoice, onClose }: InvoiceModalProps) => {
  const [isDownloading, setIsDownloading] = useState(false);

  if (!invoice || typeof document === "undefined") return null;

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      await downloadInvoicePdf(invoice);
      toast.success(`Downloaded ${invoice.invoiceNo}.pdf`);
    } catch {
      toast.error("Failed to generate the invoice PDF");
    } finally {
      setIsDownloading(false);
    }
  };

  return createPortal(
    <div
      data-portal="true"
      className="fixed inset-0 z-100 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-gray-100 shrink-0">
          <div>
            <h2 className="text-lg font-medium text-gray-900">Invoice</h2>
            <p className="text-sm text-gray-500">{invoice.invoiceNo}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
            aria-label="Close"
          >
            <IoClose className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Brand + status */}
          <div className="flex items-start justify-between gap-4">
            <Image
              src={logo}
              alt="OfficeSync"
              className="h-7 w-auto object-contain"
              priority
            />
            <StatusBadge status={invoice.status} />
          </div>

          {/* From / Billed to */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-1.5">
                From
              </p>
              <p className="text-sm font-medium text-gray-900">
                {billingCompany.name}
              </p>
              {billingCompany.addressLines.map((line) => (
                <p key={line} className="text-sm text-gray-500 leading-relaxed">
                  {line}
                </p>
              ))}
              <p className="text-sm text-gray-500">{billingCompany.email}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-1.5">
                Billed To
              </p>
              <p className="text-sm font-medium text-gray-900">
                {billingProfile.name}
              </p>
              {billingProfile.addressLines.map((line) => (
                <p key={line} className="text-sm text-gray-500 leading-relaxed">
                  {line}
                </p>
              ))}
              <p className="text-sm text-gray-500">{billingProfile.email}</p>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-400 mb-1">Issue date</p>
              <p className="text-sm font-medium text-gray-900">
                {formatDate(invoice.purchaseDate)}
              </p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-400 mb-1">Period end</p>
              <p className="text-sm font-medium text-gray-900">
                {formatDate(invoice.endDate)}
              </p>
            </div>
          </div>

          {/* Line items */}
          <div className="border border-gray-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <div className="min-w-[480px]">
                <div className="grid grid-cols-[3fr_1.4fr_1.2fr] bg-gray-50 px-4 py-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Description
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Cycle
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wide text-gray-400 text-right">
                    Amount
                  </span>
                </div>
                <div className="grid grid-cols-[3fr_1.4fr_1.2fr] px-4 py-3 border-t border-gray-100">
                  <span className="text-sm text-gray-900">{invoice.planName}</span>
                  <span className="text-sm text-gray-600 capitalize">
                    {invoice.cycle}
                  </span>
                  <span className="text-sm text-gray-900 text-right">
                    {formatCurrency(invoice.amount)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-full sm:w-64 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span className="text-gray-900">{formatCurrency(invoice.amount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Tax</span>
                <span className="text-gray-900">{formatCurrency(0)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gray-200">
                <span className="text-base font-semibold text-gray-900">Total</span>
                <span className="text-base font-semibold text-blue-600">
                  {formatCurrency(invoice.amount)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-5 sm:px-6 py-4 bg-gray-50 border-t border-gray-100 shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Close
          </button>
          <button
            onClick={handleDownload}
            disabled={isDownloading}
            className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed min-w-[150px] cursor-pointer"
          >
            {isDownloading ? (
              <>
                <ImSpinner2 className="w-4 h-4 animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <IoDownloadOutline className="w-5 h-5" />
                <span>Download PDF</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default InvoiceModal;
