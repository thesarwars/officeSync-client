"use client";

import React from "react";
import { TriangleAlert } from "lucide-react";

interface QueryErrorStateProps {
  title: string;
  description: string;
  onRetry: () => void;
}

/**
 * The panel a failed back-office read renders *instead of* its table or card strip.
 *
 * A request that failed must never fall through to the empty state: "No organizations match
 * these filters" and "the API is down" look identical to an operator, and one of them is a
 * platform-wide claim they would act on.
 */
const QueryErrorState = ({
  title,
  description,
  onRetry,
}: QueryErrorStateProps) => (
  <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
    <TriangleAlert className="w-6 h-6 text-red-500" />
    <p className="text-sm font-medium text-gray-900">{title}</p>
    <p className="max-w-sm text-sm text-gray-500">{description}</p>
    <button
      type="button"
      onClick={onRetry}
      className="mt-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors cursor-pointer"
    >
      Retry
    </button>
  </div>
);

export default QueryErrorState;
