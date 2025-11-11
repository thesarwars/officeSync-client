"use client";
import React, { useState } from "react";
import { BiSortAlt2 } from "react-icons/bi";
import { MdOutlineDeleteOutline } from "react-icons/md";
import Image from "next/image";
import officesyncLogo from "@/public/assets/dashboard-svg/sm-brand-logo.svg";
import arfazProfilePic from "@/public/assets/dashboard-svg/userIcon.jpg";
import { useRouter } from "next/navigation";

const EmailSidebar = () => {
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [sortOrder, setSortOrder] = useState("newest");
  const [hoveredEmail, setHoveredEmail] = useState<number | null>(null);

  const emailThreads = [
    {
      threadId: 1,
      subject: "Welcome to OfficeSync!",
      senderName: "OfficeSync",
      senderImage: officesyncLogo,
      body: "Hi Arfaz, Thank you for signing up for OfficeSync! We're thrilled to have you on board.",
      dateTime: "2024-01-01T10:00:00Z",
    },
    {
      threadId: 2,
      subject: "Frontend Developer Offer Letter – Elegant IT Limited",
      senderName: "Elegant IT HR",
      senderImage: arfazProfilePic,
      body: "Dear Arfaz, We are pleased to offer you the position of Frontend Developer at Elegant IT Limited.",
      dateTime: "2024-02-15T09:00:00Z",
    },
    {
      threadId: 3,
      subject: "Project Update Meeting",
      senderName: "John Smith",
      senderImage: arfazProfilePic,
      body: "Hi team, Let's schedule a meeting to discuss the project updates for this week.",
      dateTime: "2024-03-10T14:30:00Z",
    },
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

  const sortedEmails = [...emailThreads].sort((a, b) => {
    const dateA = new Date(a.dateTime).getTime();
    const dateB = new Date(b.dateTime).getTime();
    return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
  });

  return (
    <div className="w-80 bg-white rounded-lg">
      {/* Header with sort */}
      <div className="flex items-center justify-end p-4 border-b border-gray-200 relative">
        <div
          className="cursor-pointer hover:bg-gray-100 p-2 rounded-md"
          onClick={() => setShowSortDropdown(!showSortDropdown)}
        >
          <BiSortAlt2 className="w-5 h-5" />
        </div>

        {showSortDropdown && (
          <div className="absolute top-12 right-4 bg-white border border-gray-200 rounded-lg shadow-lg z-10 w-40">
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

      {/* Email list */}
      <div className="flex flex-col">
        {sortedEmails.map((email) => (
          <div
            key={email.threadId}
            className="p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer relative"
            onClick={() => handleEmailClick(email.threadId)}
            onMouseEnter={() => setHoveredEmail(email.threadId)}
            onMouseLeave={() => setHoveredEmail(null)}
          >
            <div className="flex items-start gap-3">
              <Image
                src={email.senderImage}
                alt={email.senderName}
                width={40}
                height={40}
                className="rounded-full"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {email.senderName}
                  </p>
                  <span className="text-xs text-gray-500">
                    {formatTime(email.dateTime)}
                  </span>
                </div>
                <p className="text-sm text-gray-900 font-medium mb-1 truncate">
                  {email.subject}
                </p>
                <p className="text-xs text-gray-600 truncate">
                  {email.body.substring(0, 50)}...
                </p>
              </div>
            </div>

            {hoveredEmail === email.threadId && (
              <div className="absolute top-10 right-4">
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
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default EmailSidebar;
