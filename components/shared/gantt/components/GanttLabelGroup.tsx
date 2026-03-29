import React, { memo, useMemo } from "react";
import { GanttLabelItem, GanttTooltipTarget } from "../types";
import { normalizeDate } from "../hooks/useGanttTimeline";
import { getLibraryIcon } from "../../Icons/libraryIcons";

interface GanttLabelGroupProps {
  labels: GanttLabelItem[];
  startTimestamp: number;
  scrollLeft: number;
  viewportWidth: number;
  onHoverStart?: (target: GanttTooltipTarget, rect: DOMRect) => void;
  onHoverEnd?: () => void;
  onClick?: (target: GanttTooltipTarget) => void;
}

const MAX_VISIBLE_ICONS = 3;
const VIEWPORT_MARGIN = 200; // Pixels outside viewport to render

const GanttLabelGroup = ({
  labels,
  startTimestamp,
  scrollLeft,
  viewportWidth,
  onHoverStart,
  onHoverEnd,
  onClick,
}: GanttLabelGroupProps) => {
  // 1. Group labels by date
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
      // Direct coordinate calculation to avoid stale closure issues
      const diffDays = Math.round((ts - startTimestamp) / 86400000); // 86400000 = MS_PER_DAY
      const left = diffDays * 44; // 44 = COLUMN_WIDTH
      
      return {
        ts,
        left,
        items,
      };
    });
  }, [labels, startTimestamp]);

  // 2. Virtualization: Filter groups visible in the current viewport
  const visibleGroups = useMemo(() => {
    const minX = scrollLeft - VIEWPORT_MARGIN;
    const maxX = scrollLeft + viewportWidth + VIEWPORT_MARGIN;
    return groups.filter((g) => g.left >= minX && g.left <= maxX);
  }, [groups, scrollLeft, viewportWidth]);

  if (visibleGroups.length === 0) return null;

  return (
    <>
      {visibleGroups.map((group) => {
        const { ts, left, items } = group;
        const extraCount = items.length > MAX_VISIBLE_ICONS ? items.length - MAX_VISIBLE_ICONS : 0;
        const visibleItems = items.slice(0, MAX_VISIBLE_ICONS);

        const handleInteraction = (e: React.MouseEvent, type: 'hover' | 'click') => {
          e.stopPropagation();
          const target: GanttTooltipTarget = {
            kind: "labelGroup",
            items: items,
            date: ts,
          };
          const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();

          if (type === 'hover') onHoverStart?.(target, rect);
          else onClick?.(target);
        };

        return (
          <div
            key={ts}
            className="absolute top-1/2 -translate-y-1/2 flex items-center gap-[2px] cursor-pointer group/label-group z-30"
            style={{ left: `${left}px` }}
            onMouseEnter={(e) => handleInteraction(e, 'hover')}
            onMouseLeave={() => onHoverEnd?.()}
            onClick={(e) => handleInteraction(e, 'click')}
          >
            {/* The "Icons" — High overlap to fit in 44px */}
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

            {/* Overflow Badge — Precise overlap to avoid column bleed */}
            {extraCount > 0 && (
              <div className="h-5 px-1.5 rounded-full bg-slate-600 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white shadow-sm -ml-[14px] z-20">
                +{extraCount}
              </div>
            )}
            
            {/* Vertical Guide Line (Subtle) */}
            {/* Vertical Guide Line (Subtle) — Centered relative to group */}
            <div className="absolute top-[10px] left-[10px] w-px h-[24px] bg-gray-300 opacity-0 group-hover/label-group:opacity-100 pointer-events-none transition-opacity" />
          </div>
        );
      })}
    </>
  );
};

export default memo(GanttLabelGroup);
