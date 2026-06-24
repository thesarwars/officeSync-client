"use client";

import React, { useState } from "react";
import { UserActivityPoint } from "../data/mockUserActivity";

interface UserActivityChartProps {
  data: UserActivityPoint[];
}

const W = 760;
const H = 300;
const PAD = { top: 20, right: 20, bottom: 36, left: 44 };

const COLORS = { free: "#fbbf24", paid: "#22c55e" };

const UserActivityChart = ({ data }: UserActivityChartProps) => {
  const [active, setActive] = useState<number | null>(null);

  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const max = Math.max(...data.map((d) => d.free + d.paid));
  const niceMax = Math.ceil(max / 20) * 20;

  const slot = innerW / data.length;
  const barWidth = Math.min(28, slot * 0.55);

  const xCenter = (i: number) => PAD.left + slot * i + slot / 2;
  const scaleY = (value: number) => (value / niceMax) * innerH;
  const baseline = PAD.top + innerH;

  const gridLines = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="New free and paid signups over the last 12 months"
      >
        {/* Gridlines + y labels */}
        {gridLines.map((ratio) => {
          const gy = baseline - ratio * innerH;
          return (
            <g key={ratio}>
              <line
                x1={PAD.left}
                y1={gy}
                x2={W - PAD.right}
                y2={gy}
                stroke="#f1f5f9"
                strokeWidth={1}
              />
              <text
                x={PAD.left - 10}
                y={gy + 4}
                textAnchor="end"
                className="fill-gray-400"
                fontSize={11}
              >
                {Math.round(niceMax * ratio)}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {data.map((d, i) => {
          const cx = xCenter(i);
          const freeH = scaleY(d.free);
          const paidH = scaleY(d.paid);
          const x = cx - barWidth / 2;
          const isActive = active === i;
          return (
            <g
              key={d.label}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
            >
              {/* hover hit area */}
              <rect
                x={cx - slot / 2}
                y={PAD.top}
                width={slot}
                height={innerH}
                fill="transparent"
              />
              {/* free (bottom) */}
              <rect
                x={x}
                y={baseline - freeH}
                width={barWidth}
                height={freeH}
                fill={COLORS.free}
                opacity={isActive ? 1 : 0.9}
                rx={2}
              />
              {/* paid (stacked on top) */}
              <rect
                x={x}
                y={baseline - freeH - paidH}
                width={barWidth}
                height={paidH}
                fill={COLORS.paid}
                opacity={isActive ? 1 : 0.9}
                rx={2}
              />
              {/* tooltip */}
              {isActive && (
                <g>
                  <rect
                    x={Math.min(Math.max(cx - 52, 0), W - 104)}
                    y={Math.max(baseline - freeH - paidH - 50, 0)}
                    width={104}
                    height={42}
                    rx={6}
                    fill="#0f172a"
                  />
                  <text
                    x={Math.min(Math.max(cx, 52), W - 52)}
                    y={Math.max(baseline - freeH - paidH - 32, 18)}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize={11}
                    fontWeight={600}
                  >
                    {(d.free + d.paid).toLocaleString()} signups
                  </text>
                  <text
                    x={Math.min(Math.max(cx, 52), W - 52)}
                    y={Math.max(baseline - freeH - paidH - 17, 33)}
                    textAnchor="middle"
                    fill="#cbd5e1"
                    fontSize={10}
                  >
                    {d.paid} paid · {d.free} free
                  </text>
                </g>
              )}
              {/* x label */}
              <text
                x={cx}
                y={H - 12}
                textAnchor="middle"
                className="fill-gray-400"
                fontSize={11}
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="mt-2 flex items-center justify-center gap-5">
        <span className="flex items-center gap-2 text-sm text-gray-600">
          <span className="w-3 h-3 rounded-sm bg-green-500" />
          Paid
        </span>
        <span className="flex items-center gap-2 text-sm text-gray-600">
          <span className="w-3 h-3 rounded-sm bg-amber-400" />
          Free
        </span>
      </div>
    </div>
  );
};

export default UserActivityChart;
