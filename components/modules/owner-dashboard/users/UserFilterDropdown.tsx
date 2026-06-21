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
import { SlidersHorizontal, Check, ChevronRight } from "lucide-react";
import { UserStatusFilter } from "../types";
import { planOptions } from "../data/mockPlans";

export interface UserFilters {
  status: UserStatusFilter;
  /** When set, overrides the status filter and filters by plan id. */
  planId: string | null;
}

interface UserFilterDropdownProps {
  filters: UserFilters;
  onChange: (filters: UserFilters) => void;
}

const STATUS_OPTIONS: { value: UserStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "free", label: "Free" },
  { value: "paid", label: "Paid" },
];

const UserFilterDropdown = ({ filters, onChange }: UserFilterDropdownProps) => {
  const [open, setOpen] = useState(false);
  const [plansOpen, setPlansOpen] = useState(false);

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: (next) => {
      setOpen(next);
      if (!next) setPlansOpen(false);
    },
    placement: "bottom-end",
    middleware: [offset(8), flip({ padding: 8 }), shift({ padding: 8 })],
    whileElementsMounted: autoUpdate,
  });
  const { setReference, setFloating } = refs;

  // Submenu (plan names) anchored to the "Plans" row.
  const submenu = useFloating({
    open: plansOpen,
    onOpenChange: setPlansOpen,
    placement: "right-start",
    middleware: [offset(6), flip({ padding: 8 }), shift({ padding: 8 })],
    whileElementsMounted: autoUpdate,
  });
  // Pull the callback refs out so they are not accessed as `refs.*` in render.
  const { setReference: setSubReference, setFloating: setSubFloating } =
    submenu.refs;
  const submenuStyles = submenu.floatingStyles;

  const click = useClick(context);
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: "menu" });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    click,
    dismiss,
    role,
  ]);

  const selectedPlan = filters.planId
    ? planOptions.find((p) => p.value === filters.planId)
    : null;

  const buttonLabel = selectedPlan
    ? selectedPlan.label
    : STATUS_OPTIONS.find((o) => o.value === filters.status)?.label ?? "All";

  const isFiltered = filters.planId !== null || filters.status !== "all";

  const handleStatus = (status: UserStatusFilter) => {
    onChange({ status, planId: null });
    setOpen(false);
    setPlansOpen(false);
  };

  const handlePlan = (planId: string) => {
    onChange({ status: "all", planId });
    setOpen(false);
    setPlansOpen(false);
  };

  const optionRow = (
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
          open || isFiltered
            ? "bg-blue-50 border-blue-200 text-blue-600"
            : "bg-gray-100 border-gray-200 text-gray-950 hover:bg-gray-50"
        }`}
      >
        <SlidersHorizontal className="w-4 h-4" />
        <span className="whitespace-nowrap">{buttonLabel}</span>
      </button>

      {open && (
        <FloatingPortal>
          <div
            ref={setFloating}
            style={floatingStyles}
            {...getFloatingProps()}
            className="z-[120]"
          >
            <div className="w-56 bg-white rounded-xl border border-gray-200 shadow-lg p-2 animate-in fade-in zoom-in duration-150">
              <p className="px-3 pt-1 pb-1 text-xs font-semibold uppercase tracking-wide text-gray-400">
                Status
              </p>
              <div className="flex flex-col">
                {STATUS_OPTIONS.map((option) =>
                  optionRow(
                    option.label,
                    filters.planId === null && filters.status === option.value,
                    () => handleStatus(option.value),
                  ),
                )}
              </div>

              <div className="my-2 border-t border-gray-100" />

              {/* Plans (opens nested submenu on hover / click) */}
              <div
                onMouseEnter={() => setPlansOpen(true)}
                onMouseLeave={() => setPlansOpen(false)}
              >
                <button
                  ref={setSubReference}
                  type="button"
                  onClick={() => setPlansOpen((prev) => !prev)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md text-sm text-left transition-colors ${
                    selectedPlan || plansOpen
                      ? "bg-blue-50 text-blue-600"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <span className="truncate">Plans</span>
                  <ChevronRight size={16} className="shrink-0" />
                </button>

                {plansOpen && (
                  <div
                    ref={setSubFloating}
                    style={submenuStyles}
                    className="z-[121]"
                  >
                    <div className="w-52 bg-white rounded-xl border border-gray-200 shadow-lg p-2 animate-in fade-in zoom-in duration-150 max-h-72 overflow-y-auto">
                      <p className="px-3 pt-1 pb-1 text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Filter by plan
                      </p>
                      {planOptions.map((option) =>
                        optionRow(
                          option.label,
                          filters.planId === option.value,
                          () => handlePlan(option.value),
                        ),
                      )}
                    </div>
                  </div>
                )}
              </div>

              {isFiltered && (
                <>
                  <div className="my-2 border-t border-gray-100" />
                  <button
                    type="button"
                    onClick={() => handleStatus("all")}
                    className="w-full px-3 py-2 rounded-md text-sm font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors text-left"
                  >
                    Clear filter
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

export default UserFilterDropdown;
