"use client";

import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { useAppDispatch } from "@/lib/hook";
import { billingApi } from "@/lib/api/billingApi";

/**
 * How long to wait before the second refetch. Stripe redirects the browser back the moment
 * the payment succeeds, which usually beats the `checkout.session.completed` webhook that
 * actually writes the new plan to `subscriptions`. One immediate refetch covers the fast
 * case; this covers the normal one.
 */
const WEBHOOK_SETTLE_MS = 4000;

/**
 * Handles the leg back from Stripe Checkout.
 *
 * `StripeService.createCheckoutSession` sends customers to
 * `${CLIENT_URL}/settings/billing?checkout=success` (or `=cancel`). Nothing read that param
 * before, so a customer who had just paid landed on a silent page still showing their old
 * plan — the webhook that promotes them arrives a beat later, and no query had been
 * invalidated to pick it up.
 *
 * Renders nothing; it exists for the effect.
 */
const CheckoutReturnEffect = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const handled = useRef(false);

  const checkout = searchParams.get("checkout");

  useEffect(() => {
    if (!checkout || handled.current) return;
    handled.current = true;

    if (checkout === "success") {
      toast.success("Payment received. Your new plan will appear here in a moment.");
      // Immediately, then again once the webhook has had time to land.
      dispatch(billingApi.util.invalidateTags(["Billing"]));
      const timer = setTimeout(
        () => dispatch(billingApi.util.invalidateTags(["Billing"])),
        WEBHOOK_SETTLE_MS,
      );
      // Strip the param so a refresh doesn't re-toast a payment that already happened.
      router.replace("/settings/billing");
      return () => clearTimeout(timer);
    }

    if (checkout === "cancel") {
      toast.info("Checkout cancelled. Your plan is unchanged.");
      router.replace("/settings/billing");
    }
  }, [checkout, dispatch, router]);

  return null;
};

const CheckoutReturn = () => (
  // useSearchParams needs a boundary, and this component renders under a server page.
  <Suspense fallback={null}>
    <CheckoutReturnEffect />
  </Suspense>
);

export default CheckoutReturn;
