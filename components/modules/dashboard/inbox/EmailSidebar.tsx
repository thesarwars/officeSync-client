import React, { useEffect, useState, useRef, useCallback } from "react";
// import { BiSortAlt2 } from "react-icons/bi";
import {
  MdOutlineMarkEmailUnread,
  MdOutlineMarkEmailRead,
} from "react-icons/md";
import { IoFilterOutline, IoCheckmark } from "react-icons/io5";
import { AiOutlineMail } from "react-icons/ai";
import Image from "next/image";
import officesyncLogo from "@/public/assets/dashboard-svg/sm-brand-logo.svg";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useListEmailMessagesQuery, useMarkAsReadMutation, useMarkAsUnreadMutation } from "@/lib/api/emailApi";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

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

interface ListMessagesResponse {
  messages: Message[];
  totalCount: number;
  nextLink: string;
}

interface EmailSidebarProps {
  searchQuery?: string;
}

const EmailSidebar = ({ searchQuery }: EmailSidebarProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  
  // const scsearchQuery = searchQuery ?? (searchParams.get("scsearchQuery") || "");
  const urlFilter = searchParams.get("filter") || "All";
  const urlSort = searchParams.get("sort") || "newest";

  // const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  
  // Infinite scroll states
  const [allMessages, setAllMessages] = useState<Message[]>([]);
  const [skip, setSkip] = useState(0);
  const top = 50;
  const observer = useRef<IntersectionObserver | null>(null);

  const { data: emailData, isLoading, isFetching, error } = useListEmailMessagesQuery({
    folder: "inbox",
    search: searchQuery,
    filter: urlFilter !== "All" && urlFilter !== "Unread" ? urlFilter : undefined,
    sort: urlSort,
    top,
    skip: searchQuery ? undefined : skip, // Skip is not supported with search
    unreadOnly: urlFilter === "Unread" ? true : undefined,
  });

  const [markAsRead] = useMarkAsReadMutation();
  const [markAsUnread] = useMarkAsUnreadMutation();

  const handleToggleReadStatus = async (e: React.MouseEvent, email: Message) => {
    e.stopPropagation();
    try {
      if (email.isRead) {
        await markAsUnread(email.id).unwrap();
        toast.success("Email marked as unread");
      } else {
        await markAsRead(email.id).unwrap();
        toast.success("Email marked as read");
      }
    } catch (err) {
      toast.error("Failed to update status");
      console.error(err);
    }
  };

  // console.log("Email data:", emailData);

  // const { data: emailData, isLoading, isFetching, error } = useListEmailMessagesQuery(
  //   // query parameters
  //   {
  //     folder: "inbox",
  //     search: searchQuery,
  //     filter: urlFilter !== "All" && urlFilter !== "Unread" ? urlFilter : undefined,
  //     sort: urlSort,
  //     top,
  //     skip: searchQuery ? undefined : skip, 
  //     unreadOnly: urlFilter === "Unread" ? true : undefined,
  //   },
  //   // options
  //   {
  //     refetchOnFocus: true,
  //     refetchOnReconnect: true,
  //   }
  // );

  // console.log("Email data:", emailData);

  // Create a stable key from query parameters to detect changes
  const queryParamsKey = `${searchQuery}|${urlFilter}|${urlSort}`;
  
  // Use a ref to store the previous query key
  const prevQueryParamsRef = useRef(queryParamsKey);
  
  // Determine if we need to reset (query params changed)
  const shouldReset = prevQueryParamsRef.current !== queryParamsKey;
  
  // Update the ref after determining if we should reset
  if (shouldReset) {
    prevQueryParamsRef.current = queryParamsKey;
  }

  // Handle data updates - this responds to external data changes
  useEffect(() => {
    const data = emailData as ListMessagesResponse | undefined;
    
    if (!data?.messages) return;
    
    // If we should reset or skip is 0, replace all messages
    if (shouldReset || skip === 0) {
      setAllMessages(data.messages);
      if (shouldReset && skip !== 0) {
        setSkip(0);
      }
    } else {
      // Append new messages for pagination
      setAllMessages(prev => {
        // Avoid duplicates
        const newMessages = data.messages.filter(
          (msg) => !prev.some(p => p.id === msg.id)
        );
        return [...prev, ...newMessages];
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [emailData, skip]);

  const lastEmailElementRef = useCallback(
    (node: HTMLDivElement) => {
      if (isLoading || isFetching) return;
      if (observer.current) observer.current.disconnect();
      
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && emailData?.nextLink) {
          setSkip(prev => prev + top);
        }
      });
      
      if (node) observer.current.observe(node);
    },
    [isLoading, isFetching, emailData?.nextLink]
  );

  const updateUrl = (name: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== "All") {
      params.set(name, value);
    } else {
      params.delete(name);
    }
    router.push(`${pathname}?${params.toString()}`);
  };

  const filterOptions = [
    { label: "All", icon: AiOutlineMail },
    { label: "Unread", icon: MdOutlineMarkEmailUnread },
  ];

  const handleEmailClick = (conversationId: string) => {
    router.push(`/inbox/${conversationId}`);
  };


  const formatTime = (dateTime: string) => {
    const date = new Date(dateTime);
    const now = new Date();
    
    // If today, show time
    if (date.toDateString() === now.toDateString()) {
      return date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    }
    // Otherwise show date
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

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
                        updateUrl("filter", option.label);
                        setShowFilterDropdown(false);
                      }}
                    >
                      {urlFilter === option.label && (
                        <IoCheckmark className="w-4 h-4 text-blue-600" />
                      )}
                      <IconComponent
                        className={
                          urlFilter === option.label
                            ? "text-blue-600"
                            : "text-gray-700"
                        }
                      />
                      <span
                        className={
                          urlFilter === option.label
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
          {/* <div className="relative">
            <div
              className="cursor-pointer hover:bg-gray-100 p-1.5 sm:p-2 rounded-md"
              onClick={() => setShowSortDropdown(!showSortDropdown)}
            >
              <BiSortAlt2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>

            {showSortDropdown && (
              <div className="absolute top-12 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-10 w-40">
                <div
                  className={`px-4 py-2 hover:bg-gray-50 cursor-pointer text-sm flex items-center justify-between ${urlSort === "oldest" ? "text-blue-600 font-medium" : "text-gray-700"}`}
                  onClick={() => {
                    updateUrl("sort", "oldest");
                    setShowSortDropdown(false);
                  }}
                >
                  Oldest on top
                  {urlSort === "oldest" && <IoCheckmark className="w-4 h-4" />}
                </div>
                <div
                  className={`px-4 py-2 hover:bg-gray-50 cursor-pointer text-sm flex items-center justify-between ${urlSort === "newest" ? "text-blue-600 font-medium" : "text-gray-700"}`}
                  onClick={() => {
                    updateUrl("sort", "newest");
                    setShowSortDropdown(false);
                  }}
                >
                  Newest on top
                  {urlSort === "newest" && <IoCheckmark className="w-4 h-4" />}
                </div>
              </div>
            )}
          </div> */}
        </div>
      </div>

      {/* Scrollable Email list with thin scrollbar */}
      <div className="flex-1 flex flex-col overflow-y-auto scrollbar-thin relative">
        {isLoading && skip === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-2" />
            <p className="text-sm text-gray-500">Loading emails...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-red-500">
            <p className="text-sm font-medium">Failed to load emails</p>
            <p className="text-xs mt-1">Please try refreshing the page</p>
          </div>
        ) : (
          <>
            {allMessages.map((email, index) => (
              <div
                key={email?.id}
                ref={index === allMessages.length - 1 ? lastEmailElementRef : null}
                className={`p-3 sm:p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer relative shrink-0 ${!email?.isRead ? "bg-blue-50/30" : ""}`}
                onClick={() => handleEmailClick(email?.conversationId)}
              >
                <div className="flex items-start gap-2 sm:gap-3">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0 overflow-hidden border border-gray-100">
                    {email?.from?.name ? (
                      <span className="text-sm font-bold">{email?.from?.name[0].toUpperCase()}</span>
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
                        className={`text-xs sm:text-sm truncate ${!email?.isRead
                          ? "font-bold text-gray-900"
                          : "font-medium text-gray-700"
                          }`}
                      >
                        {email?.from?.name || email?.from?.email || "Unknown"}
                      </p>
                      <div className="flex items-center gap-2">
                        <div
                           className="group/toggle flex items-center justify-center p-1 hover:bg-white/50 rounded-full transition-all duration-200"
                           onClick={(e) => handleToggleReadStatus(e, email)}
                           title={email.isRead ? "Mark as unread" : "Mark as read"}
                        >
                           {email.isRead ? (
                             <MdOutlineMarkEmailUnread className="w-3.5 h-3.5 text-gray-400 group-hover/toggle:text-blue-500 transition-colors" />
                           ) : (
                             <MdOutlineMarkEmailRead className="w-3.5 h-3.5 text-blue-600 hover:text-blue-700 transition-colors" />
                           )}
                        </div>
                        <span className="text-[10px] sm:text-xs text-gray-500 shrink-0">
                          {formatTime(email?.receivedDateTime)}
                        </span>
                      </div>
                    </div>
                    <p
                      className={`text-xs sm:text-sm mb-1 truncate ${!email?.isRead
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
            ))}

            {isFetching && skip > 0 && (
              <div className="p-4 flex items-center justify-center border-t border-gray-50">
                <Loader2 className="w-5 h-5 animate-spin text-blue-600 mr-2" />
                <span className="text-xs text-gray-500">Loading more...</span>
              </div>
            )}

            {allMessages.length === 0 && !isLoading && (
              <div className="p-8 text-center text-gray-500">
                <p className="text-sm">No emails found</p>
                {searchQuery && (
                   <p className="text-xs mt-1 italic">Try searching for something else</p>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default EmailSidebar;
