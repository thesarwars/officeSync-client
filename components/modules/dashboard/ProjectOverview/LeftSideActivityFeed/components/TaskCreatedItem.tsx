/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useRef, memo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import moment from "moment";
import { BsCheck2, BsX, BsChevronDown } from "react-icons/bs";
import { FiEdit } from "react-icons/fi";
import { AiOutlineEye } from "react-icons/ai";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";
import { useUpdateTaskMutation } from "@/lib/api/tasksApi";
import PriorityDropdown from "@/components/shared/Dropdown/PriorityDropdown";
import TaskStatusDropdown from "@/components/shared/Dropdown/TaskStatusDropdown";
// import MembersDropdown from "@/components/shared/Dropdown/MembersDropdown";
import { useDetailsState } from "@/hooks/useDetailsState";
import { TaskCreatedItemProps } from "@/types/Timeline/TimelineType";
// import TimelineActionDropdown from "./TimelineActionDropdown";
import { useRole } from "@/hooks/useRole";

const TaskCreatedItem = memo<TaskCreatedItemProps>(({
  task,
  // id,
  // onDelete,
  // isDropdownOpen,
  // setActiveDropdown,
}) => {
  const { user, isAdminOrOwner, isMember } = useRole();
  const canManage = isAdminOrOwner || (isMember && user?.id === task?.creator?.id);

  // const buttonRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  // const actions = [
  //   ...(canManage ? [{
  //     label: "Delete Task",
  //     icon: <AiOutlineDelete className="w-4 h-4" />,
  //     onClick: () => onDelete(task?.id),
  //     variant: "danger" as const,
  //   }] : []),
  // ];

  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState(task?.name);
  
  // Dropdown States
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [isPriorityOpen, setIsPriorityOpen] = useState(false);
  // const [isMembersOpen, setIsMembersOpen] = useState(false);

  // Refs for dropdowns
  const statusBtnRef = useRef<HTMLButtonElement>(null);
  const priorityBtnRef = useRef<HTMLButtonElement>(null);
  // const membersBtnRef = useRef<HTMLButtonElement>(null);

  const [updateTask] = useUpdateTaskMutation();
  
  const {
    displayData,
    handleFieldUpdate,
    // localAssignees,
    // setLocalAssignees
  } = useDetailsState<any>({
    entity: task,
    updateMutation: updateTask,
    entityType: "task",
    skipMetadata: true
  });


  const handleNameUpdate = () => {
    if (editedName !== task?.name) {
      handleFieldUpdate("name", editedName);
    }
    setIsEditingName(false);
  };

  if (!displayData) return null;

  return (
    <div className="border border-gray-200 bg-white rounded-lg sm:p-5 p-3">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          {/* <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
              {task?.taskIdentifier}
            </span>
            <span className="text-xs text-gray-400">Task Created</span>
          </div> */}
          
          {isEditingName ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
                className="text-sm font-medium text-gray-900 border-b border-blue-500 focus:outline-none bg-transparent py-1 flex-1"
                autoFocus
              />
              <button 
                onClick={handleNameUpdate}
                className="p-1 hover:bg-green-50 text-green-600 rounded-full transition-colors"
              >
                <BsCheck2 className="w-4 h-4" />
              </button>
              <button 
                onClick={() => {
                  setEditedName(task?.name);
                  setIsEditingName(false);
                }}
                className="p-1 hover:bg-red-50 text-red-600 rounded-full transition-colors"
              >
                <BsX className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 group">
              <h3 className="text-sm font-medium text-gray-900">{displayData?.name}</h3>
              {canManage && (
                <button 
                  onClick={() => setIsEditingName(true)}
                  className="p-1 opacity-0 group-hover:opacity-100 hover:bg-gray-100 rounded text-gray-400 transition-all"
                >
                  <FiEdit className="w-3 h-3" />
                </button>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => router.push(`/task/${task?.id}`)}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-md transition-colors border border-transparent hover:border-blue-100"
          >
            <AiOutlineEye className="w-3.5 h-3.5" />
            <span>View Details</span>
          </button>

          {/* {canManage && (
            <div className="relative">
              <button
                ref={buttonRef}
                onClick={() => setActiveDropdown(isDropdownOpen ? null : id)}
                className="p-1 hover:bg-gray-100 rounded transition-colors text-gray-500"
              >
                <BsThreeDotsVertical className="text-sm" />
              </button>

              <TimelineActionDropdown
                isOpen={isDropdownOpen}
                onClose={() => setActiveDropdown(null)}
                actions={actions}
                buttonRef={buttonRef}
              />
            </div>
          )} */}
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative">
          <button
            ref={statusBtnRef}
            onClick={() => canManage && setIsStatusOpen(!isStatusOpen)}
            className={`text-xs px-2 py-1 rounded-full border border-gray-100 transition-colors flex items-center gap-1 ${canManage ? "hover:bg-gray-50 cursor-pointer" : "cursor-default"}`}
            style={{ color: displayData?.status?.color, borderColor: `${displayData?.status?.color}40`, backgroundColor: `${displayData?.status?.color}10` }}
          >
            {displayData?.status?.name}
            {canManage && <BsChevronDown className="w-2.5 h-2.5" />}
          </button>
          <TaskStatusDropdown
            isOpen={isStatusOpen}
            onClose={() => setIsStatusOpen(false)}
            selectedStatus={displayData?.status?.id}
            onSelectStatus={(statusId: string) => handleFieldUpdate("status", statusId)}
            buttonRef={statusBtnRef}
          />
        </div>

        <div className="relative">
          <button
            ref={priorityBtnRef}
            onClick={() => canManage && setIsPriorityOpen(!isPriorityOpen)}
            className={`text-xs px-2 py-1 rounded-md bg-gray-50 text-gray-600 transition-colors flex items-center gap-1 uppercase font-medium ${canManage ? "hover:bg-gray-100 cursor-pointer" : "cursor-default"}`}
          >
            {displayData?.priority}
            {canManage && <BsChevronDown className="w-2.5 h-2.5" />}
          </button>
          <PriorityDropdown
            isOpen={isPriorityOpen}
            onClose={() => setIsPriorityOpen(false)}
            selectedPriority={displayData?.priority}
            onSelectPriority={(priority: string) => handleFieldUpdate("priority", priority)}
            buttonRef={priorityBtnRef}
          />
        </div>

        {/* <div className="relative">
          <button
            ref={membersBtnRef}
            onClick={() => canManage && setIsMembersOpen(!isMembersOpen)}
            className={`flex items-center -space-x-1.5 p-1 rounded-md transition-colors ${canManage ? "hover:bg-gray-50 cursor-pointer" : "cursor-default"}`}
          >
            {displayData?.assignees?.length > 0 ? (
              displayData?.assignees?.map((assignee: any, i: number) => (
                <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center overflow-hidden shrink-0">
                   {assignee?.avatarUrl ? (
                     <Image src={assignee?.avatarUrl} alt={assignee?.displayName} width={24} height={24} className="object-cover" />
                   ) : (
                     <div className="w-full h-full bg-blue-100 flex items-center justify-center text-[10px] text-blue-600 font-bold">
                       {assignee?.displayName?.charAt(0) || "?"}
                     </div>
                   )}
                </div>
              ))
            ) : (
              <div className="w-6 h-6 rounded-full border border-dashed border-gray-300 flex items-center justify-center text-gray-400">
                +
              </div>
            )}
          </button>
          <MembersDropdown
            isOpen={isMembersOpen}
            onClose={() => setIsMembersOpen(false)}
            selectedMembers={localAssignees}
            onSelectMembers={(memberIds: string[]) => setLocalAssignees(memberIds)}
            buttonRef={membersBtnRef}
          />
        </div> */}
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-gray-400">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
            {task?.creator?.avatarUrl ? (
              <Image src={task?.creator?.avatarUrl} alt={task?.creator?.displayName} width={20} height={20} className="object-cover" />
            ) : (
              <UserIconSVGComponent className="w-3 h-3" />
            )}
          </div>
          <span>{task?.creator?.displayName}</span>
        </div>
        <span>{moment(task?.createdAt).format("MMM D, YYYY")}</span>
      </div>
    </div>
  );
});

TaskCreatedItem.displayName = "TaskCreatedItem";

export default TaskCreatedItem;
