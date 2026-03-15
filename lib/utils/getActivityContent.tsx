/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { 
  FaRegCircleCheck, 
  FaUserPlus, 
  FaUserMinus, 
  FaUserGear, 
  FaUsers, 
  FaArrowUpWideShort, 
  FaTag, 
  FaCalendarDays, 
  FaWallet, 
  FaRegCommentDots, 
  FaNoteSticky, 
  FaCloudArrowUp, 
  FaBullhorn, 
  FaEnvelope, 
  FaEnvelopeOpen, 
  FaMessage, 
  FaPlus, 
  FaSitemap, 
  FaFolderTree,
  FaArrowRightArrowLeft,
  FaTrash,
  FaPenToSquare
} from "react-icons/fa6";
import { ActivityLog } from "../../types/ActivityLogs";
import moment from "moment";
import SafeHtml from "@/components/shared/SafeHtml";

export interface ActivityContent {
  text: React.ReactNode;
  icon: React.ReactNode;
  date: string;
}

export const getActivityContent = (activity: ActivityLog): ActivityContent => {
  const { action, actor, payload, entityType, createdAt } = activity;
  const actorName = <span className="font-semibold text-gray-900">{actor?.displayName}</span>;
  const date = moment(createdAt).format("MMM DD");

  let text: React.ReactNode = "";
  let icon: React.ReactNode = <FaRegCircleCheck />;

  const getEntityName = () => (entityType === "project" ? "project" : "task");
  
  // Helper to resolve display name from various payload structures
  const getValueName = (val: any) => {
    if (!val) return "None";
    if (typeof val === 'string') return val;
    return val.name || val.displayName || "None";
  };

  switch (action) {
    case "status_changed":
      text = (
        <>
          {actorName} changed {getEntityName()} status from{" "}
          <span className="font-medium text-gray-800">{getValueName(payload?.oldValue)}</span> to{" "}
          <span className="font-medium text-gray-800">{getValueName(payload?.newValue)}</span>
        </>
      );
      icon = <FaRegCircleCheck className="text-blue-500" />;
      break;

    case "assignee_added":
      const addedMember = payload?.assignee || payload?.user || payload?.member;
      text = (
        <>
          {actorName} added <span className="font-medium text-gray-800">{getValueName(addedMember)}</span> as assignee
        </>
      );
      icon = <FaUserPlus className="text-green-500" />;
      break;

    case "assignee_removed":
      const removedMember = payload?.assignee || payload?.user || payload?.member;
      text = (
        <>
          {actorName} removed <span className="font-medium text-gray-800">{getValueName(removedMember)}</span> from assignees
        </>
      );
      icon = <FaUserMinus className="text-red-500" />;
      break;

    case "lead_changed":
      text = (
        <>
          {actorName} changed {getEntityName()} lead to{" "}
          <span className="font-medium text-gray-800">{getValueName(payload?.lead || payload?.newValue)}</span>
        </>
      );
      icon = <FaUserGear className="text-purple-500" />;
      break;

    case "team_changed":
     text = (
        <>
          {actorName} moved {getEntityName()} from{" "}
          <span className="font-medium text-gray-800">{getValueName(payload?.oldValue)}</span> to{" "}
          <span className="font-medium text-gray-800">{getValueName(payload?.newValue)}</span> team
        </>
      );
      icon = <FaUsers className="text-indigo-500" />;
      break;

    case "priority_changed":
      text = (
        <>
          {actorName} changed priority from{" "}
          <span className="font-medium text-gray-800">{getValueName(payload?.oldValue)}</span> to{" "}
          <span className="font-medium text-gray-800">{getValueName(payload?.newValue)}</span>
        </>
      );
      icon = <FaArrowUpWideShort className="text-orange-500" />;
      break;

    case "label_added":
      text = (
        <>
          {actorName} added label <span className="font-medium text-gray-800">{getValueName(payload?.label || payload?.newValue)}</span>
        </>
      );
      icon = <FaTag className="text-blue-400" />;
      break;

    case "label_removed":
      text = (
        <>
          {actorName} removed label <span className="font-medium text-gray-800">{getValueName(payload?.label || payload?.newValue)}</span>
        </>
      );
      icon = <FaTag className="text-gray-400" />;
      break;

  case "dates_changed":
      const oldDates = payload?.oldValue;
      const newDates = payload?.newValue;
      
      const formatDate = (dateStr: string) => moment(dateStr).format("MMM DD, YYYY");
      
      const oldStartDate = oldDates?.startDate ? formatDate(oldDates.startDate) : "None";
      const oldEndDate = oldDates?.endDate ? formatDate(oldDates.endDate) : "None";
      const newStartDate = newDates?.startDate ? formatDate(newDates.startDate) : "None";
      const newEndDate = newDates?.endDate ? formatDate(newDates.endDate) : "None";
      
      const startDateChanged = oldDates?.startDate !== newDates?.startDate;
      const endDateChanged = oldDates?.endDate !== newDates?.endDate;
      
      if (startDateChanged && endDateChanged) {
        text = (
          <>
            {actorName} changed {getEntityName()} dates from{" "}
            <span className="font-medium text-gray-800">{oldStartDate} - {oldEndDate}</span> to{" "}
            <span className="font-medium text-gray-800">{newStartDate} - {newEndDate}</span>
          </>
        );
      } else if (startDateChanged) {
        text = (
          <>
            {actorName} changed start date from{" "}
            <span className="font-medium text-gray-800">{oldStartDate}</span> to{" "}
            <span className="font-medium text-gray-800">{newStartDate}</span>
          </>
        );
      } else if (endDateChanged) {
        text = (
          <>
            {actorName} changed end date from{" "}
            <span className="font-medium text-gray-800">{oldEndDate}</span> to{" "}
            <span className="font-medium text-gray-800">{newEndDate}</span>
          </>
        );
      } else {
        text = <>{actorName} updated {getEntityName()} dates</>;
      }
      
      icon = <FaCalendarDays className="text-teal-500" />;
      break;

    case "budget_changed":
      text = (
        <>
          {actorName} changed budget from{" "}
          <span className="font-medium text-gray-800">${payload?.oldValue?.toLocaleString() || "0"}</span> to{" "}
          <span className="font-medium text-gray-800">${payload?.newValue?.toLocaleString()}</span>
        </>
      );
      icon = <FaWallet className="text-yellow-600" />;
      break;

    case "comment_added":
      text = (
        <>
          {actorName} commented on this {getEntityName()}
        </>
      );
      icon = <FaRegCommentDots className="text-blue-400" />;
      break;

    case "comment_changed":
      text = (
        <>
          {actorName} edited a comment
        </>
      );
      icon = <FaPenToSquare className="text-blue-400" />;
      break;

    case "comment_removed":
      text = (
        <>
          {actorName} deleted a comment
        </>
      );
      icon = <FaTrash className="text-red-400" />;
      break;

    case "note_added":
     text = (
        <>
          {actorName} added a note
          {payload?.preview && (
            <>
              :{" "}
              <span className="italic text-gray-600">
                <SafeHtml html={payload.preview} />
              </span>
            </>
          )}
        </>
      );
      icon = <FaNoteSticky className="text-yellow-500" />;
      break;

    case "note_changed":
    text = (
        <>
          {actorName} edited a note
          {payload?.newValue?.preview && (
            <>
              :{" "}
              <span className="italic text-gray-600">
                <SafeHtml html={payload.newValue.preview} />
              </span>
            </>
          )}
        </>
      );
      icon = <FaPenToSquare className="text-yellow-500" />;
      break;

    case "note_removed":
      text = (
        <>
          {actorName} deleted a note
          {payload?.preview && (
            <>
              :{" "}
              <span className="italic text-gray-500 line-through text-xs">
                <SafeHtml html={payload.preview} />
              </span>
            </>
          )}
        </>
      );
      icon = <FaTrash className="text-red-400" />;
      break;

    case "file_uploaded":
      text = (
        <>
          {actorName} uploaded this file: <span className="font-medium text-gray-800">{payload?.fileName}</span>
        </>
      );
      icon = <FaCloudArrowUp className="text-blue-600" />;
      break;

    case "file_removed":
      text = (
        <>
          {actorName} removed this file: <span className="font-medium text-gray-800">{payload?.fileName}</span>
        </>
      );
      icon = <FaTrash className="text-red-600" />;
      break;

    case "update_posted":
      text = (
        <>
          {actorName} posted a project update:{" "}
          <span className="italic text-gray-600">&quot;{payload?.preview}&quot;</span>
        </>
      );
      icon = <FaBullhorn className="text-pink-500" />;
      break;

    case "update_changed":
      text = (
        <>
          {actorName} edited a project update:{" "}
          <span className="italic text-gray-600">&quot;{payload?.preview}&quot;</span>
        </>
      );
      icon = <FaPenToSquare className="text-pink-500" />;
      break;

    case "update_removed":
      text = (
        <>
          {actorName} removed a project update
          {payload?.preview && (
            <>
              :{" "}
              <span className="italic text-gray-500 line-through text-xs">&quot;{payload.preview}&quot;</span>
            </>
          )}
        </>
      );
      icon = <FaTrash className="text-red-500" />;
      break;

    case "email_linked":
      text = <>{actorName} linked an email to this {getEntityName()}</>;
      icon = <FaEnvelope className="text-blue-500" />;
      break;

    case "email_unlinked":
      text = <>{actorName} unlinked an email</>;
      icon = <FaEnvelopeOpen className="text-gray-500" />;
      break;

    case "message_linked":
      text = <>{actorName} linked a message</>;
      icon = <FaMessage className="text-green-500" />;
      break;

    case "message_unlinked":
      text = <>{actorName} unlinked a message</>;
      icon = <FaMessage className="text-gray-500" />;
      break;

    case "task_created":
      text = (
        <>
          {actorName} created task{" "}
          <span className="font-medium text-gray-800">{payload?.task?.name}</span>
        </>
      );
      icon = <FaPlus className="text-blue-500" />;
      break;

    case "subtask_created":
      text = (
        <>
          {actorName} created subtask{" "}
          <span className="font-medium text-gray-800">{payload?.subtask?.name}</span>
        </>
      );
      icon = <FaSitemap className="text-blue-400" />;
      break;

    case "parent_changed":
      text = <>{actorName} changed parent task</>;
      icon = <FaFolderTree className="text-brown-500" />;
      break;

    case "project_changed":
      text = (
        <>
          {actorName} moved task from{" "}
          <span className="font-medium text-gray-800">{payload?.oldValue?.name || "None"}</span> to{" "}
          <span className="font-medium text-gray-800">{payload?.newValue?.name}</span> project
        </>
      );
      icon = <FaArrowRightArrowLeft className="text-gray-600" />;
      break;
    
      case "created":
      text = (
        <>
          {actorName} created {getEntityName()}{" "}
          {payload?.name && <span className="font-medium text-gray-800">{payload.name}</span>}
        </>
      );
      icon = <FaPlus className="text-green-500" />;
      break;

    case "updated":
      const changes = payload?.changes;
      const changedFields = Array.isArray(changes) 
        ? changes 
        : (changes ? Object.keys(changes).filter(key => changes[key] !== null && changes[key] !== false) : []);
      
      if (changedFields.length === 1 && changes?.name && !Array.isArray(changes)) {
        text = (
          <>
            {actorName} renamed {getEntityName()} from{" "}
            <span className="font-medium text-gray-800">{changes.name.oldValue}</span> to{" "}
            <span className="font-medium text-gray-800">{changes.name.newValue}</span>
          </>
        );
      } else if (changedFields.length > 0) {
        text = (
          <>
            {actorName} updated {getEntityName()} {changedFields.join(", ")}
          </>
        );
      } else {
        text = <>{actorName} updated {getEntityName()}</>;
      }
      icon = <FaPenToSquare className="text-blue-500" />;
      break;

    case "deleted":
      text = (
        <>
          {actorName} deleted {getEntityName()}{" "}
          {payload?.name && <span className="font-medium text-gray-800">{payload.name}</span>}
        </>
      );
      icon = <FaTrash className="text-red-500" />;
      break;

    default:
      text = <>{actorName} performed {(action as string || "").replace(/_/g, " ")}</>;
      icon = <FaRegCircleCheck className="text-gray-400" />;
  }

  return { text, icon, date };
};