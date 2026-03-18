"use client";
import React, { memo } from "react";
import Image from "next/image";
import { MdOutlineMarkEmailUnread, MdOutlineMarkEmailRead } from "react-icons/md";
import officesyncLogo from "@/public/assets/dashboard-svg/sm-brand-logo.svg";

interface Message {
  id: string;
  conversationId: string;
  subject: string;
  from: {
    email: string;
    name: string;
  };
  bodyPreview: string;
  isRead: boolean;
  receivedDateTime: string;
}

interface EmailItemProps {
  email: Message;
  isSentItems: boolean;
  isUpdatingStatus: boolean;
  isActive?: boolean;
  onEmailClick: (email: Message) => void;
  onToggleReadStatus: (e: React.MouseEvent, email: Message) => void;
  formatTime: (dateTime: string) => string;
}

const EmailItem = React.forwardRef<HTMLDivElement, EmailItemProps>(
  (
    {
      email,
      isSentItems,
      isUpdatingStatus,
      isActive,
      onEmailClick,
      onToggleReadStatus,
      formatTime,
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={`p-3 sm:p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer relative shrink-0 transition-colors ${
          isActive 
            ? "bg-blue-50/80 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-blue-600" 
            : !isSentItems && !email?.isRead 
              ? "bg-blue-50/30" 
              : ""
        }`}
        onClick={() => onEmailClick(email)}
      >
        <div className="flex items-start gap-2 sm:gap-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0 overflow-hidden border border-gray-100">
            {email?.from?.name ? (
              <span className="text-sm font-bold">
                {email?.from?.name[0].toUpperCase()}
              </span>
            ) : (
              <Image
                src={officesyncLogo}
                alt="OfficeSync"
                width={24}
                height={24}
              />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <p
                className={`text-xs sm:text-sm truncate ${
                  !isSentItems && !email?.isRead
                    ? "font-bold text-gray-900"
                    : "font-medium text-gray-700"
                }`}
              >
                {email?.from?.name || email?.from?.email || "Unknown"}
              </p>
              <div className="flex items-center gap-2">
                {!isSentItems && (
                  <div
                    className={`group/toggle flex items-center justify-center p-1 rounded-full transition-all duration-200 ${
                      isUpdatingStatus
                        ? "opacity-50 cursor-not-allowed"
                        : "hover:bg-white/50 cursor-pointer"
                    }`}
                    onClick={(e) => onToggleReadStatus(e, email)}
                    title={email?.isRead ? "Mark as unread" : "Mark as read"}
                  >
                    {email?.isRead ? (
                      <MdOutlineMarkEmailUnread className="w-3.5 h-3.5 text-gray-400 group-hover/toggle:text-blue-500 transition-colors" />
                    ) : (
                      <MdOutlineMarkEmailRead className="w-3.5 h-3.5 text-blue-600 hover:text-blue-700 transition-colors" />
                    )}
                  </div>
                )}
                <span className="text-[10px] sm:text-xs text-gray-500 shrink-0">
                  {formatTime(email?.receivedDateTime)}
                </span>
              </div>
            </div>
            <p
              className={`text-xs sm:text-sm mb-1 truncate ${
                !isSentItems && !email?.isRead
                  ? "font-bold text-gray-900"
                  : "font-medium text-gray-800"
              }`}
            >
              {email?.subject || "(No Subject)"}
            </p>
            <p className="text-[10px] sm:text-xs text-gray-500 truncate">
              {email?.bodyPreview}
            </p>
          </div>
        </div>
      </div>
    );
  }
);

EmailItem.displayName = "EmailItem";

export default memo(EmailItem);
