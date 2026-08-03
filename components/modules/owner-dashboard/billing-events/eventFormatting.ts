import moment from "moment";
import { toast } from "sonner";
import { formatInvoiceAmount } from "@/components/modules/dashboard/settings/BillingAndPlans/utils";

/**
 * Formatting shared by the feed table, the health strip and the detail drawer, so the three
 * cannot disagree about the same timestamp or the same amount.
 *
 * `moment` is already a dependency (`BillingAndPlans/utils.ts` is built on it) — nothing new
 * is pulled in here.
 */

/**
 * How many `eventType` values one request may carry, mirroring `MAX_EVENT_TYPE_FILTERS` in
 * `backend/src/modules/back-office/billing/dto/list-events.dto.ts`.
 *
 * The backend enforces this with `@ArrayMaxSize`, which rejects the whole request — so
 * without a matching cap here, selecting one type too many (or opening a shared link that
 * carries too many) 400s the entire feed and surfaces as "check that the back-office API is
 * reachable", blaming the network for a filter the operator built in the UI. Duplicated
 * rather than imported because the client and backend are separate deployables.
 */
export const MAX_EVENT_TYPE_FILTERS = 20;

/**
 * The clock time beside `formatDate`'s "13 Aug 2025".
 *
 * `formatDate` is date-only, which is fine for an invoice and useless for a webhook feed:
 * "were these six failures one burst or spread across the day?" is the first question an
 * operator asks, and a date alone cannot answer it. The date still comes from `formatDate`
 * so the two screens keep the same date style; this only adds the missing precision.
 *
 * Returns `null` — never the string "Invalid date" — for a value moment cannot parse, so
 * callers render an explicit placeholder instead of printing moment's error text as if it
 * were a time.
 */
export const formatClockTime = (iso: string): string | null => {
  const parsed = moment(iso);
  return parsed.isValid() ? parsed.format("HH:mm:ss") : null;
};

/**
 * "3 minutes ago", for the health strip only.
 *
 * Computed at render and never on a timer: this page has no polling by design, so the value
 * is as fresh as the last read and the Refresh button is what moves it. `null` for an
 * unparseable timestamp, for the same reason as above.
 */
export const formatRelativeTime = (iso: string): string | null => {
  const parsed = moment(iso);
  return parsed.isValid() ? parsed.fromNow() : null;
};

/**
 * The event's money, or nothing at all.
 *
 * `currency` is nullable alongside `amountCents`, and `formatInvoiceAmount` defaults a
 * missing currency to USD — which would invent a currency for an organization that may well
 * bill in another. An amount with no currency is therefore not rendered; the event's own
 * one-line summary still describes what happened.
 */
export const eventAmountLabel = (
  amountCents: number | null,
  currency: string | null,
): string | null =>
  amountCents !== null && currency
    ? formatInvoiceAmount(amountCents, currency)
    : null;

/**
 * Copy one value to the clipboard, reporting both outcomes.
 *
 * `navigator.clipboard` is `undefined` on any non-secure origin — including the
 * `http://<lan-ip>:3000` an operator reaches a colleague's dev server on — and its promise
 * rejects when the document is not focused or permission is refused. Both land in the same
 * `catch`, so a failed copy says so instead of silently doing nothing and leaving an
 * unhandled rejection behind. Callers invoke it with `void`; it never rejects.
 */
export const copyToClipboard = async (
  value: string,
  label: string,
): Promise<void> => {
  try {
    const clipboard = navigator.clipboard;
    if (!clipboard) throw new Error("Clipboard API unavailable");
    await clipboard.writeText(value);
    toast.success(`${label} copied to clipboard`);
  } catch {
    toast.error(
      `Could not copy the ${label.toLowerCase()} — select it and copy manually.`,
    );
  }
};
