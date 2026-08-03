"use client";

import React from "react";
import { Download, FileText } from "lucide-react";
import type { BackOfficePaginationMeta } from "@/lib/api/backofficeApi";
import type { BillingInvoice, BillingInvoiceStatus } from "@/lib/api/billingApi";
import {
  formatBillingReason,
  formatDate,
  formatInvoiceAmount,
} from "@/components/modules/dashboard/settings/BillingAndPlans/utils";
import FilterDropdown, {
  type FilterOption,
  type FilterSelection,
} from "../shared/FilterDropdown";
import QueryErrorState from "../shared/QueryErrorState";
import Pagination from "../users/Pagination";

interface InvoiceStatusPresentation {
  label: string;
  /** Chip background + text colour. */
  chip: string;
  /** Leading dot colour. */
  dot: string;
}

/**
 * Keyed by the whole `BillingInvoiceStatus` union so a status added to it in `billingApi.ts`
 * stops this file compiling until it has been given a presentation — the same contract
 * `SubscriptionStatusPill` holds for subscription statuses, and for the same reason: the
 * compile-time totality catches a change we make, `presentationFor` below catches the one
 * Stripe/the backend makes without us.
 *
 * The customer app's `StatusBadge` was deliberately not reused. Its `STATUS_CONFIG` is indexed
 * directly with no fallback, so a status outside the union hands `undefined` to
 * `config.text` and throws — taking down the whole table over one unrecognised cell. It also
 * uses a bare dot-and-text treatment, while every back-office pill (`SubscriptionStatusPill`,
 * `UsersTable`, `RecentTransactions`) is a rounded chip; mixing the two would make the same
 * record read differently on two operator screens.
 */
const INVOICE_STATUS_PRESENTATION: Record<
  BillingInvoiceStatus,
  InvoiceStatusPresentation
> = {
  paid: { label: "Paid", chip: "bg-green-50 text-green-600", dot: "bg-green-500" },
  open: { label: "Open", chip: "bg-amber-50 text-amber-600", dot: "bg-amber-500" },
  draft: { label: "Draft", chip: "bg-gray-100 text-gray-600", dot: "bg-gray-400" },
  void: { label: "Void", chip: "bg-gray-100 text-gray-500", dot: "bg-gray-300" },
  uncollectible: {
    label: "Uncollectible",
    chip: "bg-red-50 text-red-600",
    dot: "bg-red-500",
  },
};

/**
 * Every status the union carries, in the order a filter menu should list them. Derived from
 * the presentation map rather than hand-listed, so a new status reaches the filter control
 * instead of becoming a value the table can render but no operator can narrow by.
 * `Object.keys` is the one unavoidable widening assertion; it is sound because the object
 * above is typed as a total `Record`.
 */
export const INVOICE_STATUS_VALUES = Object.keys(
  INVOICE_STATUS_PRESENTATION,
) as BillingInvoiceStatus[];

const presentationFor = (status: string): InvoiceStatusPresentation =>
  INVOICE_STATUS_PRESENTATION[status as BillingInvoiceStatus] ?? {
    label: status,
    chip: "bg-gray-100 text-gray-600",
    dot: "bg-gray-400",
  };

/** The pill's own label, so the filter menu and the payment tiles cannot disagree on wording. */
export const invoiceStatusLabel = (status: string): string =>
  presentationFor(status).label;

