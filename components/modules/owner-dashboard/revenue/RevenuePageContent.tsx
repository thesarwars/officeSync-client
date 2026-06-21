"use client";

import React from "react";
import {
  planRevenue,
  recentTransactions,
  revenueStats,
  revenueTrend,
} from "../data/mockRevenue";
import StatCard from "./StatCard";
import RevenueChart from "./RevenueChart";
import PlanDistribution from "./PlanDistribution";
import RecentTransactions from "./RecentTransactions";

const RevenuePageContent = () => {
  return (
    <div className="max-w-7xl mx-auto w-full flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Revenue</h1>
        <p className="mt-1 text-sm text-gray-500">
          Track recurring revenue, growth, and recent activity.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {revenueStats.map((stat) => (
          <StatCard key={stat.id} stat={stat} />
        ))}
      </div>

      {/* Chart + distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div>
              <h2 className="text-base font-semibold text-gray-950">
                Revenue Trend
              </h2>
              <p className="mt-1 text-sm text-gray-500">Last 12 months</p>
            </div>
          </div>
          <RevenueChart data={revenueTrend} />
        </div>

        <div className="lg:col-span-1">
          <PlanDistribution data={planRevenue} />
        </div>
      </div>

      {/* Recent transactions */}
      <RecentTransactions data={recentTransactions} />
    </div>
  );
};

export default RevenuePageContent;
