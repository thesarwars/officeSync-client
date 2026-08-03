import BillingEventsPageContent from "@/components/modules/owner-dashboard/billing-events/BillingEventsPageContent";

/**
 * `/backOffice/billingEvents` — the platform-wide Stripe event monitor.
 *
 * The segment is `billingEvents`, matching the EPIC-06 route map and STORY-036. STORY-033
 * shipped its placeholder under a shorter `events` segment; that directory was renamed to
 * this one rather than left in place, so there is exactly one billing-event route and no
 * stale nav target pointing at a path that no longer exists.
 * `proxy.ts` gates `/backOffice/*` by prefix, so the rename needs no middleware change — an
 * unauthenticated deep link still redirects to `/backOffice/signIn` before any data request.
 */
export default function BillingEventsPage() {
  return <BillingEventsPageContent />;
}
