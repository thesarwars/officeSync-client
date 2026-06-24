"use client";

import React, { useState } from "react";
import {
  useFloating,
  offset,
  flip,
  shift,
  autoUpdate,
  useClick,
  useDismiss,
  useRole,
  useInteractions,
  FloatingPortal,
} from "@floating-ui/react";
import { SlidersHorizontal, Check } from "lucide-react";
import { InvoiceFilters } from "./types";
import { statusFilterOptions, planFilterOptions } from "./mockData";

interface InvoiceFilterDropdownProps {
  filters: InvoiceFilters;
  onChange: (filters: InvoiceFilters) => void;
}

const InvoiceFilterDropdown = ({ filters, onChange }: InvoiceFilterDropdownProps) => {
  const [open, setOpen] = useState(false);

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: "bottom-end",
    middleware: [offset(8), flip({ padding: 8 }), shift({ padding: 8 })],
    whileElementsMounted: autoUpdate,
  });

  // Callback refs from floating-ui; pull them out as plain functions so they
  // are not accessed as `refs.*` members inside JSX during render.
  const { setReference, setFloating } = refs;

  const click = useClick(context);
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: "menu" });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    click,
    dismiss,
    role,
  ]);

  const activeCount =
    (filters.status !== "all" ? 1 : 0) + (filters.planId !== "all" ? 1 : 0);

  const renderOption = (
    label: string,
    selected: boolean,
    onClick: () => void,
  ) => (
    <button
      key={label}
      type="button"
      onClick={onClick}
      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md text-sm text-left transition-colors ${
        selected ? "bg-blue-50 text-blue-600" : "text-gray-700 hover:bg-gray-50"
      }`}
    >
      <span className="truncate">{label}</span>
      {selected && <Check size={16} className="shrink-0" />}
    </button>
  );

  return (
    <>
      <button
        ref={setReference}
        {...getReferenceProps()}
        type="button"
        className={`h-10 px-3.5 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 border transition-colors cursor-pointer ${
          open || activeCount > 0
            ? "bg-blue-50 border-blue-200 text-blue-600"
            : "bg-gray-100 border-gray-200 text-gray-950 hover:bg-gray-50"
        }`}
      >
        <SlidersHorizontal className="w-4 h-4" />
        <span>Filter</span>
        {activeCount > 0 && (
          <span className="ml-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-blue-600 text-white text-[11px] font-semibold">
            {activeCount}
          </span>
        )}
      </button>

      {open && (
        <FloatingPortal>
          {/* Outer element owns floating-ui's positioning transform. */}
          <div
            ref={setFloating}
            style={floatingStyles}
            {...getFloatingProps()}
            className="z-[120]"
          >
            {/* Inner element owns the entrance animation (its own transform). */}
            <div className="w-60 bg-white rounded-xl border border-gray-200 shadow-lg p-2 animate-in fade-in zoom-in duration-150">
              <p className="px-3 pt-1 pb-1 text-xs font-semibold uppercase tracking-wide text-gray-400">
                Status
              </p>
              <div className="flex flex-col">
                {statusFilterOptions.map((option) =>
                  renderOption(option.label, filters.status === option.value, () =>
                    onChange({ ...filters, status: option.value }),
                  ),
                )}
              </div>

              <div className="my-2 border-t border-gray-100" />

              <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-gray-400">
                Plan
              </p>
              <div className="flex flex-col">
                {planFilterOptions.map((option) =>
                  renderOption(option.label, filters.planId === option.value, () =>
                    onChange({ ...filters, planId: option.value }),
                  ),
                )}
              </div>

              {activeCount > 0 && (
                <>
                  <div className="my-2 border-t border-gray-100" />
                  <button
                    type="button"
                    onClick={() => onChange({ status: "all", planId: "all" })}
                    className="w-full px-3 py-2 rounded-md text-sm font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors text-left"
                  >
                    Clear all filters
                  </button>
                </>
              )}
            </div>
          </div>
        </FloatingPortal>
      )}
    </>
  );
};

export default InvoiceFilterDropdown;
