import React from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { RevenueStat } from "../types";

const StatCard = ({ stat }: { stat: RevenueStat }) => {
  const isPositive = stat.change >= 0;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5">
      <p className="text-sm text-gray-500">{stat.label}</p>
      <p className="mt-2 text-2xl font-bold text-gray-950">{stat.value}</p>
      <div className="mt-3 flex items-center gap-2">
        <span
          className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-semibold ${
            isPositive
              ? "bg-green-50 text-green-600"
              : "bg-red-50 text-red-600"
          }`}
        >
          {isPositive ? (
            <ArrowUpRight className="w-3.5 h-3.5" />
          ) : (
            <ArrowDownRight className="w-3.5 h-3.5" />
          )}
          {Math.abs(stat.change)}%
        </span>
        <span className="text-xs text-gray-400">{stat.hint}</span>
      </div>
    </div>
  );
};

export default StatCard;
