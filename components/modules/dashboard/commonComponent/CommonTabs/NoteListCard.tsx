"use client";
import React, { memo } from "react";
import Image from "next/image";
import moment from "moment";
import { BsThreeDotsVertical } from "react-icons/bs";
import { FiEdit } from "react-icons/fi";
import { AiOutlineDelete } from "react-icons/ai";
import SafeHtml from "@/components/shared/SafeHtml";
import UserIconSVGComponent from "@/public/assets/dashboard-svg/UserIcon";

interface Note {
  id: string;
  body: string;
  authorId: string;
  author: {
    id: string;
    displayName: string;
    email: string;
    avatarUrl: string | null;
    role: string;
  };
  createdAt: string;
  updatedAt: string;
  entityType: string;
  entityId: string;
}

interface NoteListCardProps {
  note: Note;
  activeDropdown: string | null;
  setActiveDropdown: (id: string | null) => void;
  openEditModal: (note: { id: string; body: string }) => void;
  openDeleteModal: (note: { id: string; body: string }) => void;
  canManage: boolean;
}

const NoteListCard = ({
  note,
  activeDropdown,
  setActiveDropdown,
  openEditModal,
  openDeleteModal,
  canManage,
}: NoteListCardProps) => {
  return (
    <div className="p-4 hover:bg-gray-50 transition-colors">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden relative">
          {note?.author?.avatarUrl ? (
            <Image
              src={note?.author?.avatarUrl}
              alt={note?.author?.displayName || "Author"}
              fill
              className="object-cover"
            />
          ) : (
            <UserIconSVGComponent className="w-5 h-5 text-gray-400" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-4 mb-2">
            <div className="flex flex-col">
              <h3 className="text-sm font-semibold text-gray-900">
                {note?.author?.displayName || "Author"}
              </h3>
              <span className="text-xs text-gray-500">
                {note?.createdAt &&
                  moment(note?.createdAt).format("ddd, MMM D, hh:mm A")}
              </span>
            </div>

            {canManage && (
              <div className="relative">
                <button
                  onClick={() =>
                    setActiveDropdown(
                      activeDropdown === note?.id ? null : note.id
                    )
                  }
                  className="p-1.5 hover:bg-gray-200 rounded-full transition-colors text-gray-500"
                >
                  <BsThreeDotsVertical className="w-4 h-4" />
                </button>

                {activeDropdown === note?.id && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setActiveDropdown(null)}
                    />
                    <div className="absolute right-0 mt-1 z-20 w-36 bg-white rounded-lg shadow-lg border border-gray-200 py-1 overflow-hidden">
                      <button
                        onClick={() =>
                          openEditModal({ id: note?.id, body: note?.body })
                        }
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <FiEdit className="w-4 h-4" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() =>
                          openDeleteModal({ id: note?.id, body: note?.body })
                        }
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <AiOutlineDelete className="w-4 h-4" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="text-sm text-gray-700 leading-relaxed max-w-none">
            <SafeHtml html={note?.body} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(NoteListCard);
