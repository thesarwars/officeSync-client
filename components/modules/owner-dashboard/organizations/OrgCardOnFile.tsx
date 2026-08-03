"use client";

import React from "react";
import { CreditCard, TriangleAlert } from "lucide-react";
import type { BillingCard } from "@/lib/api/billingApi";

const OrgCardOnFileSkeleton = () => (
  <section className="bg-white rounded-2xl border border-gray-200 p-5 lg:p-6">
    <div className="h-5 w-28 rounded bg-gray-100 animate-pulse" />
    <div className="mt-4 flex items-center gap-3">
      <span className="w-12 h-9 rounded-md bg-gray-100 animate-pulse shrink-0" />
      <div className="flex flex-col gap-2">
        <span className="h-4 w-36 rounded bg-gray-100 animate-pulse" />
        <span className="h-3 w-24 rounded bg-gray-50 animate-pulse" />
      </div>
    </div>
  </section>
);

interface OrgCardOnFileProps {
  card: BillingCard | null;
  /**
   * Our live Stripe read failed, so `card` is null *for that reason alone*. Never conflated
   * with `card === null`: one is a fact about the customer, the other is our outage.
   */
  cardUnavailable: boolean;
  /** No payload has landed yet. */
  isLoading: boolean;
}

const OrgCardOnFile = ({
  card,
  cardUnavailable,
  isLoading,
}: OrgCardOnFileProps) => {
  if (isLoading) {
    return <OrgCardOnFileSkeleton />;
  }

  // Checked before `card`, because a failed read leaves `card` null too — testing `card`
  // first would render "No card on file" over an outage and send an operator to tell a
  // paying customer their payment method is missing.
  if (cardUnavailable) {
    return (
      <section className="bg-white rounded-2xl border border-gray-200 p-5 lg:p-6">
        <h2 className="text-base font-semibold text-gray-950">Card on file</h2>
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <TriangleAlert
            aria-hidden="true"
            className="w-4 h-4 text-amber-600 shrink-0 mt-0.5"
          />
          <div>
            <p className="text-sm font-medium text-amber-900">
              Card details unavailable
            </p>
            <p className="mt-1 text-sm text-amber-800">
              The live read from Stripe failed, so we cannot show the payment
              method right now. This is our outage — it does{" "}
              <strong>not</strong> mean the organization has no card. Reload in a
              moment, or check the customer in the Stripe dashboard.
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (!card) {
    return (
      <section className="bg-white rounded-2xl border border-gray-200 p-5 lg:p-6">
        <h2 className="text-base font-semibold text-gray-950">Card on file</h2>
        <div className="mt-4 flex items-start gap-3">
          <span
            aria-hidden="true"
            className="flex items-center justify-center w-12 h-9 rounded-md border border-dashed border-gray-200 bg-gray-50 shrink-0"
          >
            <CreditCard className="w-5 h-5 text-gray-300" />
          </span>
          <div>
            <p className="text-sm font-medium text-gray-900">
              No card on file
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Stripe was reached successfully and reported no saved payment
              method for this customer.
            </p>
          </div>
        </div>
      </section>
    );
  }

  // `MM/YYYY`, zero-padded — Stripe sends `expMonth` as a bare number, so an unpadded 1 would
  // read as "1/2027" beside a "11/2027" on the next organization.
  const expiry = `${String(card.expMonth).padStart(2, "0")}/${card.expYear}`;

  return (
    <section className="bg-white rounded-2xl border border-gray-200 p-5 lg:p-6">
      <h2 className="text-base font-semibold text-gray-950">Card on file</h2>
      <div className="mt-4 flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex items-center justify-center w-12 h-9 rounded-md border border-gray-200 bg-gray-50 shrink-0"
        >
          <CreditCard className="w-5 h-5 text-gray-500" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-900 capitalize truncate">
            {card.brand || "Card"} •••• {card.last4}
          </p>
          <p className="mt-0.5 text-sm text-gray-500">Expires {expiry}</p>
        </div>
      </div>
      {/* No "update card" control, here or anywhere on this page: the back office reads a
          customer's billing, it never edits it. */}
      <p className="mt-4 text-xs text-gray-400">
        Read live from Stripe. This screen is read-only — payment methods are
        changed by the customer in their own billing portal.
      </p>
    </section>
  );
};

export default OrgCardOnFile;
