/**
 * The "this visitor came here to buy a plan" intent, carried from the marketing site
 * through auth and onboarding to `/subscribe`.
 *
 * Two places along that path drop a URL query string, which is why the intent needs a
 * cookie at all:
 *
 *  1. `proxy.ts`'s login gate sets `redirectTo` to the pathname only — deliberately, so a
 *     back-office `?q=<payer email>` never lands in an unauthenticated URL. `/subscribe`
 *     opts out of that rule, but the cookie still covers the case where the visitor is
 *     bounced somewhere other than login.
 *  2. `AuthService.handleCallback` returns `nextPageUrl = needsOnboarding ? '/onboarding' : redirectTo`
 *     — a brand-new user's `redirectTo` is discarded outright, so nothing in the URL can
 *     survive a first-time signup. `WelcomePage` reads the cookie to resume.
 *
 * Deliberately dependency-free and side-effect-free: `proxy.ts` runs in the middleware
 * runtime and cannot import `js-cookie`, so reading and writing the cookie is left to each
 * caller and only the parsing/serialising/validation is shared.
 */

/** Cookie carrying the pending intent. Not `httpOnly` — `WelcomePage` reads it client-side. */
export const PENDING_CHECKOUT_COOKIE = "pending_checkout";

/** One hour. Long enough for an Outlook round trip plus four onboarding steps, short
 * enough that an abandoned intent doesn't resurface days later on an unrelated visit. */
export const PENDING_CHECKOUT_MAX_AGE = 60 * 60;

/** Self-serve checkout exists only for Pro/Business — Free has no Stripe price and
 * Enterprise is negotiated. Mirrors `CheckoutPlanCode` in `lib/api/billingApi.ts`. */
const CHECKOUT_PLANS = ["pro", "business"] as const;
const INTERVALS = ["month", "year"] as const;

export type PendingCheckoutPlan = (typeof CHECKOUT_PLANS)[number];
export type PendingCheckoutInterval = (typeof INTERVALS)[number];

export interface PendingCheckout {
  plan: PendingCheckoutPlan;
  interval: PendingCheckoutInterval;
}

const isPlan = (value: string | null | undefined): value is PendingCheckoutPlan =>
  (CHECKOUT_PLANS as readonly string[]).includes(value ?? "");

const isInterval = (value: string | null | undefined): value is PendingCheckoutInterval =>
  (INTERVALS as readonly string[]).includes(value ?? "");

/**
 * Builds an intent from a `plan`/`interval` pair, or null if either is missing or not one
 * of the accepted values. Every entry point funnels through here rather than trusting the
 * strings: they arrive from a query string a visitor can edit and end up in the body of
 * `POST /billing/checkout`.
 */
export const toPendingCheckout = (
  plan: string | null | undefined,
  interval: string | null | undefined,
): PendingCheckout | null =>
  isPlan(plan) && isInterval(interval) ? { plan, interval } : null;

/** `"pro:month"` — the cookie's wire format. */
export const serializePendingCheckout = ({ plan, interval }: PendingCheckout): string =>
  `${plan}:${interval}`;

/** Parses the cookie value back, returning null for anything malformed or unrecognised. */
export const parsePendingCheckout = (value: string | null | undefined): PendingCheckout | null => {
  if (!value) return null;
  const [plan, interval] = value.split(":");
  return toPendingCheckout(plan, interval);
};

/** The `/subscribe` URL for an intent, used both by the resume path and for deep links. */
export const pendingCheckoutPath = ({ plan, interval }: PendingCheckout): string =>
  `/subscribe?plan=${plan}&interval=${interval}`;
