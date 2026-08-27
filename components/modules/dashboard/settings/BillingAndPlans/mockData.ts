import { BillingEntity } from "./types";

/**
 * What is left of the billing mock data (EPIC-07, STORY-044).
 *
 * The fake plan catalog, the fake current subscription, the fake card and the
 * fake invoice list are gone — every one of those surfaces now reads the real
 * billing endpoints, and the fake subscription in particular was backing a
 * "Cancel Subscription" dialog that showed a success toast and cancelled nothing.
 *
 * The two entities below survive because the invoice PDF still renders them and
 * nothing supplies them yet: the issuing company is not in configuration, and the
 * billed-to address is not on the workspace. They are **hardcoded placeholders**,
 * not data — printing them on a customer's invoice is wrong, and wiring them to a
 * real source is its own piece of work.
 */

/** The company issuing the invoice (placeholder — not sourced from configuration). */
export const billingCompany: BillingEntity = {
  name: "OfficeSync Inc.",
  email: "billing@officesync.com",
  addressLines: [
    "1234 Market Street, Suite 500",
    "San Francisco, CA 94103",
    "United States",
  ],
};

/** The workspace being billed (placeholder — not sourced from the workspace record). */
export const billingProfile: BillingEntity = {
  name: "Elegant IT Limited",
  email: "arfaz@eleganttechbd.com",
  addressLines: ["House 12, Road 7, Banani", "Dhaka 1213", "Bangladesh"],
};
