import React, {
  useState,
  useRef,
  useCallback,
  useImperativeHandle,
  forwardRef,
} from "react";
import { createPortal } from "react-dom";
import { IoClose, IoTrashOutline, IoCalendarOutline } from "react-icons/io5";
import { GanttTask, GanttLabel, GanttLabelEvent, GanttData, GanttTooltipTarget } from "../types";
import { getLibraryIcon } from "../../Icons/libraryIcons";
import { toast } from "sonner";

// Re-export as TooltipTarget for backward compatibility
export type TooltipTarget = GanttTooltipTarget;
// Local alias to avoid clash with browser's built-in EventTarget
type GanttEventTarget = Extract<GanttTooltipTarget, { kind: "event" }>;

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
  // Legacy convenience wrappers (kept for backward-compat in GanttView)
  openTaskDetail: (task: GanttTask) => void;
  openEventDetail: (label: GanttLabel, event: GanttLabelEvent) => void;
}

// ─── Tooltip position helper ──────────────────────────────────────────────────

interface TooltipPos {
  x: number;
  y: number;
}

function calcTooltipPos(rect: DOMRect): TooltipPos {
  const TIP_W = 280;
  const TIP_H = 150; // approximate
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
}: {
  target: TooltipTarget;
  pos: TooltipPos;
  formatFullDate: (d: string | number | Date | null | undefined) => string;
}) {
  const isTask = target.kind === "task";
  const color = isTask ? target.task.color : target.label.color;
  const name = isTask ? target.task.name : target.label.name;

  const IconEl = React.useMemo(() => {
    if (isTask) return null;
    const IconFn = target.label.icon
      ? getLibraryIcon(target.label.icon)
      : null;
    return IconFn
      ? React.createElement(IconFn, { className: "w-5 h-5", color: "white" })
      : <div className="w-2 h-2 rounded-full bg-white" />;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTask, (target as GanttEventTarget).label?.icon]);

  return (
    <div
      className="fixed z-9999 pointer-events-none"
      style={{ left: pos.x, top: pos.y, width: 280 }}
    >
      <div className="bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 -translate-y-0.5 duration-150">
        {/* Header strip */}
        <div
          className="h-1 w-full"
          style={{ backgroundColor: color }}
        />
        <div className="px-4 pt-3 pb-2 flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-sm"
            style={{ backgroundColor: color }}
          >
            {isTask ? (
              <div className="w-3 h-3 rounded-full bg-white shadow-sm" />
            ) : IconEl}
          </div>
          <div className="min-w-0">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
              {isTask ? "Task" : "Label Event"}
            </p>
            <p className="text-sm font-bold text-gray-900 leading-tight truncate">
              {name}
            </p>
          </div>
        </div>

        <div className="px-4 pb-3 space-y-2">
          <div className="bg-gray-50 rounded-lg p-2.5 space-y-1.5">
            {/* Start */}
            <div className="flex items-center gap-2">
             <div className="w-6 h-6 rounded-lg bg-blue-100 flex items-center justify-center">
                <IoCalendarOutline className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">
                  {isTask ? "Start Date" : "Active From"}
                </p>
                <p className="text-xs font-semibold text-gray-700">
                  {isTask
                    ? formatFullDate(target.task.startTime)
                    : formatFullDate(target.event.activeFrom)}
                </p>
              </div>
            </div>
            {/* End */}
            <div className="flex items-center gap-2">
               <div className="w-6 h-6 rounded-lg bg-orange-100 flex items-center justify-center">
                <IoCalendarOutline className="w-4 h-4 text-orange-600" />
              </div>
              <div>
                <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">
                  {isTask ? "End Date" : "Active To"}
                </p>
                <p className="text-xs font-semibold text-gray-700">
                  {isTask
                    ? formatFullDate(target.task.endTime)
                    : formatFullDate(target.event.activeTo)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

// ─── Overlay Modal (mobile) ───────────────────────────────────────────────────

const OverlayModal = React.memo(function OverlayModal({
  target,
  formatFullDate,
  onClose,
  onDeleteLabelEvent,
  ganttData,
}: {
  target: TooltipTarget;
  formatFullDate: (d: string | number | Date | null | undefined) => string;
  onClose: () => void;
  onDeleteLabelEvent?: GanttModalsProps["onDeleteLabelEvent"];
  ganttData?: GanttData;
}) {
  const [isDeleting, setIsDeleting] = useState(false);
  const isTask = target.kind === "task";
  const color = isTask ? target.task.color : target.label.color;
  const name = isTask ? target.task.name : target.label.name;

  const handleDelete = useCallback(async () => {
    if (!ganttData || isTask || isDeleting) return;
    setIsDeleting(true);
    try {
      await onDeleteLabelEvent?.({
        id: ganttData.project.id,
        labelId: (target as GanttEventTarget).label.labelId,
        eventId: (target as GanttEventTarget).event.eventId,
      });
      toast.success("Label event deleted successfully");
      onClose();
    } catch {
      toast.error("Failed to delete label event");
    } finally {
      setIsDeleting(false);
    }
  }, [ganttData, isTask, isDeleting, onDeleteLabelEvent, target, onClose]);

  const IconEl = React.useMemo(() => {
    if (isTask) return null;
    const IconFn = (target as GanttEventTarget).label.icon
      ? getLibraryIcon((target as GanttEventTarget).label.icon!)
      : null;
    return IconFn
      ? React.createElement(IconFn, { className: "w-7 h-7", color: "white" })
      : <div className="w-3 h-3 rounded-full bg-white" />;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTask, (target as GanttEventTarget).label?.icon]);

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
            {isTask ? "Task Details" : "Event Details"}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-200 rounded-full transition-colors text-gray-500"
          >
            <IoClose className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          <div className="flex items-center gap-4">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm"
              style={{ backgroundColor: color }}
            >
              {isTask ? (
                <div className="w-4 h-4 rounded-full bg-white shadow-sm" />
              ) : IconEl}
            </div>
            <div>
              <p className="text-sm text-gray-400 font-medium">
                {isTask ? "Task" : "Label"}
              </p>
              <p className="text-lg font-bold text-gray-900 leading-tight">
                {name}
              </p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                <IoCalendarOutline className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                  {isTask ? "Start Date" : "Active From"}
                </p>
                <p className="text-sm font-semibold text-gray-700">
                  {isTask
                    ? formatFullDate(target.task.startTime)
                    : formatFullDate(target.event.activeFrom)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
                <IoCalendarOutline className="w-4 h-4 text-orange-600" />
              </div>
              <div>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                  {isTask ? "End Date" : "Active To"}
                </p>
                <p className="text-sm font-semibold text-gray-700">
                  {isTask
                    ? formatFullDate(target.task.endTime)
                    : formatFullDate(target.event.activeTo)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50/80 border-t border-gray-100 flex gap-3">
          <button
            disabled={isDeleting}
            onClick={onClose}
            className="flex-1 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-all shadow-sm disabled:opacity-50"
          >
            {isTask ? "Close" : "Cancel"}
          </button>
          {!isTask && (
            <button
              disabled={isDeleting}
              onClick={handleDelete}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-all shadow-md shadow-red-200 disabled:opacity-70"
            >
              {isDeleting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <IoTrashOutline className="w-4 h-4" />
                  <span>Delete</span>
                </>
              )}
            </button>
          )}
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
  const [tooltipState, setTooltipState] = useState<{
    target: TooltipTarget;
    pos: TooltipPos;
  } | null>(null);
  const [modalTarget, setModalTarget] = useState<TooltipTarget | null>(null);

  /** Debounce timer — prevents flicker when cursor crosses resize handles */
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  useImperativeHandle(ref, () => ({
    showTooltip(target, rect) {
      clearHideTimer();
      const pos = calcTooltipPos(rect);
      setTooltipState({ target, pos });
    },
    hideTooltip() {
      clearHideTimer();
      hideTimerRef.current = setTimeout(() => setTooltipState(null), 200);
    },
    openModal(target) {
      setModalTarget(target);
    },
    closeModal() {
      setModalTarget(null);
    },
    // Legacy convenience wrappers
    openTaskDetail(task) {
      setModalTarget({ kind: "task", task });
    },
    openEventDetail(label, event) {
      setModalTarget({ kind: "event", label, event });
    },
  }), [clearHideTimer]);

  return (
    <>
      {/* Hover tooltip — portal-rendered, desktop only */}
      {tooltipState &&
        typeof document !== "undefined" &&
        createPortal(
          <TooltipCard
            target={tooltipState.target}
            pos={tooltipState.pos}
            formatFullDate={formatFullDate}
          />,
          document.body,
        )}

      {/* Overlay modal — mobile click or legacy */}
      {modalTarget && (
        <OverlayModal
          target={modalTarget}
          formatFullDate={formatFullDate}
          onClose={() => setModalTarget(null)}
          onDeleteLabelEvent={onDeleteLabelEvent}
          ganttData={ganttData}
        />
      )}
    </>
  );
});

GanttModals.displayName = "GanttModals";

export default React.memo(GanttModals);
