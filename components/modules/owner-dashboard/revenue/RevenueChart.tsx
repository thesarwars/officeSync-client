"use client";

import React, { useState } from "react";
import { RevenuePoint } from "../types";

interface RevenueChartProps {
  data: RevenuePoint[];
}

const W = 760;
const H = 280;
const PAD = { top: 20, right: 20, bottom: 36, left: 56 };

const formatAxis = (value: number) =>
  value >= 1000 ? `$${Math.round(value / 1000)}k` : `$${value}`;

const RevenueChart = ({ data }: RevenueChartProps) => {
  const [active, setActive] = useState<number | null>(null);

  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const max = Math.max(...data.map((d) => d.revenue));
  // Round the top of the scale up to a "nice" number.
  const niceMax = Math.ceil(max / 10000) * 10000;

  const x = (i: number) =>
    PAD.left + (data.length === 1 ? 0 : (innerW * i) / (data.length - 1));
  const y = (value: number) =>
    PAD.top + innerH - (value / niceMax) * innerH;

  const linePoints = data.map((d, i) => `${x(i)},${y(d.revenue)}`).join(" ");
  const areaPath =
    `M ${x(0)},${y(data[0].revenue)} ` +
    data.map((d, i) => `L ${x(i)},${y(d.revenue)}`).join(" ") +
    ` L ${x(data.length - 1)},${PAD.top + innerH} L ${x(0)},${PAD.top + innerH} Z`;

  const gridLines = [0, 0.25, 0.5, 0.75, 1];

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-auto"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Revenue over the last 12 months"
    >
      <defs>
        <linearGradient id="revenueArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2563eb" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Horizontal gridlines + y labels */}
      {gridLines.map((ratio) => {
        const gy = PAD.top + innerH - ratio * innerH;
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
              {formatAxis(niceMax * ratio)}
            </text>
          </g>
        );
      })}

      {/* Area + line */}
      <path d={areaPath} fill="url(#revenueArea)" />
      <polyline
        points={linePoints}
        fill="none"
        stroke="#2563eb"
        strokeWidth={2.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Points + hover targets */}
      {data.map((d, i) => (
        <g key={d.label}>
          <circle
            cx={x(i)}
            cy={y(d.revenue)}
            r={active === i ? 5 : 3.5}
            fill="#ffffff"
            stroke="#2563eb"
            strokeWidth={2}
          />
          {active === i && (
            <g>
              <rect
                x={Math.min(Math.max(x(i) - 42, 0), W - 84)}
                y={Math.max(y(d.revenue) - 38, 0)}
                width={84}
                height={26}
                rx={6}
                fill="#0f172a"
              />
              <text
                x={Math.min(Math.max(x(i), 42), W - 42)}
                y={Math.max(y(d.revenue) - 20, 18)}
                textAnchor="middle"
                fill="#ffffff"
                fontSize={12}
                fontWeight={600}
              >
                {formatAxis(d.revenue)}
              </text>
            </g>
          )}
          {/* Invisible wide hit area for hover */}
          <rect
            x={x(i) - innerW / (data.length * 2)}
            y={PAD.top}
            width={innerW / data.length}
            height={innerH}
            fill="transparent"
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
          />
          {/* X axis label */}
          <text
            x={x(i)}
            y={H - 12}
            textAnchor="middle"
            className="fill-gray-400"
            fontSize={11}
          >
            {d.label}
          </text>
        </g>
      ))}
    </svg>
  );
};

export default RevenueChart;
