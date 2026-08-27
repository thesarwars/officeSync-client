import React from "react";
import { FaCcVisa, FaCcMastercard, FaCcAmex } from "react-icons/fa6";
import { CreditCard, Wallet } from "lucide-react";
import type { BillingPaymentMethod } from "@/lib/api/billingApi";

interface BillingMethodProps {
  /** The method on file from Stripe, or null when none has been added yet. */
  method: BillingPaymentMethod | null;
  isLoading?: boolean;
  /** Opens the Stripe Customer Portal. */
  onManage: () => void;
  /** Only the workspace owner can manage billing in the Stripe portal. */
  disabled?: boolean;
}

const BrandIcon = ({ method }: { method: BillingPaymentMethod | null }) => {
  const normalized = (method?.brand ?? "").toLowerCase();
  if (normalized === "visa") return <FaCcVisa className="w-9 h-9 text-[#1434CB]" />;
  if (normalized === "mastercard") return <FaCcMastercard className="w-9 h-9 text-[#EB001B]" />;
  if (normalized === "amex" || normalized === "american express")
    return <FaCcAmex className="w-9 h-9 text-[#1F72CD]" />;
  // Anything that isn't a card we can name — Link, and whatever Stripe adds next.
  if (method && method.type !== "card") return <Wallet className="w-7 h-7 text-gray-500" />;
  return <CreditCard className="w-7 h-7 text-gray-500" />;
};

/** "Stripe Link", "Sepa debit" — a readable name for a method with no brand of its own. */
const humanType = (type: string) =>
  type === "link" ? "Stripe Link" : type.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

/**
 * The payment method on file, plus the way into Stripe's Customer Portal.
 *
 * Renders whatever Stripe actually returns rather than assuming a card: a Link
 * method has an email and no brand, last4 or expiry, and showing nothing for it
 * told a paying customer they had no payment method.
 */
const BillingMethod = ({ method, isLoading = false, onManage, disabled = false }: BillingMethodProps) => {
  const isCard = method?.type === "card" && method.brand && method.last4;
  const expiry =
    method?.expMonth && method?.expYear ? `${String(method.expMonth).padStart(2, "0")}/${method.expYear}` : null;

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 lg:p-6">
      <h2 className="text-base font-semibold text-gray-950">Payment Method</h2>

      <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-12 h-9 rounded-md border border-gray-200 bg-gray-50">
            <BrandIcon method={method} />
          </div>
          <div>
            {isLoading ? (
              <p className="text-sm text-gray-400">Loading…</p>
            ) : isCard ? (
              <>
                <p className="text-sm font-medium text-gray-900 capitalize">
                  {method!.brand} •••• {method!.last4}
                </p>
                {expiry && <p className="text-xs text-gray-500">Expires {expiry}</p>}
              </>
            ) : method ? (
              <>
                <p className="text-sm font-medium text-gray-900">{humanType(method.type)}</p>
                <p className="text-xs text-gray-500">
                  {method.email ?? "Managed in the Stripe billing portal."}
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-medium text-gray-900">No payment method on file</p>
                <p className="text-xs text-gray-500">Add a card to start a paid plan.</p>
              </>
            )}
          </div>
        </div>

        {/* One label in both states, because the button does one thing: it opens
            Stripe's Customer Portal, which is where the card, the invoices and the
            subscription itself are all managed. */}
        <button
          type="button"
          onClick={onManage}
          disabled={disabled}
          className="h-10 px-4 rounded-lg bg-gray-100 border border-gray-200 text-gray-950 text-sm font-medium hover:bg-gray-50 transition-colors cursor-pointer w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Manage subscription
        </button>
      </div>
    </div>
  );
};

export default BillingMethod;
