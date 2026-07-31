"use client";

import React, { useMemo } from "react";
import {
  planRevenue,
  recentTransactions,
  revenueStats,
  revenueTrend,
} from "../data/mockRevenue";
import { mockUsers } from "../data/mockUsers";
import { userActivityTrend } from "../data/mockUserActivity";
import { RevenueStat } from "../types";
import PreviewDataBadge from "../PreviewDataBadge";
import StatCard from "./StatCard";
import RevenueChart from "./RevenueChart";
import PlanDistribution from "./PlanDistribution";
import RecentTransactions from "./RecentTransactions";
import UsersByStatus from "./UsersByStatus";
import UserActivityChart from "./UserActivityChart";

// Every panel on this page is fixture-backed, KPI grids included, so the heading carries
// the badge rather than the page relying on the one in the header — which scrolls away.
const SectionHeading = ({ title }: { title: string }) => (
  <div className="flex flex-wrap items-center gap-3">
    <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-400">
      {title}
    </h2>
    <PreviewDataBadge />
  </div>
);

const OwnerDashboardContent = () => {
  // Derive user metrics from the (mock) user list.
  const { paidUsers, freeUsers, userStats } = useMemo(() => {
    const total = mockUsers.length;
    const paid = mockUsers.filter((u) => u.status === "paid").length;
    const free = total - paid;
    const conversion = total ? Math.round((paid / total) * 100) : 0;

    const stats: RevenueStat[] = [
      {
        id: "total-users",
        label: "Total Users",
        value: total.toLocaleString(),
        change: 9.2,
        hint: "vs last month",
      },
      {
        id: "paid-users",
        label: "Paid Users",
        value: paid.toLocaleString(),
        change: 6.7,
        hint: "vs last month",
      },
      {
        id: "free-users",
        label: "Free Users",
        value: free.toLocaleString(),
        change: 3.1,
        hint: "vs last month",
      },
      {
        id: "conversion",
        label: "Paid Conversion",
        value: `${conversion}%`,
        change: 1.4,
        hint: "vs last month",
      },
    ];

    return {
      paidUsers: paid,
      freeUsers: free,
      userStats: stats,
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto w-full flex flex-col gap-6">
      {/* Header */}
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
          <PreviewDataBadge />
        </div>
        <p className="mt-1 text-sm text-gray-500">
          Revenue and user activity across your workspaces, at a glance.
        </p>
      </div>

      {/* Revenue KPIs */}
      <div className="flex flex-col gap-3">
        <SectionHeading title="Revenue" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {revenueStats.map((stat) => (
            <StatCard key={stat.id} stat={stat} />
          ))}
        </div>
      </div>

      {/* User KPIs */}
      <div className="flex flex-col gap-3">
        <SectionHeading title="Users" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {userStats.map((stat) => (
            <StatCard key={stat.id} stat={stat} />
          ))}
        </div>
      </div>

      {/* Revenue trend + plan distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-5">
          <div className="mb-2">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-base font-semibold text-gray-950">
                Revenue Trend
              </h2>
              <PreviewDataBadge />
            </div>
            <p className="mt-1 text-sm text-gray-500">Last 12 months</p>
          </div>
          <RevenueChart data={revenueTrend} />
        </div>

        <div className="lg:col-span-1">
          <PlanDistribution data={planRevenue} />
        </div>
      </div>

      {/* Subscription activity + users by status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-5">
          <div className="mb-2">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-base font-semibold text-gray-950">
                Subscription Activity
              </h2>
              <PreviewDataBadge />
            </div>
            <p className="mt-1 text-sm text-gray-500">
              New free vs paid signups · last 12 months
            </p>
          </div>
          <UserActivityChart data={userActivityTrend} />
        </div>

        <div className="lg:col-span-1">
          <UsersByStatus paid={paidUsers} free={freeUsers} />
        </div>
      </div>

      {/* Recent transactions */}
      <RecentTransactions data={recentTransactions} />
    </div>
  );
};

export default OwnerDashboardContent;
