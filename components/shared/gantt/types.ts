export const MS_PER_DAY = 86400000;

export interface TimelineRange {
  start: Date;
  end: Date;
}

export interface DraggingTask {
  taskId: string;
  isLabel?: boolean;
  startTimeStamp: number;
  endTimeStamp: number;
  type: "move" | "resize-start" | "resize-end";
  startX: number;
  initialScrollLeft: number;
}

export interface GanttInteractionUpdate {
  activeId: string;
  offset: number;
  type: "move" | "resize-start" | "resize-end";
  isLabel?: boolean;
  /** dragStart/dragEnd = toggle visual feedback via DOM; absent = position update */
  phase?: "dragStart" | "dragEnd";
}

export interface GanttTask {
  taskId: string;
  name: string;
  startTime: string | Date | number;
  endTime: string | Date | number;
  color: string;
}

export interface GanttLabelEvent {
  eventId: string;
  activeFrom: string | Date | number;
  activeTo: string | Date | number;
}

export interface GanttLabel {
  labelId: string;
  name: string;
  color: string;
  icon?: string;
  events: GanttLabelEvent[];
}

/** Shared target type for tooltip/modal — used by rows and GanttModals */
export type GanttTooltipTarget =
  | { kind: "task"; task: GanttTask }
  | { kind: "event"; label: GanttLabel; event: GanttLabelEvent };

export interface GanttData {
  project: {
    id: string;
    name: string;
    startDate?: string;
    endDate?: string;
    startTime?: string | Date;
    endTime?: string | Date;
    color?: string;
    status?: {
      color: string;
    };
  };
  tasks: GanttTask[];
  labels: GanttLabel[];
}

// ─── Synchronized Row-Based Gantt Types ──────────────────────────────────────

/** A project-level bar row (top level on Projects page) */
export interface GanttProjectRow {
  type: 'project';
  id: string;
  name: string;
  startDate?: string | Date | null;
  endDate?: string | Date | null;
  color?: string;
  statusColor?: string;
  isLoading?: boolean;
}

/** A task bar row — either a child under a project, or a top-level "parent task" on the Tasks page */
export interface GanttTaskBarRow {
  type: 'task';
  id: string;
  name: string;
  startDate?: string | Date | null;
  endDate?: string | Date | null;
  color?: string;
  statusColor?: string;
  /** 'parent' = top-level task (Tasks page); 'child' = task inside an expanded project */
  variant: 'parent' | 'child';
  parentId?: string;
  isLoading?: boolean;
}

/** A subtask bar row — child under an expanded parent task */
export interface GanttSubtaskRow {
  type: 'subtask';
  id: string;
  name: string;
  startDate?: string | Date | null;
  endDate?: string | Date | null;
  color?: string;
  parentId: string;
}

/** A label-event bar row */
export interface GanttLabelEventRow {
  type: 'labelEvent';
  label: GanttLabel;
  event: GanttLabelEvent;
  parentId: string;
}

/** A placeholder row shown during selection loading */
export interface GanttLoadingRow {
  type: 'loading';
  id: string;
  parentId?: string;
}

/** Union of all possible Gantt rows */
export type GanttVisibleRow =
  | GanttProjectRow
  | GanttTaskBarRow
  | GanttSubtaskRow
  | GanttLabelEventRow
  | GanttLoadingRow;

// ─── GanttView Props ──────────────────────────────────────────────────────────

export interface GanttViewProps {
  /** New synchronized rows — drives both sidebar and chart */
  visibleRows: GanttVisibleRow[];
  /** Legacy single-project data for drag interactions (mutations still need projectId) */
  activeProjectId?: string | null;
  viewMode?: "daily" | "monthly";
  scrollToToday?: boolean;
  externalScrollRef?: React.RefObject<HTMLDivElement | null>;
  onUpdateTaskDuration?: (params: { id: string; taskId: string; data: { startTime: string; endTime: string } }) => Promise<unknown>;
  onUpdateLabelEvent?: (params: { id: string; labelId: string; eventId: string; data: { activeFrom: string; activeTo: string } }) => Promise<unknown>;
  onDeleteLabelEvent?: (params: { id: string; labelId: string; eventId: string }) => Promise<void>;
  isLoading?: boolean;
  error?: unknown;
}


