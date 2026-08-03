import React from "react";
import PreviewDataBadge from "../PreviewDataBadge";

interface UsersByStatusProps {
  paid: number;
  free: number;
}

const UsersByStatus = ({ paid, free }: UsersByStatusProps) => {
  const total = paid + free;
  const segments = [
    { label: "Paid", count: paid, color: "bg-green-500" },
    { label: "Free", count: free, color: "bg-amber-400" },
  ];

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 h-full">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-base font-semibold text-gray-950">
          Users by Status
        </h2>
        <PreviewDataBadge />
      </div>
      <p className="mt-1 text-sm text-gray-500">Free vs paid breakdown</p>

      {/* Total */}
      <div className="mt-5 flex items-end gap-2">
        <span className="text-3xl font-bold leading-none text-gray-950">
          {total.toLocaleString()}
        </span>
        <span className="text-sm mb-0.5 text-gray-400">total users</span>
      </div>

      {/* Stacked bar */}
      <div className="mt-5 flex h-2.5 w-full rounded-full overflow-hidden bg-gray-100">
        {segments.map((segment) => {
          const percent = total === 0 ? 0 : (segment.count / total) * 100;
          return (
            <div
              key={segment.label}
              className={segment.color}
              style={{ width: `${percent}%` }}
            />
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-5 flex flex-col gap-4">
        {segments.map((segment) => {
          const percent =
            total === 0 ? 0 : Math.round((segment.count / total) * 100);
          return (
            <div
              key={segment.label}
              className="flex items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2 text-sm text-gray-600">
                <span className={`w-2.5 h-2.5 rounded-full ${segment.color}`} />
                {segment.label}
              </span>
              <span className="text-sm text-gray-900">
                <span className="font-semibold">
                  {segment.count.toLocaleString()}
                </span>
                <span className="text-gray-400"> · {percent}%</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default UsersByStatus;
