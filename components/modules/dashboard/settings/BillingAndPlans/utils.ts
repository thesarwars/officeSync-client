import moment from "moment";

/** Format an ISO date string into the app's "13 Aug 2025" style. */
export const formatDate = (iso: string): string => moment(iso).format("DD MMM YYYY");

/** Format a number as USD currency, e.g. 79 -> "$79.00". */
export const formatCurrency = (amount: number): string =>
  `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
