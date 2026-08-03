/**
 * Seconds after which a cached back-office read is refetched when a screen mounts or its
 * filters change.
 *
 * Applied at the call sites rather than in `backofficeApi`'s endpoint definitions: freshness
 * is a property of these operator surfaces, not of the endpoints, which STORY-035's detail
 * screens also consume under different expectations.
 *
 * A subscription that a Stripe webhook moved to `past_due` therefore shows up the next time
 * an operator opens the screen, instead of replaying a cache entry from an hour ago. There is
 * deliberately no `pollingInterval` to go with it: a table that re-requests on a timer is one
 * nobody can finish reading a page of, and every idle operator tab would keep the API busy.
 */
export const BACK_OFFICE_STALE_SECONDS = 30;
