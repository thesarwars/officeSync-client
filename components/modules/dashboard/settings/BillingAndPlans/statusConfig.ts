import { InvoiceStatus } from "./types";

export interface StatusConfig {
  label: string;
  /** Hex color for the status dot (used by both the badge and the PDF). */
  dot: string;
  /** Tailwind text color class for the on-screen badge. */
  text: string;
}

export const STATUS_CONFIG: Record<InvoiceStatus, StatusConfig> = {
  success: { label: "Success", dot: "#22c55e", text: "text-green-600" },
  processing: { label: "Processing", dot: "#f59e0b", text: "text-amber-500" },
  failed: { label: "Failed", dot: "#ef4444", text: "text-red-500" },
  pending: { label: "Pending", dot: "#6b7280", text: "text-gray-500" },
  // Real Stripe invoice statuses (EPIC-04, GET /billing/invoices).
  paid: { label: "Paid", dot: "#22c55e", text: "text-green-600" },
  open: { label: "Open", dot: "#f59e0b", text: "text-amber-500" },
  draft: { label: "Draft", dot: "#6b7280", text: "text-gray-500" },
  void: { label: "Void", dot: "#9ca3af", text: "text-gray-400" },
  uncollectible: { label: "Uncollectible", dot: "#ef4444", text: "text-red-500" },
};
