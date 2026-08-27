"use client";

import React, { useMemo, useState } from "react";
import { mkConfig, generateCsv, download } from "export-to-csv";
import { toast } from "sonner";
import type { BillingInvoice } from "@/lib/api/billingApi";
import {
  useCreatePortalSessionMutation,
  useGetInvoicesQuery,
  useGetPaymentMethodQuery,
} from "@/lib/api/billingApi";
import { useRole } from "@/hooks/useRole";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { InvoiceFilters } from "./types";
import { STATUS_CONFIG } from "./statusConfig";
import { formatBillingReason, formatDate, formatInvoiceAmount } from "./utils";
import BillingHeader from "./BillingHeader";
import BillingMethod from "./BillingMethod";
import BillingHistory from "./BillingHistory";

const DEFAULT_FILTERS: InvoiceFilters = { status: "all" };

const BillingAndPlans = () => {
  const { isOwner } = useRole();
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<InvoiceFilters>(DEFAULT_FILTERS);

  const { data: invoicesData, isLoading: invoicesLoading } = useGetInvoicesQuery();
  const invoices = useMemo(() => invoicesData ?? [], [invoicesData]);
  const { data: paymentMethodData, isLoading: paymentMethodLoading } = useGetPaymentMethodQuery();
  const [createPortalSession, { isLoading: isOpeningPortal }] = useCreatePortalSessionMutation();

  const filteredInvoices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return invoices.filter((invoice) => {
      const matchesSearch =
        !query ||
        formatBillingReason(invoice.billingReason).toLowerCase().includes(query) ||
        (invoice.planName?.toLowerCase().includes(query) ?? false) ||
        (invoice.invoiceNumber?.toLowerCase().includes(query) ?? false) ||
        invoice.id.toLowerCase().includes(query);
      const matchesStatus = filters.status === "all" || invoice.status === filters.status;
      return matchesSearch && matchesStatus;
    });
  }, [invoices, searchQuery, filters]);

  // The Stripe hosted invoice page is the "view"; the direct PDF link is the
  // "download". Either can fall back to the other when one isn't set yet
  // (e.g. a draft that hasn't been finalized).
  const handleViewInvoice = (invoice: BillingInvoice) => {
    const url = invoice.hostedInvoiceUrl || invoice.invoicePdfUrl;
    if (!url) {
      toast.error("This invoice isn't available yet.");
      return;
    }
    window.open(url, "_blank");
  };

  const handleDownloadInvoice = (invoice: BillingInvoice) => {
    const url = invoice.invoicePdfUrl || invoice.hostedInvoiceUrl;
    if (!url) {
      toast.error("This invoice isn't available yet.");
      return;
    }
    window.open(url, "_blank");
  };

  const handleManageBilling = async () => {
    if (!isOwner) {
      toast.info("Only the workspace owner can manage billing.");
      return;
    }
    try {
      const res = await createPortalSession().unwrap();
      window.location.href = res.url;
    } catch (error) {
      const message = (error as { data?: { message?: string } })?.data?.message;
      toast.error(message || "Failed to open the billing portal.");
    }
  };

  const handleExport = () => {
    if (filteredInvoices.length === 0) {
      toast.error("No invoices to export.");
      return;
    }

    const csvConfig = mkConfig({
      useKeysAsHeaders: true,
      filename: `billing-history-${formatDate(new Date().toISOString()).replace(/\s/g, "-")}`,
    });

    const rows = filteredInvoices.map((invoice) => ({
      Invoice: invoice.invoiceNumber ?? invoice.id,
      Plan: invoice.planName ?? "-",
      Description: formatBillingReason(invoice.billingReason),
      Amount: formatInvoiceAmount(invoice.amountDue, invoice.currency),
      Date: formatDate(invoice.createdAt),
      "Paid At": invoice.paidAt ? formatDate(invoice.paidAt) : "-",
      Status: STATUS_CONFIG[invoice.status].label,
    }));

    const csv = generateCsv(csvConfig)(rows);
    download(csvConfig)(csv);
    toast.success("Billing history exported.");
  };

  return (
    <div className="flex flex-col p-4 lg:p-6 gap-6 lg:pt-11">
      <BillingHeader />

      {/* Plan, usage, and the change/cancel/resume controls all live in the real
          UsageSection (EPIC-03/04/07), rendered on the page above this block.
          This component owns the card on file and the invoice history only. */}

      <BillingMethod
        method={paymentMethodData?.paymentMethod ?? null}
        isLoading={paymentMethodLoading}
        onManage={handleManageBilling}
        disabled={!isOwner || isOpeningPortal}
      />

      {invoicesLoading ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 flex items-center justify-center h-40">
          <LoadingSpinner />
        </div>
      ) : (
        <BillingHistory
          invoices={filteredInvoices}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          filters={filters}
          onFiltersChange={setFilters}
          onExport={handleExport}
          onView={handleViewInvoice}
          onDownload={handleDownloadInvoice}
        />
      )}
    </div>
  );
};

export default BillingAndPlans;
