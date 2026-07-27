import moment from "moment";

/** Format an ISO date string into the app's "13 Aug 2025" style. */
export const formatDate = (iso: string): string => moment(iso).format("DD MMM YYYY");

/** Format a number as USD currency, e.g. 79 -> "$79.00". */
export const formatCurrency = (amount: number): string =>
  `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

/** Format a Stripe-style cents amount using the invoice's own ISO currency code. */
export const formatInvoiceAmount = (amountCents: number, currency: string): string => {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: (currency || "USD").toUpperCase(),
    }).format(amountCents / 100);
  } catch {
    return `$${(amountCents / 100).toFixed(2)}`;
  }
};

/** Human label for a Stripe invoice `billing_reason`, e.g. "subscription_cycle". */
const BILLING_REASON_LABELS: Record<string, string> = {
  subscription_create: "New subscription",
  subscription_cycle: "Subscription renewal",
  subscription_update: "Plan change",
  subscription_threshold: "Usage threshold",
  manual: "Manual invoice",
  upcoming: "Upcoming invoice",
  subscription: "Subscription",
  invoiceitem: "Invoice item",
};
export const formatBillingReason = (reason: string | null): string =>
  (reason && BILLING_REASON_LABELS[reason]) || "Invoice";
