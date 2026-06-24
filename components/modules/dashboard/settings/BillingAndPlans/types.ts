export type BillingCycle = "monthly" | "yearly";

export type InvoiceStatus = "success" | "processing" | "failed" | "pending";

export type PlanBadgeTone = "free" | "pro" | "advance";

export interface Plan {
  id: string;
  name: string;
  badge: string; // FREE / PRO / ADVANCE
  badgeTone: PlanBadgeTone;
  /** Price per month. `null` means the plan is custom-priced. */
  monthlyPrice: number | null;
  /** Total price when billed yearly. `null` means custom-priced. */
  yearlyPrice: number | null;
  description: string;
  features: string[];
  cta: string;
  /** The plan the workspace is currently on. */
  current?: boolean;
  /** Visually highlighted (dark) card. */
  highlighted?: boolean;
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  planId: string;
  planName: string;
  amount: number;
  /** ISO date string. */
  purchaseDate: string;
  /** ISO date string. */
  endDate: string;
  status: InvoiceStatus;
  cycle: BillingCycle;
}

export interface CurrentSubscription {
  planId: string;
  planName: string;
  monthlyPrice: number;
  yearlyPrice: number;
  cycle: BillingCycle;
  /** ISO date string for the next billing/renewal date. */
  nextBilling: string;
}

export interface PaymentMethod {
  /** Card brand, e.g. "Visa", "Mastercard". */
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
}

export interface InvoiceFilters {
  status: InvoiceStatus | "all";
  planId: string | "all";
}

export interface BillingEntity {
  name: string;
  email: string;
  addressLines: string[];
}
