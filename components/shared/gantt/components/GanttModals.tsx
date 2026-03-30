import React, {
  useState,
  useRef,
  useCallback,
  useImperativeHandle,
  forwardRef,
} from "react";
import { createPortal } from "react-dom";
import { IoClose, IoTrashOutline, IoCalendarOutline, IoLayersOutline } from "react-icons/io5";
import { GanttTask, GanttData, GanttTooltipTarget, GanttLabelItem } from "../types";
import { getLibraryIcon } from "../../Icons/libraryIcons";
import { toast } from "sonner";

// Re-export as TooltipTarget for backward compatibility
export type TooltipTarget = GanttTooltipTarget;

// ─── Props / Ref interface ────────────────────────────────────────────────────

interface GanttModalsProps {
  onDeleteLabelEvent?: (data: {
    id: string;
    labelId: string;
    eventId: string;
  }) => Promise<void>;
  ganttData?: GanttData;
  formatFullDate: (date: string | number | Date | null | undefined) => string;
}

export interface GanttModalsRef {
  /** Desktop: show hover tooltip near the bar */
  showTooltip: (target: TooltipTarget, rect: DOMRect) => void;
  /** Desktop: hide hover tooltip */
  hideTooltip: () => void;
  /** Mobile: open overlay modal */
  openModal: (target: TooltipTarget) => void;
  /** Mobile: close overlay modal */
  closeModal: () => void;
  // Legacy convenience wrappers
  openTaskDetail: (task: GanttTask) => void;
}

// ─── Tooltip position helper ──────────────────────────────────────────────────

interface TooltipPos {
  x: number;
  y: number;
}

function calcTooltipPos(rect: DOMRect, isGroup = false): TooltipPos {
  const TIP_W = 280;
  const TIP_H = isGroup ? 100 : 150; // Group tooltip is shorter
  const OFFSET = 6;

  let x = rect.left + rect.width / 2 - TIP_W / 2;
  // prefer below, fallback above
  let y = rect.bottom + OFFSET;

  // clamp horizontal
  if (x < 8) x = 8;
  if (x + TIP_W > window.innerWidth - 8) x = window.innerWidth - TIP_W - 8;
  // if tooltip would overflow bottom, flip above
  if (y + TIP_H > window.innerHeight - 8) y = rect.top - TIP_H - OFFSET;

  return { x, y };
}

// ─── Tooltip Card (desktop) ───────────────────────────────────────────────────

