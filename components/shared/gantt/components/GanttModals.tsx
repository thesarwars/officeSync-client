import React, { useState, useImperativeHandle, forwardRef } from "react";
import { IoClose, IoTrashOutline, IoCalendarOutline } from "react-icons/io5";
import { GanttTask, GanttLabel, GanttLabelEvent, GanttData } from "../types";
import { getLibraryIcon } from "../../Icons/libraryIcons";
import { toast } from "sonner";

interface GanttModalsProps {
  onDeleteLabelEvent?: (data: { id: string; labelId: string; eventId: string }) => Promise<void>;
  ganttData?: GanttData;
  formatFullDate: (date: string | Date | null | undefined) => string;
}

export interface GanttModalsRef {
  openTaskDetail: (task: GanttTask) => void;
  openEventDetail: (label: GanttLabel, event: GanttLabelEvent) => void;
}

const GanttModals = forwardRef<GanttModalsRef, GanttModalsProps>(({
  onDeleteLabelEvent,
  ganttData,
  formatFullDate,
}, ref) => {
  //console.log("🎨 [Render] GanttModals");
  const [selectedTask, setSelectedTask] = useState<GanttTask | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<{ label: GanttLabel; event: GanttLabelEvent } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const handleDelete = async () => {
    if (!ganttData || !selectedEvent || isDeleting) return;
    
    setIsDeleting(true);
    try {
      if (onDeleteLabelEvent) {
        await onDeleteLabelEvent({
          id: ganttData.project.id,
          labelId: selectedEvent.label.labelId,
          eventId: selectedEvent.event.eventId
        });
        toast.success("Label event deleted successfully");
        setSelectedEvent(null);
      }
    } catch (error) {
      console.error("Failed to delete label event:", error);
      toast.error("Failed to delete label event");
    } finally {
      setIsDeleting(false);
    }
  };

  useImperativeHandle(ref, () => ({
    openTaskDetail: (task) => setSelectedTask(task),
    openEventDetail: (label, event) => setSelectedEvent({ label, event }),
  }));

  return (
    <>
      {/* Label Event Detail Modal */}
      {selectedEvent && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px] animate-in fade-in duration-200"
          onClick={() => setSelectedEvent(null)}
        >
          <div 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden border border-gray-100 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
              <h3 className="text-lg font-bold text-gray-900">Event Details</h3>
              <button 
                onClick={() => setSelectedEvent(null)}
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
                  style={{ backgroundColor: selectedEvent?.label?.color }}
                >
                  {(() => {
                    const Icon = selectedEvent?.label?.icon ? getLibraryIcon(selectedEvent?.label?.icon) : null;
                    return Icon ? React.createElement(Icon, { className: "w-7 h-7", color: "white" }) : <div className="w-3 h-3 rounded-full bg-white" />;
                  })()}
                </div>
                <div>
                  <p className="text-sm text-gray-400 font-medium">Label</p>
                  <p className="text-lg font-bold text-gray-900 leading-tight">
                    {selectedEvent?.label?.name}
                  </p>
                </div>
              </div>
 
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <IoCalendarOutline className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Active From</p>
                    <p className="text-sm font-semibold text-gray-700">
                      {formatFullDate(selectedEvent?.event?.activeFrom)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <IoCalendarOutline className="w-5 h-5 text-orange-500" />
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Active To</p>
                    <p className="text-sm font-semibold text-gray-700">
                      {formatFullDate(selectedEvent?.event?.activeTo)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
 
            {/* Footer */}
            <div className="px-6 py-4 bg-gray-50/80 border-t border-gray-100 flex gap-3">
              <button
                disabled={isDeleting}
                onClick={() => setSelectedEvent(null)}
                className="flex-1 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-all shadow-sm disabled:opacity-50"
              >
                Cancel
              </button>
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
            </div>
          </div>
        </div>
      )}

      {/* Task Detail Modal (Read-Only) */}
      {selectedTask && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px] animate-in fade-in duration-200"
          onClick={() => setSelectedTask(null)}
        >
          <div 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden border border-gray-100 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
              <h3 className="text-lg font-bold text-gray-900">Task Details</h3>
              <button 
                onClick={() => setSelectedTask(null)}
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
                  style={{ backgroundColor: selectedTask?.color }}
                >
                  <div className="w-4 h-4 rounded-full bg-white shadow-sm" />
                </div>
                <div>
                  <p className="text-sm text-gray-400 font-medium">Task</p>
                  <p className="text-lg font-bold text-gray-900 leading-tight">
                    {selectedTask?.name}
                  </p>
                </div>
              </div>
 
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                    <IoCalendarOutline className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Start Date</p>
                    <p className="text-sm font-semibold text-gray-700">
                      {formatFullDate(selectedTask?.startTime)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
                    <IoCalendarOutline className="w-4 h-4 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">End Date</p>
                    <p className="text-sm font-semibold text-gray-700">
                      {formatFullDate(selectedTask?.endTime)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
 
            {/* Footer */}
            <div className="px-6 py-4 bg-gray-50/80 border-t border-gray-100 flex">
              <button
                onClick={() => setSelectedTask(null)}
                className="w-full px-4 py-2.5 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-all shadow-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
});

GanttModals.displayName = "GanttModals";

export default React.memo(GanttModals);
