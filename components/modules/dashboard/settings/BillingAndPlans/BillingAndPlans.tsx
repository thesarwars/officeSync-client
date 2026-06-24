"use client";

import React, { useMemo, useState } from "react";
import { mkConfig, generateCsv, download } from "export-to-csv";
import { toast } from "sonner";
import {
  BillingCycle,
  Invoice,
  InvoiceFilters,
  Plan,
} from "./types";
import {
  invoices as allInvoices,
  plans,
  currentSubscription,
  paymentMethod,
} from "./mockData";
import { STATUS_CONFIG } from "./statusConfig";
import { formatCurrency, formatDate } from "./utils";
import { downloadInvoicePdf } from "./downloadInvoicePdf";
import BillingHeader from "./BillingHeader";
import PlanSummary from "./PlanSummary";
import BillingMethod from "./BillingMethod";
import BillingHistory from "./BillingHistory";
import InvoiceModal from "./InvoiceModal";
import UpgradePlanModal from "./UpgradePlanModal";
import DeleteConfirmationModal from "@/components/shared/DeleteConfirmationModal";

const DEFAULT_FILTERS: InvoiceFilters = { status: "all", planId: "all" };

const BillingAndPlans = () => {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(
    currentSubscription.cycle,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<InvoiceFilters>(DEFAULT_FILTERS);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);

  const filteredInvoices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return allInvoices.filter((invoice) => {
      const matchesSearch =
        !query ||
        invoice.planName.toLowerCase().includes(query) ||
        invoice.invoiceNo.toLowerCase().includes(query);
      const matchesStatus =
        filters.status === "all" || invoice.status === filters.status;
      const matchesPlan =
        filters.planId === "all" || invoice.planId === filters.planId;
      return matchesSearch && matchesStatus && matchesPlan;
    });
  }, [searchQuery, filters]);

  const handleSelectPlan = (plan: Plan) => {
    setIsUpgradeOpen(false);
    if (plan.id === "enterprise") {
      toast.info("Our sales team will reach out about the Enterprise plan.");
      return;
    }
    toast.info(`Switching to the ${plan.name} is coming soon.`);
  };

  const handleDownload = async (invoice: Invoice) => {
    try {
      setDownloadingId(invoice.id);
      await downloadInvoicePdf(invoice);
      toast.success(`Downloaded ${invoice.invoiceNo}.pdf`);
    } catch {
      toast.error("Failed to generate the invoice PDF");
    } finally {
      setDownloadingId(null);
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
      Invoice: invoice.invoiceNo,
      Plan: invoice.planName,
      Amount: formatCurrency(invoice.amount),
      "Purchase Date": formatDate(invoice.purchaseDate),
      "End Date": formatDate(invoice.endDate),
      Cycle: invoice.cycle,
      Status: STATUS_CONFIG[invoice.status].label,
    }));

    const csv = generateCsv(csvConfig)(rows);
    download(csvConfig)(csv);
    toast.success("Billing history exported.");
  };

  return (
    <div className="flex flex-col p-4 lg:p-6 gap-6 lg:pt-11">
      <BillingHeader />

      <PlanSummary
        subscription={currentSubscription}
        billingCycle={billingCycle}
        onToggleCycle={() =>
          setBillingCycle((cycle) =>
            cycle === "monthly" ? "yearly" : "monthly",
          )
        }
        onUpgrade={() => setIsUpgradeOpen(true)}
        onCancel={() => setIsCancelOpen(true)}
      />

      <BillingMethod
        paymentMethod={paymentMethod}
        onUpdate={() => toast.info("Updating payment method is coming soon.")}
      />

      <BillingHistory
        invoices={filteredInvoices}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        filters={filters}
        onFiltersChange={setFilters}
        onExport={handleExport}
        downloadingId={downloadingId}
        onView={setSelectedInvoice}
        onDownload={handleDownload}
      />

      <UpgradePlanModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        plans={plans}
        billingCycle={billingCycle}
        onCycleChange={setBillingCycle}
        currentPlanId={currentSubscription.planId}
        onSelectPlan={handleSelectPlan}
      />

      <InvoiceModal
        invoice={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
      />

      <DeleteConfirmationModal
        isOpen={isCancelOpen}
        onClose={() => setIsCancelOpen(false)}
        onConfirm={() => {
          setIsCancelOpen(false);
          toast.success(
            `Your ${currentSubscription.planName} has been cancelled.`,
          );
        }}
        title="Cancel Subscription"
        message={`Are you sure you want to cancel your ${currentSubscription.planName}? You'll keep access until ${formatDate(currentSubscription.nextBilling)}, after which the plan will not renew.`}
        confirmButtonName="Cancel Plan"
      />
    </div>
  );
};

export default BillingAndPlans;
