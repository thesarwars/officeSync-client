"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  useGetBackOfficeOrganizationActivityQuery,
  useGetBackOfficeOrganizationInvoicesQuery,
  useGetBackOfficeOrganizationQuery,
} from "@/lib/api/backofficeApi";
import { BACK_OFFICE_STALE_SECONDS } from "../shared/queryFreshness";
import QueryErrorState from "../shared/QueryErrorState";
import OrgHeader from "./OrgHeader";
import OrgPayerCard from "./OrgPayerCard";
import OrgPaymentTiles from "./OrgPaymentTiles";
import OrgCardOnFile from "./OrgCardOnFile";
import OrgInvoicesTable, { type InvoiceStatusFilter } from "./OrgInvoicesTable";
import OrgActivityTimeline, {
  type ActivityKindFilter,
} from "./OrgActivityTimeline";

/** Where the back link goes. See `BackLink` for why it is a constant and not the referrer. */
const ORGANIZATIONS_HREF = "/backOffice/subscriptions";

const INVOICE_PAGE_SIZE = 10;
const ACTIVITY_PAGE_SIZE = 10;

/**
 * The shape the backend's `@IsUUID()` accepts, deliberately version-agnostic rather than
 * v4-only: rejecting something the API would have served turns a working deep link into a
 * "not found" screen, which is worse than the request this check exists to save.
 */
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The HTTP status behind a failed read, or `undefined` when there is none to read.
 *
 * `backofficeBaseQuery`'s error generic is `unknown`, so this narrows rather than casts —
 * the same minimal local shape `BackOfficeChangePasswordCard` uses. A transport failure with
 * no response leaves `status` undefined, which correctly falls through to the retryable
 * branch rather than being mistaken for a 404.
 */
const errorStatus = (error: unknown): number | undefined => {
  if (typeof error !== "object" || error === null) return undefined;
  const { status } = error as { status?: unknown };
  return typeof status === "number" ? status : undefined;
};

/**
 * A fixed link to the organizations list, never a reconstruction of where the operator came
 * from. `document.referrer` is empty on a same-origin client navigation and history state is
 * not readable across a hard reload, so a "smart" back link would be wrong exactly when it
 * was most needed — and a back link that lands somewhere unexpected is worse than one that
 * always lands in the same place.
 */
const BackLink = () => (
  <Link
    href={ORGANIZATIONS_HREF}
    className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
  >
    <ArrowLeft aria-hidden="true" className="w-4 h-4" />
    Back to organizations
  </Link>
);

const OrganizationNotFound = () => (
  <div className="max-w-7xl mx-auto w-full flex flex-col gap-4">
    <BackLink />
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white py-20 px-6 text-center">
      <h1 className="text-xl font-semibold text-gray-900">
        Organization not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-gray-500">
        No organization on this platform has that id. It may have been removed
        outright, or the link may be mistyped — a soft-deleted workspace would
        still open here, marked as deleted.
      </p>
      <Link
        href={ORGANIZATIONS_HREF}
        className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
      >
        Back to organizations
      </Link>
    </div>
  </div>
);

interface OrganizationDetailPageContentProps {
  /** Straight off the route param, so it is untrusted until `UUID_PATTERN` says otherwise. */
  tenantId: string;
}

/**
 * `/backOffice/organizations/[tenantId]` — one organization's billing picture.
 *
 * Three independent reads, deliberately not chained: the header must not wait on the invoice
 * history or the activity timeline, and a section whose read fails degrades on its own instead
 * of blanking the page. `includeDeleted` is set on all three because a soft-deleted
 * organization's billing history is exactly what an operator opens this screen to look at, and
 * the invoice and activity routes 404 without it — a detail panel rendering above two "not
 * found" sections would be the worst of both.
 *
 * The whole screen is read-only. It renders no cancel, refund, plan-change, retry-payment or
 * limits-editing control, and the only buttons on it copy an identifier, change a page, or
 * retry a failed read.
 */
