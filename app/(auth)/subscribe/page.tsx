"use client";

import { Suspense, useCallback, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Cookies from "js-cookie";
import { toast } from "sonner";

import {
  useCreateCheckoutMutation,
  useGetSubscriptionQuery,
} from "@/lib/api/billingApi";
import {
  PENDING_CHECKOUT_COOKIE,
  parsePendingCheckout,
  toPendingCheckout,
  type PendingCheckout,
} from "@/helpers/pendingCheckout";

const BILLING_SETTINGS = "/settings/billing";

/**
 * Subscription statuses that mean money is already moving for this workspace. A `canceled`
 * subscription (or none at all) is not one of them — that customer is allowed to buy again
 * through checkout.
 */
const PAYING_STATUSES = ["active", "trial", "past_due", "suspended"];

/**
 * `/subscribe?plan=pro&interval=month` — the landing site's pricing CTAs land here.
 *
 * It is an interstitial, never a page anyone reads: it resolves which plan the visitor
 * picked, decides whether checkout is the right thing to do at all, and forwards to Stripe.
 * By the time it renders, `proxy.ts` has already guaranteed a session and a finished
 * onboarding — a visitor arriving without either is bounced to signup/onboarding first,
 * with the intent stamped on the `pending_checkout` cookie so `WelcomePage` can send them
 * back here afterwards (helpers/pendingCheckout.ts explains why the URL alone can't survive
 * that trip).
 *
 * Free is not handled here at all. It has no Stripe price, so the marketing card links
 * straight to `/signup` and onboarding provisions the workspace on Free.
 */
const SubscribeFlow = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [createCheckout] = useCreateCheckoutMutation();
  const { data: subscription, isLoading, isError } = useGetSubscriptionQuery();

  // Checkout must be attempted exactly once. Without this, React's double-invocation in
  // development — or any re-render while the subscription query settles — mints a second
  // Stripe Checkout session. Same guard as app/(auth)/auth/callback/page.tsx.
  const isProcessed = useRef(false);

  const bailToBilling = useCallback(
    (message: string, tone: "info" | "error" = "info") => {
      Cookies.remove(PENDING_CHECKOUT_COOKIE, { path: "/" });
      if (tone === "error") toast.error(message);
      else toast.info(message);
      router.replace(BILLING_SETTINGS);
    },
    [router],
  );

  const startCheckout = useCallback(
    async (intent: PendingCheckout) => {
      try {
        const res = await createCheckout({
          planCode: intent.plan,
          interval: intent.interval,
        }).unwrap();

        Cookies.remove(PENDING_CHECKOUT_COOKIE, { path: "/" });
        window.location.href = res.url;
      } catch (error) {
        const status = (error as { status?: number })?.status;
        const message = (error as { data?: { message?: string } })?.data?.message;

        // 403 is the backend's `@Roles('owner')` guard on POST /billing/checkout: someone
        // who was invited into a workspace followed a pricing link. Naming the owner is more
        // use to them than repeating the raw error.
        bailToBilling(
          status === 403
            ? "Only the workspace owner can change the plan. Ask them to upgrade from Billing."
            : message || "We couldn't start checkout. Please try again from Billing.",
          "error",
        );
      }
    },
    [bailToBilling, createCheckout],
  );

  useEffect(() => {
    if (isProcessed.current) return;

    // The subscription read is the double-billing guard, so nothing proceeds until it has
    // resolved one way or the other.
    if (isLoading) return;

    isProcessed.current = true;

    if (isError || !subscription) {
      bailToBilling("We couldn't read your current plan. Please try again from Billing.", "error");
      return;
    }

    const intent =
      toPendingCheckout(searchParams.get("plan"), searchParams.get("interval")) ??
      parsePendingCheckout(Cookies.get(PENDING_CHECKOUT_COOKIE));

    if (!intent) {
      bailToBilling("Pick a plan to continue.");
      return;
    }

    // Stripe Checkout opens a *new* subscription rather than switching an existing one, so a
    // customer who already pays would end up billed twice. Plan changes belong in Billing
    // (or Stripe's portal, reachable from there).
    if (subscription.planCode !== "free" && PAYING_STATUSES.includes(subscription.status)) {
      bailToBilling(
        `Your workspace is already on ${subscription.planName}. Manage your plan here.`,
      );
      return;
    }

    void startCheckout(intent);
  }, [bailToBilling, isError, isLoading, searchParams, startCheckout, subscription]);

  return <SubscribeSplash />;
};

/** Full-screen spinner, matching the OAuth callback's interstitial. */
const SubscribeSplash = () => (
  <div className="flex items-center justify-center min-h-screen bg-gray-50">
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      <p className="text-gray-600 font-medium">Taking you to checkout...</p>
    </div>
  </div>
);

const SubscribePage = () => (
  // useSearchParams opts the route into client-side rendering; the boundary is what keeps
  // that from failing the build.
  <Suspense fallback={<SubscribeSplash />}>
    <SubscribeFlow />
  </Suspense>
);

export default SubscribePage;
