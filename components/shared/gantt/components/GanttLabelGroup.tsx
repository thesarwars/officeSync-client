import React, { memo, useMemo, useEffect, useRef, useContext } from "react";
import { GanttLabelItem, GanttTooltipTarget } from "../types";
import { normalizeDate, COLUMN_WIDTH } from "../hooks/useGanttTimeline";
import { getLibraryIcon } from "../../Icons/libraryIcons";
import { GanttScrollContext, GanttScrollState } from "../context/GanttScrollContext";

interface GanttLabelGroupProps {
  labels: GanttLabelItem[];
  startTimestamp: number;
  onHoverStart?: (target: GanttTooltipTarget, rect: DOMRect) => void;
  onHoverEnd?: () => void;
  onClick?: (target: GanttTooltipTarget) => void;
  rootParentId: string;
}

const MAX_VISIBLE_ICONS = 3;
// Extra pixels outside viewport to keep rendered (avoids pop-in during fast scroll)
const VIEWPORT_MARGIN = COLUMN_WIDTH * 3;

const GanttLabelGroup = ({
  labels,
  startTimestamp,
  onHoverStart,
  onHoverEnd,
  onClick,
  rootParentId,
}: GanttLabelGroupProps) => {
  // Map of left-position → DOM element for each label group
  const groupRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  // ─── FIX 4a: Expensive grouping runs ONLY when labels/startTimestamp change ──
  // scroll position is NOT a dependency here — this is the core win.
  const groups = useMemo(() => {
    const map = new Map<number, GanttLabelItem[]>();
    for (const label of labels) {
      const date = normalizeDate(label.activeFrom);
      if (!date) continue;
      const ts = date.getTime();
      if (!map.has(ts)) map.set(ts, []);
      map.get(ts)!.push(label);
    }
    return Array.from(map.entries()).map(([ts, items]) => {
      const diffDays = Math.round((ts - startTimestamp) / 86400000);
      const left = diffDays * COLUMN_WIDTH;
      return { ts, left, items };
    });
  }, [labels, startTimestamp]);

  // ─── FIX 4b: DOM-based visibility — same pattern as GanttTaskRow drag ───────
  // subscribe() gives us a listener. Inside the listener we write el.style.display
  // directly — React never knows this happened → ZERO React re-renders on scroll.
  const scrollCtx = useContext(GanttScrollContext);
  useEffect(() => {
    if (!scrollCtx) return;

    const applyVisibility = ({ scrollLeft, viewportWidth }: GanttScrollState) => {
      const minX = scrollLeft - VIEWPORT_MARGIN;
      const maxX = scrollLeft + viewportWidth + VIEWPORT_MARGIN;
      groupRefs.current.forEach((el, left) => {
        // Direct DOM write — bypasses React render cycle entirely
        el.style.display = (left >= minX && left <= maxX) ? "" : "none";
      });
    };

    // Apply immediately with initial state
    applyVisibility(scrollCtx.getState());
    // Subscribe to future scroll updates
    return scrollCtx.subscribe(applyVisibility);
  }, [scrollCtx, groups]); // re-subscribe when groups change (new labels/startTimestamp)

  if (groups.length === 0) return null;

  return (
    <>
      {/* Render ALL groups — visibility toggled via DOM (el.style.display), not JSX filter */}
      {groups.map((group) => {
        const { ts, left, items } = group;
        const extraCount = items.length > MAX_VISIBLE_ICONS ? items.length - MAX_VISIBLE_ICONS : 0;
        const visibleItems = items.slice(0, MAX_VISIBLE_ICONS);

        const handleInteraction = (e: React.MouseEvent, type: "hover" | "click") => {
          e.stopPropagation();
          const target: GanttTooltipTarget = {
            kind: "labelGroup",
            items: items,
            date: ts,
            rootParentId,
          };
          const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
          if (type === "hover") onHoverStart?.(target, rect);
          else onClick?.(target);
        };

        return (
          <div
            key={ts}
            ref={(el) => {
              // Register/unregister DOM node in the map keyed by left position
              if (el) groupRefs.current.set(left, el);
              else groupRefs.current.delete(left);
            }}
            className="absolute top-1/2 -translate-y-1/2 flex items-center gap-[2px] cursor-pointer group/label-group z-30"
            style={{ left: `${left}px` }}
            onMouseEnter={(e) => handleInteraction(e, "hover")}
            onMouseLeave={() => onHoverEnd?.()}
            onClick={(e) => handleInteraction(e, "click")}
          >
            <div className="flex -space-x-[15px]">
              {visibleItems.map((item, idx) => {
                const IconComponent = getLibraryIcon(item.icon || "");
                return (
                  <div
                    key={`${item.id}-${item.eventId}`}
                    className="w-5 h-5 rounded-full border-2 border-white flex items-center justify-center shadow-sm transition-transform group-hover/label-group:scale-110 overflow-hidden"
                    style={{
                      backgroundColor: item.color || "#94a3b8",
                      zIndex: 10 - idx,
                    }}
                    title={item.name}
                  >
                    {IconComponent ? (
                      React.createElement(IconComponent, { className: "w-[12px] h-[12px]", color: "white" })
                    ) : (
                      <span className="text-[9px] text-white font-bold">{item.name.substring(0, 1).toUpperCase()}</span>
                    )}
                  </div>
                );
              })}
            </div>

            {extraCount > 0 && (
              <div className="h-5 px-1.5 rounded-full bg-slate-600 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white shadow-sm -ml-[14px] z-20">
                +{extraCount}
              </div>
            )}

            <div className="absolute top-[10px] left-[10px] w-px h-[24px] bg-gray-300 opacity-0 group-hover/label-group:opacity-100 pointer-events-none transition-opacity" />
          </div>
        );
      })}
    </>
  );
};

export default memo(GanttLabelGroup);
