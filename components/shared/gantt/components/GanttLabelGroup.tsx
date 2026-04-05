import React, { memo, useMemo, useEffect, useRef, useContext } from "react";
import { GanttLabelItem, GanttTooltipTarget } from "../types";
import { COLUMN_WIDTH } from "../hooks/useGanttTimeline";
import { getLibraryIcon } from "../../Icons/libraryIcons";
import { GanttScrollContext, GanttScrollState } from "../context/GanttScrollContext";

interface GanttLabelGroupProps {
  items: GanttLabelItem[];
  getPosition: (date: number) => number;
  onHoverStart?: (target: GanttTooltipTarget, rect: DOMRect) => void;
  onHoverEnd?: () => void;
  onClick?: (target: GanttTooltipTarget) => void;
  onMouseDown?: (e: React.MouseEvent, type: "move" | "resize-start" | "resize-end") => void;
  rootParentId: string;
  rowId: string;
  parentId?: string;
  rowType: 'project' | 'task' | 'subtask' | 'loading';
}

const MAX_VISIBLE_ICONS = 3;
// Extra pixels outside viewport to keep rendered (avoids pop-in during fast scroll)
const VIEWPORT_MARGIN = COLUMN_WIDTH * 3;

/**
 * GanttLabelGroup
 * 
 * Optimized for 60fps scrolling:
 * 1. Groups labels by timestamp and calculates left coordinates once via useMemo.
 * 2. Uses a scroll context subscriber to toggle visibility (display: none) via direct DOM manipulation.
 * 3. Bypasses React re-renders during horizontal scroll events.
 */
const GanttLabelGroup = ({
  items,
  getPosition,
  onHoverStart,
  onHoverEnd,
  onClick,
  onMouseDown,
  rootParentId,
  rowId,
  parentId,
  rowType,
}: GanttLabelGroupProps) => {
  // Map of timestamp → DOM element for each label group
  const groupRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  // Expensive grouping logic runs ONLY when labels change
  const groups = useMemo(() => {
    const map = new Map<number, GanttLabelItem[]>();
    for (const label of items) {
      const ts = label.activeFrom;
      if (!ts) continue;
      if (!map.has(ts)) map.set(ts, []);
      map.get(ts)!.push(label);
    }
    return Array.from(map.entries()).map(([ts, items]) => {
      const left = getPosition(ts);
      return { ts, left, items };
    });
  }, [items, getPosition]);

  // DOM-based visibility (Bypasses React render cycle entirely during scroll)
  const scrollCtx = useContext(GanttScrollContext);
  useEffect(() => {
    if (!scrollCtx) return;

    const applyVisibility = ({ scrollLeft, viewportWidth }: GanttScrollState) => {
      const minX = scrollLeft - VIEWPORT_MARGIN;
      const maxX = scrollLeft + viewportWidth + VIEWPORT_MARGIN;
      groupRefs.current.forEach((el, ts) => {
        const left = getPosition(ts);
        el.style.display = (left >= minX && left <= maxX) ? "" : "none";
      });
    };

    applyVisibility(scrollCtx.getState());
    return scrollCtx.subscribe(applyVisibility);
  }, [scrollCtx, groups, getPosition]);

  if (groups.length === 0) return null;

  return (
    <>
      {groups.map((group) => {
        const { ts, left, items: labelItems } = group;
        const extraCount = labelItems.length > MAX_VISIBLE_ICONS ? labelItems.length - MAX_VISIBLE_ICONS : 0;
        const visibleItems = labelItems.slice(0, MAX_VISIBLE_ICONS);

        const handleInteraction = (e: React.MouseEvent, type: "hover" | "click") => {
          e.stopPropagation();
          const target: GanttTooltipTarget = {
            kind: "labelGroup",
            items: labelItems,
            date: ts,
            rootParentId,
            parentId,
            rowId,
            rowType,
          };
          const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
          if (type === "hover") onHoverStart?.(target, rect);
          else onClick?.(target);
        };

        return (
          <div
            key={ts}
            ref={(el) => {
              if (el) groupRefs.current.set(ts, el);
              else groupRefs.current.delete(ts);
            }}
            className="absolute top-1/2 -translate-y-1/2 flex items-center gap-[2px] cursor-pointer group/label-group z-30"
            style={{ left: `${left}px` }}
            onMouseDown={(e) => onMouseDown?.(e, "move")}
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
