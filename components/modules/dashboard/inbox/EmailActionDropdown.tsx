/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useRef, useEffect } from "react";
import { HiOutlineDotsHorizontal } from "react-icons/hi";
import { LuAlarmClockCheck } from "react-icons/lu";
import { AiOutlinePlusCircle } from "react-icons/ai";
import { IoLinkOutline, IoSearch } from "react-icons/io5";
import { useSetFollowUpReminderMutation } from "@/lib/api/emailApi";
import { useGetAllTasksQuery, useLinkEmailToTaskMutation } from "@/lib/api/tasksApi";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import useDebounce from "@/hooks/useDebounce";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";

interface EmailActionDropdownProps {
  messageId: string;
  conversationId: string;
  subject: string;
  onCreateTask: () => void;
}

const EmailActionDropdown = ({ messageId, conversationId, subject, onCreateTask }: EmailActionDropdownProps) => {
  const [showMainDropdown, setShowMainDropdown] = useState(false);
  const [showReminderDropdown, setShowReminderDropdown] = useState(false);
  const [showLinkDropdown, setShowLinkDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [page, setPage] = useState(1);
  const [taskData, setTaskData] = useState<{ items: any[], hasMore: boolean }>({ items: [], hasMore: true });
  const [prevSearch, setPrevSearch] = useState("");

  const [setReminder, { isLoading: isSettingReminder }] = useSetFollowUpReminderMutation();
  const [linkEmail, { isLoading: isLinkingEmail }] = useLinkEmailToTaskMutation();
  
  const debouncedSearch = useDebounce(searchQuery, 600);

  const { 
    data: tasksResponse, 
    isLoading: isLoadingTasks, 
    isFetching: isFetchingTasks,
  } = useGetAllTasksQuery({
    search: debouncedSearch,
    limit: 20,
    page
  }, {
    skip: !showLinkDropdown
  });

  const [lastResponse, setLastResponse] = useState<any>(null);

  // Reset when search changes (happens during render to avoid cascading effects)
  if (prevSearch !== debouncedSearch) {
    setPrevSearch(debouncedSearch);
    setPage(1);
    setTaskData({ items: [], hasMore: true });
    setLastResponse(null);
  }

  // Accumulate Tasks during render (preferred pattern over useEffect for state sync)
  if (tasksResponse && tasksResponse !== lastResponse) {
    setLastResponse(tasksResponse);
    const newItems = Array.isArray(tasksResponse.data) ? tasksResponse.data : (Array.isArray(tasksResponse) ? tasksResponse : []);
    const hasMoreItems = newItems.length >= 20; // limit is 20

    setTaskData(prev => {
      if (page === 1) {
        return { items: newItems, hasMore: hasMoreItems };
      }
      const existingIds = new Set(prev.items.map(t => t.id));
      const filteredNew = newItems.filter((t: any) => !existingIds.has(t.id));
      return { 
        items: [...prev.items, ...filteredNew], 
        hasMore: hasMoreItems 
      };
    });
  }

  const handleLoadMore = () => {
    if (taskData.hasMore && !isFetchingTasks && !isLoadingTasks) {
      setPage(prev => prev + 1);
    }
  };

  const { observerRef } = useInfiniteScroll({
    onLoadMore: handleLoadMore,
    hasMore: taskData.hasMore,
    isLoading: isFetchingTasks
  });

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setPage(1);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowMainDropdown(false);
        setShowReminderDropdown(false);
        setShowLinkDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside); //cleanup function
  }, []);

  const handleSetReminder = async (days: string) => {
    try {
    
      // console.log("data",days,messageId);
     await setReminder({
        id: messageId,
        conversationId,
        data: { dueDateString: days },
      }).unwrap();
      // console.log("Follow-up reminder set for",res);
      toast.success(`Follow-up reminder set for ${days}`);
      setShowMainDropdown(false);
      setShowReminderDropdown(false);
    } catch (error: any) {
      console.error("Failed to set reminder:", error);
      toast.error(error?.data?.message || "Failed to set reminder");
    }
  };

  const handleLinkToTask = async (taskId: string | number) => {
    try {
      await linkEmail({
        id: taskId,
        data: {
          messageId,
          subjectSnapshot: subject,
        },
      }).unwrap();
      toast.success("Email linked to task successfully");
      setShowMainDropdown(false);
      setShowLinkDropdown(false);
    } catch (error: any) {
      console.error("Failed to link email to task:", error);
      toast.error(error?.data?.message || "Failed to link email to task");
    }
  };


  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setShowMainDropdown(!showMainDropdown);
        }}
        className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-md transition-colors"
        title="More actions"
      >
        <HiOutlineDotsHorizontal className="w-4 h-4 text-gray-600" />
      </button>

      {showMainDropdown && (
        <div className="absolute right-[-140] md:right-0 sm:left-0 top-10 bg-white border border-gray-200 rounded-lg shadow-lg z-20 w-64 py-1">
          {/* Follow-up Reminder */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowReminderDropdown(!showReminderDropdown);
                setShowLinkDropdown(false);
              }}
              className="flex items-center justify-between w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-2">
                <LuAlarmClockCheck className="w-4 h-4 text-gray-500" />
                <span>Follow-up Reminder</span>
              </div>
              <span className="text-gray-400">{showReminderDropdown ? '‹' : '›'}</span>
            </button>
            
            {showReminderDropdown && (
              <div 
                className="absolute top-full right-0 mt-1 sm:top-0 sm:left-full sm:ml-1 sm:mt-0 bg-white border border-gray-200 rounded-lg shadow-lg z-30 w-44 py-1"
                onClick={(e) => e.stopPropagation()}
              >
                {[1, 2, 3, 4, 5, 6].map((day) => {
                  const value = `${day} day${day > 1 ? "s" : ""}`;
                  return (
                    <button
                      key={day}
                      onClick={() => handleSetReminder(value)}
                      disabled={isSettingReminder}
                      className="flex items-center justify-between w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
                    >
                      <span>{value}</span>
                      <div className="w-4 h-4 rounded-full border-2 border-gray-300" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Create New Task */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onCreateTask();
              setShowMainDropdown(false);
            }}
            className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <AiOutlinePlusCircle className="w-4 h-4 text-gray-500" />
            <span>Create new Task</span>
          </button>

          {/* Link with Existing Task */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowLinkDropdown(!showLinkDropdown);
                setShowReminderDropdown(false);
              }}
              className="flex items-center justify-between w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-2">
                <IoLinkOutline className="w-4 h-4 text-gray-500" />
                <span>Link with Existing Task</span>
              </div>
              <span className="text-gray-400">{showLinkDropdown ? '‹' : '›'}</span>
            </button>

            {showLinkDropdown && (
              <div 
                className="absolute top-full right-0 mt-1 sm:top-0 sm:left-full sm:ml-1 sm:mt-0 bg-white border border-gray-200 rounded-lg shadow-lg z-30 w-64 flex flex-col"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-2 border-b border-gray-100">
                  <div className="relative">
                    <IoSearch className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 w-3.5 h-3.5" />
                    <input
                      type="text"
                      placeholder="Search tasks..."
                      autoFocus
                      className="w-full pl-7 pr-2 py-1.5 text-xs border border-gray-200 rounded focus:outline-none focus:border-blue-500"
                      value={searchQuery}
                      onChange={handleSearchChange}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                </div>
                
                <div className="max-h-60 overflow-y-auto py-1 scrollbar-thin">
                  {isLoadingTasks && page === 1 ? (
                    <div className="flex items-center justify-center p-4">
                      <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                    </div>
                  ) : taskData?.items?.length > 0 ? (
                    <>
                      {taskData?.items?.map((task: any) => (
                        <button
                          key={task?.id}
                          onClick={() => handleLinkToTask(task?.id)}
                          disabled={isLinkingEmail}
                          className="flex flex-col items-start w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 text-left"
                        >
                          <div className="flex items-center gap-2 w-full">
                            {task?.taskIdentifier && (
                              <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1 rounded">
                                {task?.taskIdentifier}
                              </span>
                            )}
                            <span className="font-medium truncate flex-1">{task?.name || task?.taskName}</span>
                          </div>
                          <span className="text-[10px] text-gray-400">
                            {task?.startDate ? new Date(task?.startDate).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric"
                            }) : "Date unknown"}
                          </span>
                        </button>
                      ))}

                      {/* Infinite Scroll & Loading Indicators */}
                      <div className="py-2 px-4">
                        {taskData?.hasMore && observerRef && (
                          <div ref={observerRef as any} key={isFetchingTasks ? 'loading' : 'idle'} className="h-1" />
                        )}
                        
                        {taskData?.hasMore && isFetchingTasks && page > 1 && (
                          <div className="flex items-center justify-center p-2">
                            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                          </div>
                        )}

                        {!taskData?.hasMore && taskData?.items?.length > 0 && (
                          <div className="text-[10px] text-center text-gray-400 font-medium py-1 uppercase tracking-wider">
                            No more tasks
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="px-4 py-3 text-xs text-gray-500 text-center italic">
                      {searchQuery ? "No matches found" : "Tasks empty"}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EmailActionDropdown;
