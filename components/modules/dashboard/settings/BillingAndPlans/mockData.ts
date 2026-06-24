import {
  BillingEntity,
  CurrentSubscription,
  Invoice,
  InvoiceStatus,
  PaymentMethod,
  Plan,
} from "./types";

export const plans: Plan[] = [
  {
    id: "starter",
    name: "Starter Plan",
    badge: "FREE",
    badgeTone: "free",
    monthlyPrice: 10,
    yearlyPrice: 100,
    description: "For individuals and small teams getting started.",
    features: [
      "Manage up to 1,000 contacts",
      "Basic customer management tools",
      "Task and workflow automation",
      "Integration with third-party apps (limited)",
      "Customizable dashboards",
    ],
    cta: "Choose Plan",
    current: false,
    highlighted: false,
  },
  {
    id: "growth",
    name: "Growth Plan",
    badge: "PRO",
    badgeTone: "pro",
    monthlyPrice: 79,
    yearlyPrice: 790,
    description: "For growing teams that need more power and insight.",
    features: [
      "Manage up to 10,000 contacts",
      "Advanced customer management",
      "Full workflow automation",
      "Real-time reporting and analytics",
      "Collaborative team features",
    ],
    cta: "Choose Plan",
    current: true,
    highlighted: true,
  },
  {
    id: "enterprise",
    name: "Enterprise Plan",
    badge: "ADVANCE",
    badgeTone: "advance",
    monthlyPrice: null,
    yearlyPrice: null,
    description: "For large organizations with custom requirements.",
    features: [
      "Unlimited contacts and data storage",
      "Custom workflow and automation setups",
      "Dedicated account manager",
      "Advanced analytics and reporting",
      "Full API access and custom integrations",
    ],
    cta: "Contact Us",
    current: false,
    highlighted: false,
  },
];

export const currentSubscription: CurrentSubscription = {
  planId: "growth",
  planName: "Growth Plan",
  monthlyPrice: 79,
  yearlyPrice: 790,
  cycle: "monthly",
  nextBilling: "2026-07-13",
};

export const paymentMethod: PaymentMethod = {
  brand: "Visa",
  last4: "1448",
  expMonth: 8,
  expYear: 2027,
};

export const invoices: Invoice[] = [
  {
    id: "inv-0008",
    invoiceNo: "INV-2024-0008",
    planId: "starter",
    planName: "Starter Plan - Jun 2024",
    amount: 10,
    purchaseDate: "2024-06-01",
    endDate: "2024-06-30",
    status: "processing",
    cycle: "monthly",
  },
  {
    id: "inv-0007",
    invoiceNo: "INV-2024-0007",
    planId: "growth",
    planName: "Growth Plan - May 2024",
    amount: 79,
    purchaseDate: "2024-05-01",
    endDate: "2024-05-31",
    status: "success",
    cycle: "monthly",
  },
  {
    id: "inv-0006",
    invoiceNo: "INV-2024-0006",
    planId: "starter",
    planName: "Starter Plan - Apr 2024",
    amount: 10,
    purchaseDate: "2024-04-01",
    endDate: "2024-04-30",
    status: "success",
    cycle: "monthly",
  },
  {
    id: "inv-0005",
    invoiceNo: "INV-2024-0005",
    planId: "starter",
    planName: "Starter Plan - Mar 2024",
    amount: 10,
    purchaseDate: "2024-03-01",
    endDate: "2024-03-31",
    status: "success",
    cycle: "monthly",
  },
  {
    id: "inv-0004",
    invoiceNo: "INV-2024-0004",
    planId: "growth",
    planName: "Growth Plan - Feb 2024",
    amount: 79,
    purchaseDate: "2024-02-01",
    endDate: "2024-02-29",
    status: "failed",
    cycle: "monthly",
  },
  {
    id: "inv-0003",
    invoiceNo: "INV-2024-0003",
    planId: "starter",
    planName: "Starter Plan - Jan 2024",
    amount: 10,
    purchaseDate: "2024-01-01",
    endDate: "2024-01-31",
    status: "success",
    cycle: "monthly",
  },
  {
    id: "inv-0002",
    invoiceNo: "INV-2023-0002",
    planId: "growth",
    planName: "Growth Plan - 2023 (Yearly)",
    amount: 790,
    purchaseDate: "2023-01-01",
    endDate: "2023-12-31",
    status: "success",
    cycle: "yearly",
  },
  {
    id: "inv-0001",
    invoiceNo: "INV-2022-0001",
    planId: "starter",
    planName: "Starter Plan - Dec 2022",
    amount: 10,
    purchaseDate: "2022-12-01",
    endDate: "2022-12-31",
    status: "pending",
    cycle: "monthly",
  },
];

/** The company issuing the invoice (used on the PDF / modal). */
export const billingCompany: BillingEntity = {
  name: "OfficeSync Inc.",
  email: "billing@officesync.com",
  addressLines: [
    "1234 Market Street, Suite 500",
    "San Francisco, CA 94103",
    "United States",
  ],
};

/** The workspace being billed (mock — would come from the account in production). */
export const billingProfile: BillingEntity = {
  name: "Elegant IT Limited",
  email: "arfaz@eleganttechbd.com",
  addressLines: ["House 12, Road 7, Banani", "Dhaka 1213", "Bangladesh"],
};

export const statusFilterOptions: { value: InvoiceStatus | "all"; label: string }[] =
  [
    { value: "all", label: "All statuses" },
    { value: "success", label: "Success" },
    { value: "processing", label: "Processing" },
    { value: "failed", label: "Failed" },
    { value: "pending", label: "Pending" },
  ];

export const planFilterOptions: { value: string; label: string }[] = [
  { value: "all", label: "All plans" },
  ...plans.map((plan) => ({ value: plan.id, label: plan.name })),
];
