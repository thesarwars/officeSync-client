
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
  isDropdownOpen,
  setActiveDropdown,
}) => {
  // console.log("Rendered-TimelineEventItem")
  switch (event?.eventType) {
    case "project.update":
      return event?.update ? (
        <ProjectUpdateItem
          update={event?.update}
          id={event?.id}
          onEdit={onEditUpdate}
          onDelete={() => onDeleteUpdate(event?.update?.id || event?.id)}
          onDownload={onDownloadFile}
          isDropdownOpen={isDropdownOpen}
          setActiveDropdown={setActiveDropdown}
        />
      ) : null;
    case "project.task.created":
      return (
        <TaskCreatedItem
          task={event?.task}
          id={event?.id}
          onDelete={() => onDeleteTask(event?.task?.id || event?.id)}
          isDropdownOpen={isDropdownOpen}
          setActiveDropdown={setActiveDropdown}
        />
      );
    case "project.note":
      return (
        <ProjectNoteItem
          note={event?.note}
          id={event?.id}
          onEdit={onEditNote}
          onDelete={() => onDeleteNote(event?.note?.id || event?.id)}
          isDropdownOpen={isDropdownOpen}
          setActiveDropdown={setActiveDropdown}
        />
      );
    default:
      return null;
  }
});

TimelineEventItem.displayName = "TimelineEventItem";

export default TimelineEventItem;