const TooltipCard = React.memo(function TooltipCard({
  target,
  pos,
  formatFullDate,
  onMouseEnter,
  onMouseLeave,
  onDeleteLabel,
  deletingIds,
}: {
  target: TooltipTarget;
  pos: TooltipPos;
  formatFullDate: (d: string | number | Date | null | undefined) => string;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onDeleteLabel: (label: GanttLabelItem) => void;
  deletingIds: Set<string>;
}) {
  if (target.kind === "labelGroup") {
    return (
      <div
        className="fixed z-9999 pointer-events-auto"
        style={{ left: pos.x, top: pos.y, width: 300 }}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        {/* Invisible bridge to handle the 6px gap from trigger */}
        <div className="absolute -top-[12px] left-0 w-full h-[12px] bg-transparent" />
        
        <div className="bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 -translate-y-0.5 duration-150">
          <div className="h-1 w-full bg-slate-600" />
          <div className="px-4 py-3 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
             <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                  <IoLayersOutline className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Labels on {formatFullDate(target.date)}</p>
                  <p className="text-xs font-bold text-gray-900 leading-tight">
                    {target.items.length} Label{target.items.length > 1 ? 's' : ''}
                  </p>
                </div>
             </div>
          </div>
          
          <div className="p-2 space-y-1.5 overflow-y-auto max-h-[240px] scrollbar-thin">
            {target.items.map((label) => {
              const IconFn = label.icon ? getLibraryIcon(label.icon) : null;
              const isDeleting = deletingIds.has(label.eventId);
              return (
                <div key={label.eventId} className="flex items-center justify-between p-2 rounded-lg bg-gray-50 border border-transparent hover:border-gray-100 group">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div 
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-sm"
                      style={{ backgroundColor: label.color }}
                    >
                      {IconFn ? React.createElement(IconFn, { className: "w-5 h-5", color: "white" }) : (
                        <span className="text-[10px] font-bold text-white uppercase">{label.name.charAt(0)}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-gray-900 truncate">{label.name}</p>
                      <p className="text-[9px] text-gray-400 font-semibold">{formatFullDate(label.activeFrom)}</p>
                    </div>
                  </div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteLabel(label);
                    }}
                    disabled={isDeleting}
                    className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                  >
                    {isDeleting ? (
                      <div className="w-3.5 h-3.5 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin" />
                    ) : (
                      <IoTrashOutline className="w-4 h-4" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const { color, name } = target.task;

  return (
    <div
      className="fixed z-9999 pointer-events-none"
      style={{ left: pos.x, top: pos.y, width: 280 }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 -translate-y-0.5 duration-150">
        <div className="h-1 w-full" style={{ backgroundColor: color }} />
        <div className="px-4 pt-3 pb-2 flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-sm"
            style={{ backgroundColor: color }}
          >
            <div className="w-3 h-3 rounded-full bg-white shadow-sm" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Task</p>
            <p className="text-sm font-bold text-gray-900 leading-tight truncate">{name}</p>
          </div>
        </div>

        <div className="px-4 pb-3 space-y-2">
          <div className="bg-gray-50 rounded-lg p-2.5 space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-blue-100 flex items-center justify-center">
                <IoCalendarOutline className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Start Date</p>
                <p className="text-xs font-semibold text-gray-700">{formatFullDate(target.task.startTime)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-orange-100 flex items-center justify-center">
                <IoCalendarOutline className="w-4 h-4 text-orange-600" />
              </div>
              <div>
                <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">End Date</p>
                <p className="text-xs font-semibold text-gray-700">{formatFullDate(target.task.endTime)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

// ─── Overlay Modal (mobile or label list) ──────────────────────────────────────

const OverlayModal = React.memo(function OverlayModal({
  target,
  formatFullDate,
  onClose,
  onDeleteLabel,
  deletingIds,
}: {
  target: TooltipTarget;
  formatFullDate: (d: string | number | Date | null | undefined) => string;
  onClose: () => void;
  onDeleteLabel: (label: GanttLabelItem) => void;
  deletingIds: Set<string>;
}) {
  const isTask = target.kind === "task";


  return (
    <div
      className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px] animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden border border-gray-100 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
          <h3 className="text-lg font-bold text-gray-900">
            {isTask ? "Task Details" : `Labels for ${formatFullDate(target.date)}`}
          </h3>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-200 rounded-full transition-colors text-gray-500">
            <IoClose className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto max-h-[60vh]">
          {isTask ? (
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm" style={{ backgroundColor: target.task.color }}>
                  <div className="w-4 h-4 rounded-full bg-white shadow-sm" />
                </div>
                <div>
                  <p className="text-sm text-gray-400 font-medium">Task</p>
                  <p className="text-lg font-bold text-gray-900 leading-tight">{target.task.name}</p>
                </div>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                    <IoCalendarOutline className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Start Date</p>
                    <p className="text-sm font-semibold text-gray-700">{formatFullDate(target.task.startTime)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
                    <IoCalendarOutline className="w-4 h-4 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">End Date</p>
                    <p className="text-sm font-semibold text-gray-700">{formatFullDate(target.task.endTime)}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {target.items.map((label) => {
                const IconFn = label.icon ? getLibraryIcon(label.icon) : null;
                const isDeleting = deletingIds.has(label.eventId);
                
                return (
                  <div key={label.eventId} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100 group">
                    <div className="flex items-center gap-3 min-w-0">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 shadow-sm"
                        style={{ backgroundColor: label.color }}
                      >
                        {IconFn ? React.createElement(IconFn, { className: "w-6 h-6", color: "white" }) : (
                          <span className="text-sm font-bold text-white uppercase">{label.name.charAt(0)}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-gray-900 truncate">{label.name}</p>
                        <p className="text-[10px] text-gray-400 font-semibold">{formatFullDate(label.activeFrom)}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => onDeleteLabel(label)}
                      disabled={isDeleting}
                      className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                      title="Delete label"
                    >
                      {isDeleting ? (
                        <div className="w-4 h-4 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin" />
                      ) : (
                        <IoTrashOutline className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50/80 border-t border-gray-100">
           <button
            onClick={onClose}
            className="w-full px-4 py-2.5 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-all shadow-sm"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
});

// ─── Main GanttModals component ───────────────────────────────────────────────

const GanttModals = forwardRef<GanttModalsRef, GanttModalsProps>((
  { onDeleteLabelEvent, ganttData, formatFullDate },
  ref,
) => {
  // console.log("GanttModals Rendering")
  const [tooltipState, setTooltipState] = useState<{
    target: TooltipTarget;
    pos: TooltipPos;
  } | null>(null);
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const [modalTarget, setModalTarget] = useState<TooltipTarget | null>(null);

  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const handleDeleteLabel = useCallback(async (label: GanttLabelItem) => {
    const targetId = modalTarget?.kind === 'labelGroup'
      ? modalTarget.rootParentId
      : (tooltipState?.target?.kind === 'labelGroup' 
          ? tooltipState.target.rootParentId 
          : ganttData?.project?.id);

    if (!targetId || deletingIds.has(label.eventId)) {
      console.warn("[GanttLabelDelete] Skip: missing targetId or already deleting", { targetId, eventId: label.eventId });
      return;
    }
    
    setDeletingIds(prev => new Set(prev).add(label.eventId));
    try {
      if (onDeleteLabelEvent) {
        await onDeleteLabelEvent({
          id: targetId,
          labelId: label.id,
          eventId: label.eventId,
        });
        toast.success(`Label "${label.name}" deleted`);

        // ── OPTIMISTIC UI: Remove from list immediately ───────────────────
        // Update tooltip items (Desktop)
        setTooltipState(prev => {
          if (prev?.target.kind === 'labelGroup') {
            return {
              ...prev,
              target: {
                ...prev.target,
                items: prev.target.items.filter(item => item.eventId !== label.eventId)
              }
            };
          }
          return prev;
        });

        // Update modal target items (Mobile/Overlay)
        setModalTarget(prev => {
          if (prev?.kind === 'labelGroup') {
            return {
              ...prev,
              items: prev.items.filter(item => item.eventId !== label.eventId)
            };
          }
          return prev;
        });
      }
    } catch (err) {
      console.error("[GanttLabelDelete] Error:", err);
      toast.error("Failed to delete label");
    } finally {
      setDeletingIds(prev => {
        const next = new Set(prev);
        next.delete(label.eventId);
        return next;
      });
    }
  }, [ganttData, onDeleteLabelEvent, deletingIds, tooltipState, modalTarget]);

  useImperativeHandle(ref, () => ({
    showTooltip(target, rect) {
      clearHideTimer();
      const pos = calcTooltipPos(rect, target.kind === 'labelGroup');
      setTooltipState({ target, pos });
    },
    hideTooltip() {
      clearHideTimer();
      hideTimerRef.current = setTimeout(() => setTooltipState(null), 400);
    },
    openModal(target) {
      setModalTarget(target);
    },
    closeModal() {
      setModalTarget(null);
    },
    openTaskDetail(task) {
      setModalTarget({ kind: "task", task });
    },
  }), [clearHideTimer]);

  return (
    <>
      {tooltipState &&
        typeof document !== "undefined" &&
        createPortal(
          <TooltipCard
            target={tooltipState.target}
            pos={tooltipState.pos}
            formatFullDate={formatFullDate}
            onMouseEnter={clearHideTimer}
            onMouseLeave={() => {
              hideTimerRef.current = setTimeout(() => setTooltipState(null), 400);
            }}
            onDeleteLabel={handleDeleteLabel}
            deletingIds={deletingIds}
          />,
          document.body,
        )}

      {modalTarget && (
        <OverlayModal
          target={modalTarget}
          formatFullDate={formatFullDate}
          onClose={() => setModalTarget(null)}
          onDeleteLabel={handleDeleteLabel}
          deletingIds={deletingIds}
        />
      )}
    </>
  );
});

GanttModals.displayName = "GanttModals";

export default React.memo(GanttModals);
