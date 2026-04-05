export const MS_PER_DAY = 86400000;

export interface TimelineRange {
  start: Date;
  end: Date;
}

export interface DraggingTask {
  taskId: string;
  rootParentId?: string;
  /** Direct parent ID used as the API route param — avoids "task does not belong" errors */
  parentId?: string;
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
  /** dragStart/dragEnd = toggle visual feedback via DOM; absent = position update */
  phase?: "dragStart" | "dragEnd";
}

export interface GanttTask {
  taskId: string;
  name: string;
  startTime: string | Date | number;
  endTime: string | Date | number;
  color: string;
  taskIdentifier?: string;
  labels?: GanttLabel[];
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
/** Individual label icon shown inline on the timeline */
export interface GanttLabelItem {
  id: string; // labelId
  eventId: string; // for deletion
  name: string;
  color: string;
  icon?: string;
  activeFrom: number;
}

/** Shared target type for tooltip/modal — used by rows and GanttModals */
export type GanttTooltipTarget =
  | { kind: "task"; task: GanttTask }
  | { 
      kind: "labelGroup"; 
      items: GanttLabelItem[]; 
      date: string | number; 
      rootParentId: string; 
      parentId?: string;
      rowId: string; 
      rowType: 'project' | 'task' | 'subtask' | 'loading' 
    };

export interface GanttData {
  project?: {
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
  task?: {
    id: string;
    name: string;
    startTime: string;
    endTime: string;
    color: string;
    taskIdentifier?: string;
    isSubTask?: boolean;
    parentTaskId?: string;
  };
  tasks?: GanttTask[];
  subTasks?: GanttTask[];
  labels: GanttLabel[];
}

// ─── Synchronized Row-Based Gantt Types ──────────────────────────────────────

/** A project-level bar row (top level on Projects page) */
export interface GanttProjectRow {
  type: 'project';
  id: string;
  name: string;
  startDate?: number | null;
  endDate?: number | null;
  color?: string;
  statusColor?: string;
  /** Always set to its own id for root projects */
  rootParentId: string;
  isLoading?: boolean;
  isExpanded?: boolean;
  labels?: GanttLabelItem[];
}

/** A task bar row — either a child under a project, or a top-level "parent task" on the Tasks page */
export interface GanttTaskBarRow {
  type: 'task';
  id: string;
  name: string;
  startDate?: number | null;
  endDate?: number | null;
  color?: string;
  statusColor?: string;
  /** 'parent' = top-level task (Tasks page); 'child' = task inside an expanded project */
  variant: 'parent' | 'child';
  parentId?: string;
  /** Root ID (Project ID or Root Task ID) for mutation routing */
  rootParentId: string;
  isLoading?: boolean;
  isExpanded?: boolean;
  labels?: GanttLabelItem[];
}

/** A subtask bar row — child under an expanded parent task */
export interface GanttSubtaskRow {
  type: 'subtask';
  id: string;
  name: string;
  startDate?: number | null;
  endDate?: number | null;
  color?: string;
  parentId: string;
  /** Root ID (Project ID or Root Task ID) for mutation routing */
  rootParentId: string;
  isLoading?: boolean;
  /** True when this subtask is itself expanded (showing its own children) */
  isExpanded?: boolean;
  labels?: GanttLabelItem[];
}


/** A placeholder row shown during selection loading */
export interface GanttLoadingRow {
  type: 'loading';
  id: string;
  parentId?: string;
}

/** A placeholder row shown when an expanded node has no children, ensuring vertical alignment */
export interface GanttNoDataRow {
  type: 'no-data';
  id: string;
  parentId: string;
}

export type GanttVisibleRow =
  | GanttProjectRow
  | GanttTaskBarRow
  | GanttSubtaskRow
  | GanttLoadingRow
  | GanttNoDataRow;

// ─── GanttView Props ──────────────────────────────────────────────────────────

export interface GanttViewProps {
  /** New synchronized rows — drives both sidebar and chart */
  visibleRows: GanttVisibleRow[];
  /** Legacy single-project data for drag interactions (mutations still need projectId) */
  activeProjectId?: string | null;
  externalScrollRef?: React.RefObject<HTMLDivElement | null>;
  onUpdateTaskDuration?: (params: { id: string; taskId: string; data: { startTime: string; endTime: string } }) => Promise<unknown>;
  onDeleteLabelEvent?: (params: { id: string; parentId?: string; rootId?: string; rowType: 'project' | 'task' | 'subtask' | 'loading'; labelId: string; eventId: string }) => Promise<void>;
  isLoading?: boolean;
  error?: unknown;
}
