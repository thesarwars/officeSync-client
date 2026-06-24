/** New signups for a single month, split by the plan tier they landed on. */
export interface UserActivityPoint {
  label: string;
  free: number;
  paid: number;
}

/**
 * Subscription activity over the last 12 months — how many new free vs paid
 * users signed up each month. Replaced by an API query when the backend is ready.
 */
export const userActivityTrend: UserActivityPoint[] = [
  { label: "Jul", free: 42, paid: 18 },
  { label: "Aug", free: 48, paid: 22 },
  { label: "Sep", free: 51, paid: 25 },
  { label: "Oct", free: 46, paid: 28 },
  { label: "Nov", free: 53, paid: 24 },
  { label: "Dec", free: 60, paid: 31 },
  { label: "Jan", free: 58, paid: 35 },
  { label: "Feb", free: 62, paid: 38 },
  { label: "Mar", free: 67, paid: 41 },
  { label: "Apr", free: 64, paid: 44 },
  { label: "May", free: 71, paid: 47 },
  { label: "Jun", free: 76, paid: 52 },
];
