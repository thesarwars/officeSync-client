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

export interface FilterOption<T extends string = string> {
  value: T;
  label: string;
}

export interface FilterSelection<T extends string> {
  status: T;
  /** When set, overrides the status filter and narrows by plan code instead. */
  planCode: string | null;
}

interface FilterDropdownProps<T extends string> {
  /**
   * The status value that means "no narrowing". Drives the default button label and the
   * "Clear filter" affordance, so a screen with a different status vocabulary does not have
   * to hardcode `"all"` here.
   */
  allValue: T;
  statusOptions: readonly FilterOption<T>[];
  /**
   * Real plan codes from the API, not a fixture list. The submenu is hidden when this is
   * empty *and* the read succeeded: an operator clicking "Plans" and finding nothing there
   * would read it as a platform with no plans, rather than as a catalogue that has not
   * loaded.
   */
  planOptions: readonly FilterOption[];
  isPlanOptionsLoading?: boolean;
  /**
   * The catalogue read failed. Kept distinct from "loaded and empty" because hiding the row
   * on a failure tells the operator the platform has no plan filter — a claim about the
   * product, made on the strength of a network error.
   */
  planOptionsError?: boolean;
  selection: FilterSelection<T>;
  onChange: (next: FilterSelection<T>) => void;
}

/**
 * The back-office status/plan filter control, generic over the status vocabulary so
 * `/backOffice/users` (all · free · paid) and `/backOffice/subscriptions` (the six
 * `BackOfficeSubscriptionStatus` values) share one popover instead of two drifting copies.
 * Chrome, submenu behaviour and option rows are unchanged from the `UserFilterDropdown` this
 * replaces.
 */
function FilterDropdown<T extends string>({
  allValue,
  statusOptions,
  planOptions,
  isPlanOptionsLoading = false,
  planOptionsError = false,
  selection,
  onChange,
}: FilterDropdownProps<T>) {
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

  const selectedPlan = selection.planCode
    ? planOptions.find((p) => p.value === selection.planCode)
    : null;

  // A plan code with no matching option (a deep link, or a plan retired since) still has to
  // label the button honestly — falling back to "All" would claim the list is unfiltered.
  const buttonLabel = selection.planCode
    ? (selectedPlan?.label ?? selection.planCode)
    : (statusOptions.find((o) => o.value === selection.status)?.label ?? "All");

  const isFiltered =
    selection.planCode !== null || selection.status !== allValue;

  const handleStatus = (status: T) => {
    onChange({ status, planCode: null });
    setOpen(false);
    setPlansOpen(false);
  };

  const handlePlan = (planCode: string) => {
    onChange({ status: allValue, planCode });
    setOpen(false);
    setPlansOpen(false);
  };

  const optionRow = (label: string, selected: boolean, onClick: () => void) => (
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

  const showPlansRow =
    isPlanOptionsLoading || planOptionsError || planOptions.length > 0;

  return (
    <>
      <button
        ref={setReference}
        {...getReferenceProps()}
        type="button"
        // Without this the button announces as just "Pro" or "Past due" — the current value
        // with no indication that it is the control that sets it.
        aria-label={`Filter — ${buttonLabel}`}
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
                {statusOptions.map((option) =>
                  optionRow(
                    option.label,
                    selection.planCode === null &&
                      selection.status === option.value,
                    () => handleStatus(option.value),
                  ),
                )}
              </div>

              {showPlansRow && (
                <>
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
                          {isPlanOptionsLoading ? (
                            <p className="px-3 py-2 text-sm text-gray-400">
                              Loading plans…
                            </p>
                          ) : planOptionsError ? (
                            <p className="px-3 py-2 text-sm text-amber-700">
                              The plan list could not be loaded, so filtering by
                              plan is unavailable. This is a failed request, not
                              an empty catalogue.
                            </p>
                          ) : (
                            planOptions.map((option) =>
                              optionRow(
                                option.label,
                                selection.planCode === option.value,
                                () => handlePlan(option.value),
                              ),
                            )
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}

              {isFiltered && (
                <>
                  <div className="my-2 border-t border-gray-100" />
                  <button
                    type="button"
                    onClick={() => handleStatus(allValue)}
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
}

export default FilterDropdown;