const OrganizationDetailPageContent = ({
  tenantId,
}: OrganizationDetailPageContentProps) => {
  const [invoicePage, setInvoicePage] = useState(1);
  const [invoiceStatus, setInvoiceStatus] = useState<InvoiceStatusFilter>("all");
  const [activityPage, setActivityPage] = useState(1);
  const [activityKind, setActivityKind] = useState<ActivityKindFilter>("all");

  // Checked before anything is requested: a junk id would otherwise fire three requests that
  // all 400 on `@IsUUID()`, and land the operator on a generic error instead of "not found".
  const isValidTenantId = UUID_PATTERN.test(tenantId);

  const detailQuery = useGetBackOfficeOrganizationQuery(
    { tenantId, includeDeleted: true },
    {
      skip: !isValidTenantId,
      refetchOnMountOrArgChange: BACK_OFFICE_STALE_SECONDS,
    },
  );

  // A 404 means no such organization, which is a terminal state with its own screen. Anything
  // else — 500, 502, a dropped connection — is retryable and keeps the page up.
  const isNotFound =
    !isValidTenantId ||
    (detailQuery.isError && errorStatus(detailQuery.error) === 404);

  const invoicesQuery = useGetBackOfficeOrganizationInvoicesQuery(
    {
      tenantId,
      page: invoicePage,
      limit: INVOICE_PAGE_SIZE,
      status: invoiceStatus === "all" ? undefined : invoiceStatus,
      includeDeleted: true,
      // Newest first. Direction only — the backend fixes the sort to `created_at, id` and
      // ignores any `sortBy`, so there is no field to name.
      sortOrder: "desc",
    },
    {
      // `isNotFound` only becomes true once the detail read has already 404'd, so this does
      // not delay the invoice request — it just stops it retrying against a tenant that has
      // been established not to exist.
      skip: !isValidTenantId || isNotFound,
      refetchOnMountOrArgChange: BACK_OFFICE_STALE_SECONDS,
    },
  );

  const activityQuery = useGetBackOfficeOrganizationActivityQuery(
    {
      tenantId,
      page: activityPage,
      limit: ACTIVITY_PAGE_SIZE,
      // The API takes an array; this screen narrows to one kind at a time. A fresh array
      // literal is fine — RTK Query serializes the args to build the cache key, so equal
      // contents produce the same key and no extra request.
      kind: activityKind === "all" ? undefined : [activityKind],
      includeDeleted: true,
      sortOrder: "desc",
    },
    {
      skip: !isValidTenantId || isNotFound,
      refetchOnMountOrArgChange: BACK_OFFICE_STALE_SECONDS,
    },
  );

  // `data` and `meta` are always read off the same payload. RTK Query keeps serving the
  // previous args' `data` while a request for new args is in flight (`isLoading` is false in
  // that window — it requires `!hasData`), so pairing these rows with a count derived from the
  // local page number would print a range for a page that is not on screen yet.
  const detail = detailQuery.data;
  const invoiceMeta = invoicesQuery.data?.meta;
  const invoiceRows = invoicesQuery.data?.data ?? [];
  const activityMeta = activityQuery.data?.meta;
  const activityItems = activityQuery.data?.data ?? [];

  // A page left beyond the end of a narrowed result set has no pager to click back with
  // (`Pagination` renders nothing at one page), so clamp it. `totalPages` is 0 on an empty
  // result and page 0 is a 400, hence the `>= 1` guard. Safe against a retained `meta`: every
  // filter change resets its section's page to 1 in the handlers below, so a stale
  // `totalPages` can only be compared against a page reached under those same filters.
  if (
    invoiceMeta &&
    invoiceMeta.totalPages >= 1 &&
    invoicePage > invoiceMeta.totalPages
  ) {
    setInvoicePage(invoiceMeta.totalPages);
  }
  if (
    activityMeta &&
    activityMeta.totalPages >= 1 &&
    activityPage > activityMeta.totalPages
  ) {
    setActivityPage(activityMeta.totalPages);
  }

  // Every hook above runs unconditionally; only the render below branches.
  if (isNotFound) {
    return <OrganizationNotFound />;
  }

  // One payload feeds the header, payer card, payment tiles and card-on-file, so a failure
  // there is reported once rather than as four identical panels stacked down the page. The
  // invoice and activity sections are unaffected and keep rendering below it.
  const detailFailed = detailQuery.isError;
  const detailLoading = !detail;

  const handleInvoiceStatusChange = (next: InvoiceStatusFilter) => {
    setInvoiceStatus(next);
    // Page 1 for the new filter. Without this, narrowing while on page 4 asks the API for a
    // page the filtered set may not have.
    setInvoicePage(1);
  };

  const handleActivityKindChange = (next: ActivityKindFilter) => {
    setActivityKind(next);
    setActivityPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto w-full flex flex-col gap-6">
      <BackLink />

      {detailFailed ? (
        <div className="bg-white rounded-2xl border border-gray-200">
          <QueryErrorState
            title="Could not load this organization."
            description="The organization detail request failed — this is not a missing organization. Its invoices and activity are loaded separately and may still be showing below."
            onRetry={() => {
              detailQuery.refetch();
            }}
          />
        </div>
      ) : (
        <>
          <OrgHeader
            organization={detail?.organization}
            subscription={detail?.subscription}
            isLoading={detailLoading}
          />

          <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6 items-start">
            <OrgPayerCard
              payer={detail?.payer ?? null}
              payerMissing={detail?.payerMissing ?? false}
              billingContacts={detail?.billingContacts ?? []}
              customer={detail?.customer}
              isLoading={detailLoading}
            />
            <OrgCardOnFile
              card={detail?.card ?? null}
              cardUnavailable={detail?.cardUnavailable ?? false}
              isLoading={detailLoading}
            />
          </div>

          <OrgPaymentTiles
            payments={detail?.payments}
            isLoading={detailLoading}
          />
        </>
      )}

      <OrgInvoicesTable
        rows={invoiceRows}
        meta={invoiceMeta}
        page={invoicePage}
        onPageChange={setInvoicePage}
        status={invoiceStatus}
        onStatusChange={handleInvoiceStatusChange}
        isLoading={invoicesQuery.isLoading}
        isFetching={invoicesQuery.isFetching}
        isError={invoicesQuery.isError}
        onRetry={() => {
          invoicesQuery.refetch();
        }}
      />

      <OrgActivityTimeline
        items={activityItems}
        meta={activityMeta}
        page={activityPage}
        onPageChange={setActivityPage}
        kind={activityKind}
        onKindChange={handleActivityKindChange}
        isLoading={activityQuery.isLoading}
        isFetching={activityQuery.isFetching}
        isError={activityQuery.isError}
        onRetry={() => {
          activityQuery.refetch();
        }}
      />
    </div>
  );
};

export default OrganizationDetailPageContent;
