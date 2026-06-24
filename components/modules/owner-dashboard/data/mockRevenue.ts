import {
  PlanRevenue,
  RevenuePoint,
  RevenueStat,
  RevenueTransaction,
} from "../types";

/** Headline metrics shown across the top of the Revenue page. */
export const revenueStats: RevenueStat[] = [
  {
    id: "mrr",
    label: "Monthly Recurring Revenue",
    value: "$48,250",
    change: 12.4,
    hint: "vs last month",
  },
  {
    id: "total",
    label: "Total Revenue (YTD)",
    value: "$412,900",
    change: 8.1,
    hint: "vs last year",
  },
  {
    id: "subscriptions",
    label: "Active Subscriptions",
    value: "1,284",
    change: 5.6,
    hint: "vs last month",
  },
  {
    id: "churn",
    label: "Churn Rate",
    value: "2.1%",
    change: -0.4,
    hint: "vs last month",
  },
];

/** Revenue over the last 12 months (used by the area/bar chart). */
export const revenueTrend: RevenuePoint[] = [
  { label: "Jul", revenue: 28400 },
  { label: "Aug", revenue: 30100 },
  { label: "Sep", revenue: 31850 },
  { label: "Oct", revenue: 34200 },
  { label: "Nov", revenue: 33600 },
  { label: "Dec", revenue: 37900 },
  { label: "Jan", revenue: 39800 },
  { label: "Feb", revenue: 41200 },
  { label: "Mar", revenue: 43100 },
  { label: "Apr", revenue: 44950 },
  { label: "May", revenue: 46700 },
  { label: "Jun", revenue: 48250 },
];

/** Revenue split by plan (used by the distribution panel). */
export const planRevenue: PlanRevenue[] = [
  {
    planId: "growth",
    planName: "Growth Plan",
    subscribers: 642,
    revenue: 28900,
    color: "bg-blue-600",
  },
  {
    planId: "enterprise",
    planName: "Enterprise Plan",
    subscribers: 168,
    revenue: 15600,
    color: "bg-green-500",
  },
  {
    planId: "starter",
    planName: "Starter Plan",
    subscribers: 474,
    revenue: 3750,
    color: "bg-amber-400",
  },
];

/** Latest payments shown in the transactions table. */
export const recentTransactions: RevenueTransaction[] = [
  {
    id: "txn-1009",
    user: "Amelia Patel",
    email: "amelia.patel@zephyr.com",
    planName: "Enterprise Plan",
    amount: 299,
    date: "2026-06-20",
    status: "success",
  },
  {
    id: "txn-1008",
    user: "James Rivera",
    email: "james.rivera@quanta.ai",
    planName: "Growth Plan",
    amount: 79,
    date: "2026-06-19",
    status: "success",
  },
  {
    id: "txn-1007",
    user: "Owen Griffin",
    email: "owen.g@beacondrop.co",
    planName: "Starter Plan",
    amount: 10,
    date: "2026-06-19",
    status: "pending",
  },
  {
    id: "txn-1006",
    user: "Victoria Stone",
    email: "victoria@quillstack.com",
    planName: "Growth Plan",
    amount: 79,
    date: "2026-06-18",
    status: "success",
  },
  {
    id: "txn-1005",
    user: "Sebastian Ford",
    email: "seb.ford@latitude.io",
    planName: "Enterprise Plan",
    amount: 299,
    date: "2026-06-18",
    status: "success",
  },
  {
    id: "txn-1004",
    user: "Chloe Bell",
    email: "chloe.bell@willowpine.com",
    planName: "Growth Plan",
    amount: 79,
    date: "2026-06-17",
    status: "failed",
  },
  {
    id: "txn-1003",
    user: "Samuel Perry",
    email: "sam.perry@junebug.io",
    planName: "Growth Plan",
    amount: 79,
    date: "2026-06-17",
    status: "success",
  },
  {
    id: "txn-1002",
    user: "Grace Simmons",
    email: "grace.s@tinderbox.app",
    planName: "Starter Plan",
    amount: 10,
    date: "2026-06-16",
    status: "success",
  },
];
