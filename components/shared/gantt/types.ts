export interface TimelineRange {
  start: Date;
  end: Date;
}

export interface DraggingTask {
  taskId: string;
  isLabel?: boolean;
  initialStartTime: Date;
  initialEndTime: Date;
  type: "move" | "resize-start" | "resize-end";
  startX: number;
  initialScrollLeft: number;
}

export interface GanttInteractionUpdate {
  activeId: string;
  offset: number;
  type: "move" | "resize-start" | "resize-end";
  isLabel?: boolean;
}

export interface GanttTask {
  taskId: string;
  name: string;
  startTime: string | Date;
  endTime: string | Date;
  color: string;
}

export interface GanttLabelEvent {
  eventId: string;
  activeFrom: string | Date;
  activeTo: string | Date;
}

export interface GanttLabel {
  labelId: string;
  name: string;
  color: string;
  icon?: string;
  events: GanttLabelEvent[];
}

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

export interface GanttViewProps {
  ganttData: GanttData | null;
  viewMode?: "daily" | "monthly";
  scrollToToday?: boolean;
  externalScrollRef?: React.RefObject<HTMLDivElement | null>;
  onUpdateTaskDuration?: (params: { id: string; taskId: string; data: { startTime: string; endTime: string } }) => Promise<unknown>;
  onUpdateLabelEvent?: (params: { id: string; labelId: string; eventId: string; data: { activeFrom: string; activeTo: string } }) => Promise<unknown>;
  onDeleteLabelEvent?: (params: { id: string; labelId: string; eventId: string }) => Promise<void>;
  isLoading?: boolean;
  error?: unknown;
}

export interface TimelineMonth {
  label: string;
  daysCount: number;
}
