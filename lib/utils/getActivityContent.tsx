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

  switch (action) {
    case "status_changed":
      text = (
        <>
          {actorName} changed {getEntityName()} status from{" "}
          <span className="font-medium text-gray-800">{payload?.oldValue?.name || "None"}</span> to{" "}
          <span className="font-medium text-gray-800">{payload?.newValue?.name}</span>
        </>
      );
      icon = <FaRegCircleCheck className="text-blue-500" />;
      break;

    case "assignee_added":
      text = (
        <>
          {actorName} added <span className="font-medium text-gray-800">{payload?.assignee?.displayName}</span> as assignee
        </>
      );
      icon = <FaUserPlus className="text-green-500" />;
      break;

    case "assignee_removed":
      text = (
        <>
          {actorName} removed <span className="font-medium text-gray-800">{payload?.assignee?.displayName}</span> from assignees
        </>
      );
      icon = <FaUserMinus className="text-red-500" />;
      break;

    case "lead_changed":
      text = (
        <>
          {actorName} changed {getEntityName()} lead to{" "}
          <span className="font-medium text-gray-800">{payload?.lead?.displayName}</span>
        </>
      );
      icon = <FaUserGear className="text-purple-500" />;
      break;

    case "team_changed":
      text = (
        <>
          {actorName} shifted {getEntityName()} to team{" "}
          <span className="font-medium text-gray-800">{payload?.team?.name}</span>
        </>
      );
      icon = <FaUsers className="text-indigo-500" />;
      break;

    case "priority_changed":
      text = (
        <>
          {actorName} changed priority from{" "}
          <span className="font-medium text-gray-800">{payload?.oldValue || "None"}</span> to{" "}
          <span className="font-medium text-gray-800">{payload?.newValue}</span>
        </>
      );
      icon = <FaArrowUpWideShort className="text-orange-500" />;
      break;

    case "label_added":
      text = (
        <>
          {actorName} added label <span className="font-medium text-gray-800">{payload?.label?.name}</span>
        </>
      );
      icon = <FaTag className="text-blue-400" />;
      break;

    case "label_removed":
      text = (
        <>
          {actorName} removed label <span className="font-medium text-gray-800">{payload?.label?.name}</span>
        </>
      );
      icon = <FaTag className="text-gray-400" />;
      break;

    case "dates_changed":
      text = (
        <>
          {actorName} updated {getEntityName()} dates
        </>
      );
      icon = <FaCalendarDays className="text-teal-500" />;
      break;

    case "budget_changed":
      text = (
        <>
          {actorName} updated budget to{" "}
          <span className="font-medium text-gray-800">${payload?.newValue}</span>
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
        </>
      );
      icon = <FaNoteSticky className="text-yellow-500" />;
      break;

    case "note_changed":
      text = (
        <>
          {actorName} edited a note
        </>
      );
      icon = <FaPenToSquare className="text-yellow-500" />;
      break;

    case "note_removed":
      text = (
        <>
          {actorName} deleted a note
        </>
      );
      icon = <FaTrash className="text-red-400" />;
      break;

    case "file_uploaded":
      text = (
        <>
          {actorName} uploaded <span className="font-medium text-gray-800">{payload?.fileName}</span>
        </>
      );
      icon = <FaCloudArrowUp className="text-blue-600" />;
      break;

    case "file_removed":
      text = (
        <>
          {actorName} removed <span className="font-medium text-gray-800">{payload?.fileName}</span>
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
      text = <>{actorName} moved task to another project</>;
      icon = <FaArrowRightArrowLeft className="text-gray-600" />;
      break;

   default:
      text = <>{actorName} performed {(action as string).replace(/_/g, " ")}</>;
      icon = <FaRegCircleCheck className="text-gray-400" />;
  }

  return { text, icon, date };
};