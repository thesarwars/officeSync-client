
import React, { memo } from "react";
import TaskCreatedItem from "./TaskCreatedItem";
import ProjectNoteItem from "./ProjectNoteItem";
import { TimelineEventItemProps } from "@/types/Timeline/TimelineType";
import ProjectUpdateItem from "./ProjectUpdateItem";



const TimelineEventItem = memo<TimelineEventItemProps>(({
  event,
  onEditUpdate,
  onDeleteUpdate,
  onDownloadFile,
  onEditNote,
  onDeleteNote,
  onDeleteTask,
  activeDropdown,
  setActiveDropdown,
}) => {
  switch (event.eventType) {
    case "project.update":
      return event.update ? (
        <ProjectUpdateItem
          update={event?.update}
          onEdit={onEditUpdate}
          onDelete={onDeleteUpdate}
          onDownload={onDownloadFile}
          activeDropdown={activeDropdown}
          setActiveDropdown={setActiveDropdown}
        />
      ) : null;
    case "project.task.created":
      return (
        <TaskCreatedItem
          task={event?.task}
          onDelete={onDeleteTask}
          activeDropdown={activeDropdown}
          setActiveDropdown={setActiveDropdown}
        />
      );
    case "project.note":
      return (
        <ProjectNoteItem
          note={event?.note}
          onEdit={onEditNote}
          onDelete={onDeleteNote}
          activeDropdown={activeDropdown}
          setActiveDropdown={setActiveDropdown}
        />
      );
    default:
      return null;
  }
});

TimelineEventItem.displayName = "TimelineEventItem";

export default TimelineEventItem;
