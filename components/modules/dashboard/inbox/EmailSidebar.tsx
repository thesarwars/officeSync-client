"use client";
import React, { useEffect, useState, useRef, useCallback, useMemo } from "react";
import {
  MdOutlineMarkEmailUnread,
  MdOutlineMarkEmailRead,
} from "react-icons/md";
import { IoFilterOutline, IoCheckmark } from "react-icons/io5";
import { AiOutlineMail } from "react-icons/ai";
import Image from "next/image";
import officesyncLogo from "@/public/assets/dashboard-svg/sm-brand-logo.svg";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useListEmailMessagesQuery, useMarkEmailAsReadMutation, useMarkAsUnreadMutation } from "@/lib/api/emailApi";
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
  folder?: "inbox" | "sentitems";
}

const EmailSidebar = ({ searchQuery = "", folder = "inbox" }: EmailSidebarProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  
  const isSentItems = folder === "sentitems";
  
  const urlFilter = useMemo(() => searchParams.get("filter") || "All", [searchParams]);

  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  
  // Pagination state
  const [allMessages, setAllMessages] = useState<Message[]>([]);
  const [skip, setSkip] = useState(0);
  const top = 50;
  
  // Refs for cleanup and tracking
  const observerRef = useRef<IntersectionObserver | null>(null);
  const isMountedRef = useRef(true);

  // Create stable query key
  const queryKey = useMemo(() => 
    `${searchQuery}|${urlFilter}|${folder}`, 
    [searchQuery, urlFilter, folder]
  );
  
  // Reset when query changes (Adjustment during render)
  const [lastQueryKey, setLastQueryKey] = useState(queryKey);
  if (queryKey !== lastQueryKey) {
    setLastQueryKey(queryKey);
    setSkip(0);
    setAllMessages([]);
  }

  //  Fetch emails with proper parameters
  const { data: emailData, isLoading, isFetching } = useListEmailMessagesQuery({
    folder: folder,
    search: searchQuery || undefined,
    filter: !isSentItems && urlFilter !== "All" && urlFilter !== "Unread" ? urlFilter : undefined,
    top,
    skip: searchQuery ? undefined : skip,
    unreadOnly: !isSentItems && urlFilter === "Unread" ? true : undefined,
  });

  // Accumulate messages when data changes (Adjustment during render)
  const [lastEmailData, setLastEmailData] = useState<ListMessagesResponse | undefined>(undefined);
  if (emailData && emailData !== lastEmailData) {
    setLastEmailData(emailData);
    const data = emailData as ListMessagesResponse | undefined;
    if (data?.messages) {
      setAllMessages(prev => {
        // If skip is 0, we should replace (fresh start for this query)
        if (skip === 0) {
          return data.messages;
        }

        // Otherwise, append avoiding duplicates
        const newMessages = data.messages.filter(
          msg => !prev.some(p => p.id === msg.id)
        );
        return [...prev, ...newMessages];
      });
    }
  }

  const [markAsRead, { isLoading: isMarkingRead }] = useMarkEmailAsReadMutation();
  const [markAsUnread, { isLoading: isMarkingUnread }] = useMarkAsUnreadMutation();
  
  const isUpdatingStatus = isMarkingRead || isMarkingUnread;

  //  Handle read/unread toggle
  const handleToggleReadStatus = useCallback(async (e: React.MouseEvent, email: Message) => {
    e.stopPropagation();
    
    if (!isMountedRef.current || isUpdatingStatus) return;
    
    try {
      if (email.isRead) {
        await markAsUnread(email.id).unwrap();
        toast.success("Email marked as unread");
      } else {
        await markAsRead(email.id).unwrap();
        toast.success("Email marked as read");
      }
    } catch (err) {
      if (isMountedRef.current) {
        toast.error("Failed to update status");
        console.error(err);
      }
    }
  }, [markAsRead, markAsUnread, isUpdatingStatus]);

  //  Intersection Observer with proper cleanup
  const lastEmailElementRef = useCallback(
    (node: HTMLDivElement | null) => {
      // Cleanup previous observer
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
      
      // Don't observe while loading
      if (isLoading || isFetching) return;
      
      // Create new observer
      observerRef.current = new IntersectionObserver((entries) => {
        const data = emailData as ListMessagesResponse | undefined;
        
        if (entries[0].isIntersecting && data?.nextLink && isMountedRef.current) {
          setSkip(prev => prev + top);
        }
      });
      
      // Observe the node
      if (node) {
        observerRef.current.observe(node);
      }
    },
    [isLoading, isFetching, emailData]
  );

  //  Update URL parameters
  const updateUrl = useCallback((name: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== "All") {
      params.set(name, value);
    } else {
      params.delete(name);
    }
    router.push(`${pathname}?${params.toString()}`);
  }, [searchParams, pathname, router]);

  //  Handle email click
  const handleEmailClick = useCallback(async (email: Message) => {
    const basePath = isSentItems ? "/sentitems" : "/inbox";
    router.push(`${basePath}/${email.conversationId}`);
    
    // Automatically mark as read if it's currently unread (only for inbox)
    if (!isSentItems && !email.isRead) {
      try {
        await markAsRead(email.id).unwrap();
      } catch (err) {
        console.error("Failed to mark email as read on click:", err);
      }
    }
  }, [router, markAsRead, isSentItems]);

  //  Format time helper
  const formatTime = useCallback((dateTime: string) => {
    const date = new Date(dateTime);
    const now = new Date();
    
    if (date.toDateString() === now.toDateString()) {
      return date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    }
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  }, []);

  //  Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    
    return () => {
      isMountedRef.current = false;
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);

  const filterOptions = useMemo(() => [
    { label: "All", icon: AiOutlineMail },
    { label: "Unread", icon: MdOutlineMarkEmailUnread },
  ], []);

  return (
    <div className="w-full bg-white rounded-lg flex flex-col h-full overflow-hidden">
      <div className="shrink-0 flex items-center justify-between p-3 sm:p-4 border-b border-gray-200 relative">
        <h2 className="text-base sm:text-lg font-semibold text-gray-900">
          {isSentItems ? "Sent Items" : "Inbox"}
        </h2>

        {!isSentItems && (
        <div className="flex items-center gap-1 sm:gap-2">
          <div className="relative">
            <div
              className="cursor-pointer hover:bg-gray-100 p-1.5 sm:p-2 rounded-md"
              onClick={() => setShowFilterDropdown(!showFilterDropdown)}
            >
              <IoFilterOutline className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>

            {showFilterDropdown && (
              <div className="absolute top-12 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-10 w-40">
                {filterOptions?.map((option) => {
                  const IconComponent = option?.icon;
                  return (
                    <div
                      key={option?.label}
                      className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 cursor-pointer text-sm"
                      onClick={() => {
                        updateUrl("filter", option?.label);
                        setShowFilterDropdown(false);
                      }}
                    >
                      {urlFilter === option?.label && (
                        <IoCheckmark className="w-4 h-4 text-blue-600" />
                      )}
                      <IconComponent
                        className={
                          urlFilter === option?.label
                            ? "text-blue-600"
                            : "text-gray-700"
                        }
                      />
                      <span
                        className={
                          urlFilter === option?.label
                            ? "text-blue-600"
                            : "text-gray-700"
                        }
                      >
                        {option?.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        )}
      </div>

      <div className="flex-1 flex flex-col overflow-y-auto scrollbar-thin relative">
        {(isLoading || isFetching) && allMessages?.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-2" />
            <p className="text-sm text-gray-500">Loading emails...</p>
          </div>
        ) : (
          <>
            {allMessages?.map((email, index) => (
              <div
                key={email?.id}
                ref={index === allMessages?.length - 1 ? lastEmailElementRef : null}
                className={`p-3 sm:p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer relative shrink-0 ${!isSentItems && !email?.isRead ? "bg-blue-50/30" : ""}`}
                onClick={() => handleEmailClick(email)}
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
                        className={`text-xs sm:text-sm truncate ${!isSentItems && !email?.isRead
                          ? "font-bold text-gray-900"
                          : "font-medium text-gray-700"
                          }`}
                      >
                        {email?.from?.name || email?.from?.email || "Unknown"}
                      </p>
                      <div className="flex items-center gap-2">
                        {!isSentItems && (
                        <div
                           className={`group/toggle flex items-center justify-center p-1 rounded-full transition-all duration-200 ${isUpdatingStatus ? "opacity-50 cursor-not-allowed" : "hover:bg-white/50 cursor-pointer"}`}
                           onClick={(e) => handleToggleReadStatus(e, email)}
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
                      className={`text-xs sm:text-sm mb-1 truncate ${!isSentItems && !email?.isRead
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

            {allMessages?.length === 0 && !isLoading && !isFetching && (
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