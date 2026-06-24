import React from "react";
import { InvoiceStatus } from "./types";
import { STATUS_CONFIG } from "./statusConfig";

interface StatusBadgeProps {
  status: InvoiceStatus;
}

const StatusBadge = ({ status }: StatusBadgeProps) => {
  const config = STATUS_CONFIG[status];

  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-medium ${config.text}`}>
      <span
        className="w-2 h-2 rounded-full shrink-0"
        style={{ backgroundColor: config.dot }}
      />
      {config.label}
    </span>
  );
};

export default StatusBadge;
