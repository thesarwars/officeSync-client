"use client";
import React, { useState } from "react";
import { BiSortAlt2 } from "react-icons/bi";
import {
  MdOutlineDeleteOutline,
  MdOutlineMarkEmailUnread,
} from "react-icons/md";
import { IoFilterOutline, IoCheckmark } from "react-icons/io5";
import { AiOutlineMail } from "react-icons/ai";
import Image from "next/image";
import officesyncLogo from "@/public/assets/dashboard-svg/sm-brand-logo.svg";
import arfazProfilePic from "@/public/assets/dashboard-svg/userIcon.jpg";
import { useRouter } from "next/navigation";

interface EmailSidebarProps {
  searchQuery: string;
}

const EmailSidebar = ({ searchQuery }: EmailSidebarProps) => {
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [sortOrder, setSortOrder] = useState("newest");
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [hoveredEmail, setHoveredEmail] = useState<number | null>(null);

  const emailThreads = [
    {
      threadId: 1,
      subject: "Welcome to OfficeSync!",
      senderName: "OfficeSync",
      senderImage: officesyncLogo,
      body: "Hi Arfaz, Thank you for signing up for OfficeSync! We're thrilled to have you on board.",
      dateTime: "2024-01-01T10:00:00Z",
      isRead: true,
    },
    {
      threadId: 2,
      subject: "Frontend Developer Offer Letter – Elegant IT Limited",
      senderName: "Elegant IT HR",
      senderImage: arfazProfilePic,
      body: "Dear Arfaz, We are pleased to offer you the position of Frontend Developer at Elegant IT Limited.",
      dateTime: "2024-02-15T09:00:00Z",
      isRead: false,
    },
    {
      threadId: 3,
      subject: "Project Update Meeting",
      senderName: "John Smith",
      senderImage: arfazProfilePic,
      body: "Hi team, Let's schedule a meeting to discuss the project updates for this week.",
      dateTime: "2024-03-10T14:30:00Z",
      isRead: true,
    },
    {
      threadId: 4,
      subject: "Project Update Meeting",
      senderName: "John Smith",
      senderImage: arfazProfilePic,
      body: "Hi team, Let's schedule a meeting to discuss the project updates for this week.",
      dateTime: "2024-03-10T14:30:00Z",
      isRead: true,
    },
    {
      threadId: 5,
      subject: "Project Update Meeting",
      senderName: "John Smith",
      senderImage: arfazProfilePic,
      body: "Hi team, Let's schedule a meeting to discuss the project updates for this week.",
      dateTime: "2024-03-10T14:30:00Z",
      isRead: true,
    },
    {
      threadId: 6,
      subject: "Project Update Meeting",
      senderName: "John Smith",
      senderImage: arfazProfilePic,
      body: "Hi team, Let's schedule a meeting to discuss the project updates for this week.",
      dateTime: "2024-03-10T14:30:00Z",
      isRead: true,
    },
    {
      threadId: 7,
      subject: "Project Update Meeting",
      senderName: "John Smith",
      senderImage: arfazProfilePic,
      body: "Hi team, Let's schedule a meeting to discuss the project updates for this week.",
      dateTime: "2024-03-10T14:30:00Z",
      isRead: true,
    },
    {
      threadId: 8,
      subject: "Project Update Meeting",
      senderName: "John Smith",
      senderImage: arfazProfilePic,
      body: "Hi team, Let's schedule a meeting to discuss the project updates for this week.",
      dateTime: "2024-03-10T14:30:00Z",
      isRead: true,
    },
    {
      threadId: 9,
      subject: "Project Update Meeting",
      senderName: "John Smith",
      senderImage: arfazProfilePic,
      body: "Hi team, Let's schedule a meeting to discuss the project updates for this week.",
      dateTime: "2024-03-10T14:30:00Z",
      isRead: true,
    },

  ];

  const filterOptions = [
    { label: "All", icon: AiOutlineMail },
    { label: "Unread", icon: MdOutlineMarkEmailUnread },
  ];

  const router = useRouter();

  const handleEmailClick = (threadId: number) => {
    router.push(`/inbox/${threadId}`);
  };

  const handleDelete = (threadId: number) => {
    console.log("Delete email thread:", threadId);
  };

  const formatTime = (dateTime: string) => {
    const date = new Date(dateTime);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Filter emails based on search query and selected filter
  const filteredEmails = emailThreads.filter((email) => {
    const matchesSearch =
      searchQuery === "" ||
      email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.senderName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.body.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter =
      selectedFilter === "All" ||
      (selectedFilter === "Unread" && !email.isRead);

    return matchesSearch && matchesFilter;
  });

  const sortedEmails = [...filteredEmails].sort((a, b) => {
    const dateA = new Date(a.dateTime).getTime();
    const dateB = new Date(b.dateTime).getTime();
    return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
  });

  return (
    <div className="w-full bg-white rounded-lg flex flex-col h-full overflow-hidden">
      {/* Fixed Header with filter and sort */}
      <div className="shrink-0 flex items-center justify-between p-3 sm:p-4 border-b border-gray-200 relative">
        <h2 className="text-base sm:text-lg font-semibold text-gray-900">Inbox</h2>

        <div className="flex items-center gap-1 sm:gap-2">
          {/* Filter Dropdown */}
          <div className="relative">
            <div
              className="cursor-pointer hover:bg-gray-100 p-1.5 sm:p-2 rounded-md"
              onClick={() => setShowFilterDropdown(!showFilterDropdown)}
            >
              <IoFilterOutline className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>

            {showFilterDropdown && (
              <div className="absolute top-12 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-10 w-40">
                {filterOptions.map((option) => {
                  const IconComponent = option.icon;
                  return (
                    <div
                      key={option.label}
                      className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 cursor-pointer text-sm"
                      onClick={() => {
                        setSelectedFilter(option.label);
                        setShowFilterDropdown(false);
                      }}
                    >
                      {selectedFilter === option.label && (
                        <IoCheckmark className="w-4 h-4 text-blue-600" />
                      )}
                      <IconComponent
                        className={
                          selectedFilter === option.label
                            ? "text-blue-600"
                            : "text-gray-700"
                        }
                      />
                      <span
                        className={
                          selectedFilter === option.label
                            ? "text-blue-600"
                            : "text-gray-700"
                        }
                      >
                        {option.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className="relative">
            <div
              className="cursor-pointer hover:bg-gray-100 p-1.5 sm:p-2 rounded-md"
              onClick={() => setShowSortDropdown(!showSortDropdown)}
            >
              <BiSortAlt2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>

            {showSortDropdown && (
              <div className="absolute top-12 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-10 w-40">
                <div
                  className="px-4 py-2 hover:bg-gray-50 cursor-pointer text-sm"
                  onClick={() => {
                    setSortOrder("oldest");
                    setShowSortDropdown(false);
                  }}
                >
                  Oldest on top
                </div>
                <div
                  className="px-4 py-2 hover:bg-gray-50 cursor-pointer text-sm"
                  onClick={() => {
                    setSortOrder("newest");
                    setShowSortDropdown(false);
                  }}
                >
                  Newest on top
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Scrollable Email list with thin scrollbar */}
      <div className="flex-1 flex flex-col overflow-y-auto scrollbar-thin">
        {sortedEmails.map((email) => (
          <div
            key={email.threadId}
            className="p-3 sm:p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer relative shrink-0"
            onClick={() => handleEmailClick(email.threadId)}
            onMouseEnter={() => setHoveredEmail(email.threadId)}
            onMouseLeave={() => setHoveredEmail(null)}
          >
            <div className="flex items-start gap-2 sm:gap-3">
              <Image
                src={email.senderImage}
                alt={email.senderName}
                width={36}
                height={36}
                className="rounded-full sm:w-10 sm:h-10"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <p
                    className={`text-xs sm:text-sm truncate ${!email.isRead
                      ? "font-bold text-gray-900"
                      : "font-medium text-gray-900"
                      }`}
                  >
                    {email.senderName}
                  </p>
                  <span className="text-[10px] sm:text-xs text-gray-500 ml-2">
                    {formatTime(email.dateTime)}
                  </span>
                </div>
                <p
                  className={`text-xs sm:text-sm mb-1 truncate ${!email.isRead
                    ? "font-bold text-gray-900"
                    : "font-medium text-gray-900"
                    }`}
                >
                  {email.subject}
                </p>
                <p className="text-[10px] sm:text-xs text-gray-600 truncate">
                  {email.body.substring(0, 50)}...
                </p>
              </div>
            </div>

            {/* Delete icon - Always visible on mobile, hover on desktop */}
            <div
              className={`absolute top-10 right-4 ${hoveredEmail === email.threadId ? "lg:block" : "lg:hidden"
                } block`}
            >
              <div
                className="p-1 hover:bg-red-100 bg-gray-200 rounded group"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(email.threadId);
                }}
                title="Delete"
              >
                <MdOutlineDeleteOutline className="w-4 h-4 text-gray-500 group-hover:text-red-500" />
              </div>
            </div>
          </div>
        ))}

        {sortedEmails.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            <p className="text-sm">No emails found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmailSidebar;