const InvoiceStatusPill = ({ status }: { status: BillingInvoiceStatus }) => {
  const presentation = presentationFor(status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${presentation.chip}`}
    >
      <span
        aria-hidden="true"
        className={`w-1.5 h-1.5 rounded-full shrink-0 ${presentation.dot}`}
      />
      {presentation.label}
    </span>
  );
};

/** "all" is this screen's own value for "do not narrow"; it is never sent to the API. */
export type InvoiceStatusFilter = "all" | BillingInvoiceStatus;

const STATUS_OPTIONS: readonly FilterOption<InvoiceStatusFilter>[] = [
  { value: "all", label: "All statuses" },
  ...INVOICE_STATUS_VALUES.map((status) => ({
    value: status,
    label: invoiceStatusLabel(status),
  })),
];

interface OrgInvoicesTableProps {
  rows: BillingInvoice[];
  /**
   * The meta that arrived with `rows`, or `undefined` before any payload has landed. Every
   * displayed count is derived from this object rather than from the local `page`, so the
   * footer sentence always describes the rows actually on screen.
   */
  meta: BackOfficePaginationMeta | undefined;
  /** The page the operator asked for — not `meta.page`, which lags a request behind. */
  page: number;
  onPageChange: (page: number) => void;
  status: InvoiceStatusFilter;
  onStatusChange: (status: InvoiceStatusFilter) => void;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  onRetry: () => void;
}

const GRID = "grid grid-cols-[1.7fr_1fr_1fr_0.6fr_1.1fr_1fr_0.9fr] gap-4";

const ROW_CHROME =
  "min-h-[60px] px-4 py-3 border-b border-gray-100 items-center";

const SkeletonRows = () => (
  <div>
    {Array.from({ length: 5 }, (_, index) => (
      <div key={index} className={`${GRID} ${ROW_CHROME}`}>
        <div className="flex flex-col gap-1.5">
          <span className="h-4 w-32 rounded bg-gray-100 animate-pulse" />
          <span className="h-3 w-24 rounded bg-gray-50 animate-pulse" />
        </div>
        <span className="h-4 w-16 rounded bg-gray-100 animate-pulse" />
        <span className="h-4 w-16 rounded bg-gray-100 animate-pulse" />
        <span className="h-4 w-10 rounded bg-gray-100 animate-pulse" />
        <span className="h-6 w-20 rounded-full bg-gray-100 animate-pulse" />
        <span className="h-4 w-20 rounded bg-gray-100 animate-pulse" />
        <span className="h-4 w-14 rounded bg-gray-100 animate-pulse" />
      </div>
    ))}
  </div>
);

/**
 * One invoice's document link. Stripe hands us two URLs and either can be missing: the PDF is
 * preferred because it is what a finance question usually needs, and the hosted page is the
 * fallback. When neither is present the cell says so rather than rendering a dead control.
 */
const DocumentCell = ({ invoice }: { invoice: BillingInvoice }) => {
  const pdfUrl = invoice.invoicePdfUrl || null;
  const hostedUrl = invoice.hostedInvoiceUrl || null;
  const href = pdfUrl ?? hostedUrl;

  if (!href) {
    return (
      <span
        className="text-sm text-gray-400"
        title="Stripe returned neither a PDF nor a hosted invoice URL for this invoice."
      >
        Unavailable
      </span>
    );
  }

  const isPdf = pdfUrl !== null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      // The visible text is only "PDF"/"Invoice", which repeats down the column and tells a
      // screen-reader user nothing about which invoice they are on.
      aria-label={`Open ${isPdf ? "the PDF" : "the hosted invoice page"} for invoice ${invoice.id} (opens in a new tab)`}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
    >
      {isPdf ? (
        <Download aria-hidden="true" className="w-4 h-4" />
      ) : (
        <FileText aria-hidden="true" className="w-4 h-4" />
      )}
      {isPdf ? "PDF" : "Invoice"}
    </a>
  );
};

/**
 * The organization's invoice history, paged and filtered server-side.
 *
 * Read-only by construction: the only control on a row is an outbound link to a document
 * Stripe already generated. There is no retry-payment, refund or void affordance here, and
 * there must not be one — this screen answers billing questions, it does not act on them.
 */
const OrgInvoicesTable = ({
  rows,
  meta,
  page,
  onPageChange,
  status,
  onStatusChange,
  isLoading,
  isFetching,
  isError,
  onRetry,
}: OrgInvoicesTableProps) => {
  // `meta` and `rows` always come out of the same payload, so this range can never describe a
  // page other than the one on screen. Deriving `rangeStart` from the local `page` instead
  // would print "Showing 21–30 of 24" for as long as a page request was in flight, over the
  // previous page's rows — RTK Query keeps serving the old `data` until the new one lands.
  const total = meta?.total ?? 0;
  const rangeStart =
    meta && rows.length > 0 ? (meta.page - 1) * meta.limit + 1 : 0;
  const rangeEnd = rangeStart === 0 ? 0 : rangeStart + rows.length - 1;

  const isRefreshing = isFetching && !isLoading;

  /**
   * Show skeletons rather than any sentence composed from the current filter, because during
   * a filter change `rows`/`meta` are still the PREVIOUS filter's payload (RTK Query retains
   * `data` across an arg change; only `currentData` goes undefined). An empty retained
   * payload plus the newly-selected filter would otherwise render "No invoices for this
   * organization yet" and "Showing 0–0 of 0 invoices" about an organization with a full
   * invoice history, for the whole round trip.
   */
  const showSkeleton = isLoading || (isFetching && rows.length === 0);

  return (
    <section className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border-b border-gray-100">
        <div>
          <h2 className="text-base font-semibold text-gray-950">Invoices</h2>
          <p className="mt-0.5 text-sm text-gray-500">
            Every invoice Stripe has issued for this organization, newest first.
          </p>
        </div>
        <FilterDropdown
          allValue="all"
          statusOptions={STATUS_OPTIONS}
          // No plan submenu on this screen: the control is filtering one organization's
          // invoices, and a plan is not a property of an invoice. An empty list with neither
          // a loading nor an error flag hides the row entirely.
          planOptions={[]}
          selection={{ status, planCode: null }}
          onChange={(next: FilterSelection<InvoiceStatusFilter>) =>
            onStatusChange(next.status)
          }
        />
      </div>

      {isError ? (
        <QueryErrorState
          title="Could not load invoices."
          description="The invoice history request failed — this is not an empty history. The rest of this page is loaded separately and may still be showing."
          onRetry={onRetry}
        />
      ) : (
        <>
          <div
            // Dimmed rather than blanked while a page or filter request is in flight: the rows
            // below are the *previous* args' rows until the new payload lands.
            aria-busy={isFetching}
            className={isRefreshing ? "opacity-60 transition-opacity" : undefined}
          >
            <div className="w-full overflow-x-auto">
              <div className="min-w-[880px]">
                <div
                  className={`${GRID} h-12 px-4 border-b border-gray-200 items-center text-sm font-medium text-gray-950`}
                >
                  <span>Invoice</span>
                  <span>Amount due</span>
                  <span>Amount paid</span>
                  <span>Currency</span>
                  <span>Status</span>
                  <span>Date</span>
                  <span>Document</span>
                </div>

                <div>
                  {showSkeleton ? (
                    <SkeletonRows />
                  ) : rows.length === 0 ? (
                    <div className="h-48 flex items-center justify-center px-6 text-center">
                      <p className="text-sm text-gray-500">
                        {status === "all"
                          ? "No invoices for this organization yet"
                          : `No ${invoiceStatusLabel(status).toLowerCase()} invoices for this organization`}
                      </p>
                    </div>
                  ) : (
                    rows.map((invoice) => (
                      <div
                        key={invoice.id}
                        className={`${GRID} ${ROW_CHROME} hover:bg-gray-50 transition-colors`}
                      >
                        <div className="min-w-0">
                          <p className="text-sm text-gray-900 truncate">
                            {formatBillingReason(invoice.billingReason)}
                          </p>
                          <p
                            className="text-xs text-gray-400 truncate"
                            title={invoice.id}
                          >
                            {invoice.id}
                          </p>
                        </div>

                        <span className="text-sm font-medium text-gray-900">
                          {formatInvoiceAmount(
                            invoice.amountDue,
                            invoice.currency,
                          )}
                        </span>

                        <span className="text-sm text-gray-600">
                          {formatInvoiceAmount(
                            invoice.amountPaid,
                            invoice.currency,
                          )}
                        </span>

                        {/* The amounts above already carry a symbol, but `$` is ambiguous
                            across USD/CAD/AUD — the ISO code is the only unambiguous label. */}
                        <span className="text-sm text-gray-500 uppercase">
                          {invoice.currency}
                        </span>

                        <span>
                          <InvoiceStatusPill status={invoice.status} />
                        </span>

                        <div className="min-w-0">
                          <p className="text-sm text-gray-600">
                            {formatDate(invoice.createdAt)}
                          </p>
                          {invoice.paidAt && (
                            <p className="text-xs text-gray-400">
                              Paid {formatDate(invoice.paidAt)}
                            </p>
                          )}
                        </div>

                        <DocumentCell invoice={invoice} />
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border-t border-gray-100">
            {/* Suppressed until a payload has landed, and again whenever the rows above are
                skeletons: `total` falls back to 0, and a retained zero-result payload counted
                under a newly-picked filter both render "Showing 0–0 of 0 invoices" as a fact
                about an organization that may have hundreds. */}
            {meta && !showSkeleton ? (
              <p className="text-sm text-gray-500">
                Showing{" "}
                <span className="font-medium text-gray-700">{rangeStart}</span>–
                <span className="font-medium text-gray-700">{rangeEnd}</span> of{" "}
                <span className="font-medium text-gray-700">{total}</span>{" "}
                {total === 1 ? "invoice" : "invoices"}
              </p>
            ) : (
              <span />
            )}
            <Pagination
              page={page}
              totalPages={meta?.totalPages ?? 1}
              onPageChange={onPageChange}
            />
          </div>
        </>
      )}
    </section>
  );
};

export default OrgInvoicesTable;
