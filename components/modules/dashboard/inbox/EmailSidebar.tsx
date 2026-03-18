"use client";
import React, { useEffect, useState, useRef, useCallback, useMemo } from "react";
import {
  MdOutlineMarkEmailUnread,
} from "react-icons/md";
import { IoFilterOutline, IoCheckmark } from "react-icons/io5";
import { AiOutlineMail } from "react-icons/ai";
import { useRouter, useSearchParams, usePathname, useParams } from "next/navigation";
import { useListEmailMessagesQuery, useMarkEmailAsReadMutation, useMarkAsUnreadMutation, useEmailUnreadCountQuery } from "@/lib/api/emailApi";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import EmailItem from "./EmailItem";
import { useSocketContext } from "@/providers/socket-provider";
import { EmailNewEvent } from "@/types/socket-types";
import { updateUnreadCountCache } from "@/lib/utils/RtkQueryEmailCacheUpdate";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/lib/store";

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
  const params = useParams();
  const activeConversationId = params?.id as string;
  const dispatch = useDispatch<AppDispatch>();
  
  const isSentItems = folder === "sentitems";
  const urlFilter = useMemo(() => searchParams.get("filter") || "All", [searchParams]);

  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  
  // Pagination & List state
  const [allMessages, setAllMessages] = useState<Message[]>([]);
  const [skip, setSkip] = useState(0);
  const top = 50; 
  
  // Refs
  const observerRef = useRef<IntersectionObserver | null>(null);
  const isMountedRef = useRef(true);

  // Query Key for cache tracking
  const queryKey = useMemo(() => 
    `${searchQuery}|${urlFilter}|${folder}`, 
    [searchQuery, urlFilter, folder]
  );
  
  // 1. Fetch emails
  const { data: emailData, isLoading, isFetching, isError, error, refetch } = useListEmailMessagesQuery({
    folder: folder,
    search: searchQuery || undefined,
    filter: !isSentItems && urlFilter !== "All" && urlFilter !== "Unread" ? urlFilter : undefined,
    top,
    skip: searchQuery ? undefined : skip,
    unreadOnly: !isSentItems && urlFilter === "Unread" ? true : undefined,
  });

  // Fetch total unread count
  const { data: unreadCountData } = useEmailUnreadCountQuery(undefined, {
    skip: isSentItems
  });
  const totalUnreadCount = unreadCountData?.unreadCount  || 0;

  // 2. Identify changes via Sync Key
  const currentSyncKey = useMemo(() => {
    if (!emailData?.messages) return null;
    const items = emailData.messages as Message[];
    const firstFive = items.slice(0, 5).map((m: Message) => `${m.id}-${m.isRead}`).join(",");
    return `${queryKey}|${firstFive}|${emailData.totalCount}`;
  }, [emailData?.messages, emailData?.totalCount, queryKey]);

  const [lastSyncKey, setLastSyncKey] = useState<string | null>(null);

  // 3. Reset logic (Adjustment during render)
  const [lastQueryKey, setLastQueryKey] = useState(queryKey);
  if (queryKey !== lastQueryKey) {
    setLastQueryKey(queryKey);
    setSkip(0);
    setAllMessages([]);
    setLastSyncKey(null);
    // Note: Can't touch ref here, will handle in Sync Effect
  }

  // 4. Data Sync: Merge incoming pages without resetting scroll (Adjustment during render)
  if (emailData && currentSyncKey !== lastSyncKey) {
    setLastSyncKey(currentSyncKey);
    const data = emailData as ListMessagesResponse;
    
    if (data.messages) {
      setAllMessages(prev => {
        if (skip === 0) return data.messages;

        const existingIds = new Set(prev.map(m => m.id));
        const uniqueIncoming = data.messages.filter(m => !existingIds.has(m.id));
        
        if (uniqueIncoming.length === 0) return prev;

        const merged = [...prev, ...uniqueIncoming];
        return merged.sort((a, b) => 
          new Date(b.receivedDateTime).getTime() - new Date(a.receivedDateTime).getTime()
        );
      });
    }
  }

  // Mutations
  const [markAsRead, { isLoading: isMarkingRead }] = useMarkEmailAsReadMutation();
  const [markAsUnread, { isLoading: isMarkingUnread }] = useMarkAsUnreadMutation();
  const isUpdatingStatus = isMarkingRead || isMarkingUnread;

  //  Handle read/unread toggle
  const handleToggleReadStatus = useCallback(async (e: React.MouseEvent, email: Message) => {
    e.stopPropagation();
    if (!isMountedRef.current || isUpdatingStatus) return;
    
    // Optimistic local update
    const newIsRead = !email.isRead;
    setAllMessages(prev => prev.map(m => m.id === email.id ? { ...m, isRead: newIsRead } : m));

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
        // Rollback on error
        setAllMessages(prev => prev.map(m => m.id === email.id ? { ...m, isRead: !newIsRead } : m));
        toast.error("Failed to update status");
        console.error(err);
      }
    }
  }, [markAsRead, markAsUnread, isUpdatingStatus]);

  //  Intersection Observer for Pagination
  const lastEmailElementRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (observerRef.current) observerRef.current.disconnect();
      if (isLoading || isFetching) return;
      
      observerRef.current = new IntersectionObserver((entries) => {
        const data = emailData as ListMessagesResponse | undefined;
        if (entries[0].isIntersecting && data?.nextLink && isMountedRef.current) {
          setSkip(prev => prev + top);
        }
      });
      
      if (node) observerRef.current.observe(node);
    },
    [isLoading, isFetching, emailData, top]
  );

  const { socket, isConnected } = useSocketContext();

  // Socket Listener for Real-Time Arrival (Hybrid Upsert)
  useEffect(() => {
    if (!socket || !isConnected || isSentItems) return;

    const handleNewEmail = (event: EmailNewEvent) => {
      const newMessage: Message = {
        id: event?.messageId, // Correct field from socket-types
        conversationId: event?.conversationId,
        subject: event?.subject,
        from: {
          email: event?.from.emailAddress.address,
          name: event?.from.emailAddress.name || event?.from.emailAddress.address,
        },
        bodyPreview: event?.bodyPreview || "", 
        isRead: event?.isRead || false,
        receivedDateTime: event?.receivedDateTime,
      };

      setAllMessages((prev) => {
        if (prev.some(m => m.id === newMessage.id)) return prev;
        
        // Update global unread count if it's a new unread email
        if (!newMessage.isRead) {
          updateUnreadCountCache(dispatch, 1);
        }
        
        const updated = [newMessage, ...prev];
        return updated.sort((a, b) => 
          new Date(b.receivedDateTime).getTime() - new Date(a.receivedDateTime).getTime()
        );
      });
    };

    socket.on('email:new', handleNewEmail);
    return () => {
      socket.off('email:new', handleNewEmail);
    };
  }, [socket, isConnected, isSentItems, dispatch]);

  // URL Updates
  const updateUrl = useCallback((name: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== "All") params.set(name, value);
    else params.delete(name);
    router.push(`${pathname}?${params.toString()}`);
  }, [searchParams, pathname, router]);

  // Navigation
  const handleEmailClick = useCallback(async (email: Message) => {
    const basePath = isSentItems ? "/sentitems" : "/inbox";
    router.push(`${basePath}/${email.conversationId}`);
    if (!isSentItems && !email.isRead) {
      try { await markAsRead(email.id).unwrap(); }
      catch (err) { console.error("Failed to mark email as read:", err); }
    }
  }, [router, markAsRead, isSentItems]);

  // Format Time
  const formatTime = useCallback((dateTime: string) => {
    const date = new Date(dateTime);
    const now = new Date();
    if (date.toDateString() === now.toDateString()) {
      return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
    }
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }, []);

  // Lifecycle
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (observerRef.current) observerRef.current.disconnect();
    };
  }, []);

  const filterOptions = useMemo(() => [
    { label: "All", icon: AiOutlineMail },
    { label: "Unread", icon: MdOutlineMarkEmailUnread },
  ], []);

  const showMainLoading = isLoading || (isFetching && (skip === 0 || !skip));

  return (
    <div className="w-full bg-white rounded-lg flex flex-col h-full overflow-hidden">
      <div className="shrink-0 flex items-center justify-between p-3 sm:p-4 border-b border-gray-200 relative">
        <h2 className="text-base sm:text-lg font-semibold text-gray-900 flex items-center gap-2">
          {isSentItems ? "Sent Items" : "Inbox"}
          {!isSentItems && totalUnreadCount > 0 && (
            <span className="bg-red-600 text-white text-[9px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center leading-none text-center">
              {totalUnreadCount > 99 ? "99+" : totalUnreadCount}
            </span>
          )}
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
        {showMainLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-2" />
            <p className="text-sm text-gray-500">
              {searchQuery ? "Searching emails..." : "Loading emails..."}
            </p>
          </div>
        ) : isError ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-12 h-12 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-4">
               <AiOutlineMail size={24} className="opacity-50" />
            </div>
            <p className="text-sm font-medium text-gray-900">Failed to load emails</p>
            <p className="text-xs text-gray-500 mt-1 max-w-[200px]">
              { (error as { data?: { message?: string } })?.data?.message || "Please check your connection and try again." }
            </p>
            <button 
              onClick={() => refetch()}
              className="mt-4 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium rounded-md transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            {allMessages?.length > 0 ? (
              <>
                {allMessages?.map((email, index) => (
                  <EmailItem
                    key={email?.id}
                    ref={
                      index === allMessages?.length - 1
                        ? lastEmailElementRef
                        : null
                    }
                    email={email}
                    isSentItems={isSentItems}
                    isUpdatingStatus={isUpdatingStatus}
                    isActive={email.conversationId === activeConversationId}
                    onEmailClick={handleEmailClick}
                    onToggleReadStatus={handleToggleReadStatus}
                    formatTime={formatTime}
                  />
                ))}

                {isFetching && skip > 0 && (
                  <div className="p-4 flex items-center justify-center border-t border-gray-50">
                    <Loader2 className="w-5 h-5 animate-spin text-blue-600 mr-2" />
                    <span className="text-xs text-gray-500">Loading more...</span>
                  </div>
                )}
              </>
            ) : (
              <div className="p-12 text-center flex flex-col items-center justify-center h-full">
                <div className="w-16 h-16 bg-gray-50 text-gray-300 rounded-full flex items-center justify-center mb-4">
                   <AiOutlineMail size={32} />
                </div>
                <p className="text-sm font-medium text-gray-900">
                  {searchQuery ? "No search results" : "No emails found"}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {searchQuery 
                    ? `We couldn't find anything matching "${searchQuery}"`
                    : `Your ${isSentItems ? 'sent folder' : 'inbox'} is currently empty.`}
                </p>
                {searchQuery && (
                   <button 
                     onClick={() => router.push(pathname)}
                     className="mt-4 text-xs text-blue-600 hover:underline font-medium"
                   >
                     Clear search
                   </button>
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