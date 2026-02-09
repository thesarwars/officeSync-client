"use client";
import React, { useRef, memo } from "react";
import Image from "next/image";
import moment from "moment";
import { BsThreeDotsVertical } from "react-icons/bs";
import { FiEdit } from "react-icons/fi";
import { AiOutlineDelete } from "react-icons/ai";
import SafeHtml from "@/components/shared/SafeHtml";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";
import { ProjectNoteItemProps } from "@/types/Timeline/TimelineType";
import TimelineActionDropdown from "./TimelineActionDropdown";
import { useRole } from "@/hooks/useRole";

const ProjectNoteItem = memo<ProjectNoteItemProps>(({
  note,
  onEdit,
  onDelete,
  activeDropdown,
  setActiveDropdown,
}) => {
  const { user, isAdminOrOwner, isMember } = useRole();
  const canManage = isAdminOrOwner || (isMember && user?.id === note?.author?.id);

  const buttonRef = useRef<HTMLButtonElement>(null);

  const actions = [
    {
      label: "Edit Note",
      icon: <FiEdit className="w-4 h-4" />,
      onClick: () => onEdit(note),
    },
    {
      label: "Delete Note",
      icon: <AiOutlineDelete className="w-4 h-4" />,
      onClick: () => onDelete(note?.id),
      variant: "danger" as const,
    },
  ];

  return (
    <div className="border border-gray-200 bg-white rounded-lg sm:p-5 p-3">
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                Note
            </span>
            <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                    {note?.author?.avatarUrl ? (
                        <Image src={note?.author?.avatarUrl} alt={note?.author?.displayName} width={20} height={20} className="object-cover" />
                    ) : (
                        <UserIconSVGComponent className="w-3 h-3 text-gray-400" />
                    )}
                </div>
                <span className="text-xs font-medium text-gray-700">{note?.author?.displayName}</span>
            </div>
        </div>
        {canManage && (
          <div className="relative">
            <button
              ref={buttonRef}
              onClick={() => setActiveDropdown(activeDropdown === note?.id ? null : note?.id)}
              className="p-1 hover:bg-gray-100 rounded transition-colors text-gray-500"
            >
              <BsThreeDotsVertical className="text-sm" />
            </button>

            <TimelineActionDropdown
              isOpen={activeDropdown === note?.id}
              onClose={() => setActiveDropdown(null)}
              actions={actions}
              buttonRef={buttonRef}
            />
          </div>
        )}
      </div>

      <div className="text-sm text-gray-700 leading-relaxed">
        <SafeHtml html={note?.body} />
      </div>

      <div className="mt-4 flex items-center justify-end text-xs text-gray-400">
        <span>{moment(note?.createdAt).format("ddd, MMM D, hh:mm A")}</span>
      </div>
    </div>
  );
});

ProjectNoteItem.displayName = "ProjectNoteItem";

export default ProjectNoteItem;
