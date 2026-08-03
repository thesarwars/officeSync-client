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
import { Check, ListFilter } from "lucide-react";
import type { BackOfficeEventTypeCount } from "@/lib/api/backofficeApi";
import { MAX_EVENT_TYPE_FILTERS } from "./eventFormatting";

interface EventTypeFilterDropdownProps {
  /** Real event types with their counts, from `GET …/events/event-types`. */
  options: readonly BackOfficeEventTypeCount[];
  isLoading: boolean;
  /**
   * The catalogue read failed. Kept distinct from "loaded and empty": showing an empty menu
   * on a failure tells the operator the platform has recorded no event types at all, which
   * is a claim about the product made on the strength of a network error.
   */
  isError: boolean;
  /** Currently applied types, straight from the URL. */
  selected: readonly string[];
  onChange: (next: string[]) => void;
}

/**
 * The event-type filter — **multi-select**, which is why it is not `shared/FilterDropdown`.
 *
 * `FilterDropdown` is single-select (one status, or one plan from a submenu) and closes on
 * pick; making it do both would mean two mutually exclusive selection models in one control.
 * Everything it *does* share is shared: the same `@floating-ui/react` popover chrome, the
 * same trigger button styling, the same option-row markup and the same "Clear filter" row.
 * No new dropdown dependency.
 *
 * The story's technical note suggests extending `UserFilterDropdown`; that component no
 * longer exists — STORY-034 generalised it into `shared/FilterDropdown`.
 */
const EventTypeFilterDropdown = ({
  options,
  isLoading,
  isError,
  selected,
  onChange,
}: EventTypeFilterDropdownProps) => {
  const [open, setOpen] = useState(false);

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: "bottom-start",
    middleware: [offset(8), flip({ padding: 8 }), shift({ padding: 8 })],
    whileElementsMounted: autoUpdate,
  });
  const { setReference, setFloating } = refs;

  const click = useClick(context);
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: "menu" });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    click,
    dismiss,
    role,
  ]);

  const selectedSet = new Set(selected);

  /**
   * A selected type the catalogue does not list — a shared link, or a type that has aged out
   * of the recorded window since the link was made. It is still narrowing the feed, so it
   * gets its own row at the top with no count rather than disappearing from the menu while
   * silently filtering the table.
   */
  const knownTypes = new Set(options.map((option) => option.eventType));
  const orphanedTypes = selected.filter((type) => !knownTypes.has(type));

  // The backend rejects the whole request past this many values rather than trimming it, so
  // the control refuses the extra selection with a visible reason. Letting it through would
  // 400 the feed and render "check that the back-office API is reachable" — blaming the
  // network for a filter the operator just built here.
  const atSelectionLimit = selected.length >= MAX_EVENT_TYPE_FILTERS;

  const toggle = (eventType: string) => {
    const isRemoving = selectedSet.has(eventType);
    if (!isRemoving && atSelectionLimit) return;
    const next = isRemoving
      ? selected.filter((type) => type !== eventType)
      : [...selected, eventType];
    // Sorted so two operators who pick the same set in a different order produce the same
    // URL — and the same RTK Query cache key, which is built by serializing the args.
    onChange([...next].sort());
  };

  const buttonLabel =
    selected.length === 0
      ? "All event types"
      : selected.length === 1
        ? selected[0]
        : `${selected.length} event types`;

  const optionRow = (
    eventType: string,
    count: number | null,
    isSelected: boolean,
  ) => (
    <button
      key={eventType}
      type="button"
      role="menuitemcheckbox"
      aria-checked={isSelected}
      // Unselected rows go disabled once the cap is reached, so the limit is visible before
      // the click rather than discovered as a failed feed afterwards.
      disabled={!isSelected && atSelectionLimit}
      // The popover deliberately stays open — this is a multi-select, and closing after every
      // pick would make selecting three types a three-round-trip chore.
      onClick={() => toggle(eventType)}
      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md text-sm text-left transition-colors ${
        !isSelected && atSelectionLimit
          ? "text-gray-300 cursor-not-allowed"
          : isSelected
            ? "bg-blue-50 text-blue-600 cursor-pointer"
            : "text-gray-700 hover:bg-gray-50 cursor-pointer"
      }`}
    >
      <span className="truncate font-mono text-xs" title={eventType}>
        {eventType}
      </span>
      <span className="flex items-center gap-2 shrink-0">
        {count !== null && (
          <span className="text-xs text-gray-400">
            {count.toLocaleString()}
          </span>
        )}
        {isSelected && <Check aria-hidden="true" size={16} />}
      </span>
    </button>
  );

  return (
    <>
      <button
        ref={setReference}
        {...getReferenceProps()}
        type="button"
        // Without this the button announces as just "invoice.payment_failed" — the current
        // value with no indication that it is the control that sets it.
        aria-label={`Filter by event type — ${buttonLabel}`}
        className={`h-10 px-3.5 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 border transition-colors cursor-pointer ${
          open || selected.length > 0
            ? "bg-blue-50 border-blue-200 text-blue-600"
            : "bg-gray-100 border-gray-200 text-gray-950 hover:bg-gray-50"
        }`}
      >
        <ListFilter aria-hidden="true" className="w-4 h-4" />
        <span className="max-w-[14rem] truncate">{buttonLabel}</span>
      </button>

      {open && (
        <FloatingPortal>
          <div
            ref={setFloating}
            style={floatingStyles}
            {...getFloatingProps()}
            className="z-[120]"
          >
            <div className="w-80 bg-white rounded-xl border border-gray-200 shadow-lg p-2 animate-in fade-in zoom-in duration-150">
              <p className="px-3 pt-1 pb-1 text-xs font-semibold uppercase tracking-wide text-gray-400">
                Event type
              </p>

              <div className="flex flex-col max-h-72 overflow-y-auto">
                {isLoading ? (
                  <p className="px-3 py-2 text-sm text-gray-400">
                    Loading event types…
                  </p>
                ) : isError ? (
                  <p className="px-3 py-2 text-sm text-amber-700">
                    The event-type list could not be loaded, so filtering by type
                    is unavailable. This is a failed request, not an empty list.
                  </p>
                ) : options.length === 0 && orphanedTypes.length === 0 ? (
                  <p className="px-3 py-2 text-sm text-gray-400">
                    No event types have been recorded yet.
                  </p>
                ) : (
                  <>
                    {orphanedTypes.map((eventType) =>
                      optionRow(eventType, null, true),
                    )}
                    {options.map((option) =>
                      optionRow(
                        option.eventType,
                        option.count,
                        selectedSet.has(option.eventType),
                      ),
                    )}
                  </>
                )}
              </div>

              {atSelectionLimit && (
                <p className="mt-2 px-3 py-2 rounded-md bg-amber-50 text-xs text-amber-700">
                  {MAX_EVENT_TYPE_FILTERS} event types is the most one request
                  can carry. Clear one to choose another.
                </p>
              )}

              {selected.length > 0 && (
                <>
                  <div className="my-2 border-t border-gray-100" />
                  <button
                    type="button"
                    onClick={() => onChange([])}
                    className="w-full px-3 py-2 rounded-md text-sm font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors text-left cursor-pointer"
                  >
                    Clear event types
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

export default EventTypeFilterDropdown;
