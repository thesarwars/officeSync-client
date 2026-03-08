"use client";

import { useState, useCallback } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/lib/store";

import { 
    useGetNotificationsQuery, 
    useMarkAllAsReadMutation,
    useGetNewNotificationsQuery,
    useGetUnreadNotificationsQuery
} from "@/lib/api/notificationApi";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import NotificationToolbar from "./NotificationToolbar";
import NotificationList from "./NotificationList";
import { INotification, NotificationFilter } from "@/types/notificationTypes";
import { toast } from "sonner";

const NotificationPageComponent = () => {
    const [activeTab, setActiveTab] = useState<NotificationFilter>("all");
    const [page, setPage] = useState(1);
    const [allNotifications, setAllNotifications] = useState<INotification[]>([]);
    const [prevActiveTab, setPrevActiveTab] = useState(activeTab);
    const [lastAllData, setLastAllData] = useState<unknown>(null);
    const limit = 10;

    // Watch for new notifications pushed via socket (from notification-listener.tsx)
    // When the version bumps, reset to page 1 so the new notification is fetched and shown.
    const notificationVersion = useSelector((state: RootState) => state.notificationVersion.version);
    const [prevNotificationVersion, setPrevNotificationVersion] = useState(notificationVersion);

    // Queries
    const { data: allData, isLoading: allLoading, isFetching: allFetching, isError: allError } = 
        useGetNotificationsQuery({ page, limit }, { skip: activeTab !== "all" });
    
    const { data: newData, isLoading: newLoading, isError: newError } = 
        useGetNewNotificationsQuery(undefined, { skip: activeTab !== "new" });
    
    const { data: unreadData, isLoading: unreadLoading, isError: unreadError } = 
        useGetUnreadNotificationsQuery(undefined, { skip: activeTab !== "unread" });

    const [markAllAsRead, { isLoading: isMarkingAll }] = useMarkAllAsReadMutation();

    // Sync state during render (replaces useEffect that caused cascading renders/latency)
    if (activeTab !== prevActiveTab) {
        setPrevActiveTab(activeTab);
        if (activeTab === "all") {
            setAllNotifications([]);
            setPage(1);
            setLastAllData(null);
        }
    }

    // Reset to page 1 during render when a new notification arrives via socket
    // This ensures the new item (newest-first on page 1) is always fetched.
    if (notificationVersion !== prevNotificationVersion) {
        setPrevNotificationVersion(notificationVersion);
        if (activeTab === "all") {
            setPage(1);
            setAllNotifications([]);
            setLastAllData(null);
        }
    }

    // Handle "All" tab data accumulation during render
    if (activeTab === "all" && allData && allData !== lastAllData) {
        setLastAllData(allData);
        const newItems = allData.items || [];
        
        if (page === 1) {
            setAllNotifications(newItems);
        } else {
            setAllNotifications(prev => {
                const itemMap = new Map(prev.map(item => [item.id, item]));
                newItems.forEach(item => {
                    itemMap.set(item.id, item); // This will update if exists, appending if not
                });
                return Array.from(itemMap.values()).sort((a, b) => 
                    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                );
            });
        }
    }

    // Determine current state based on tab
    const displayData = activeTab === "all" ? allNotifications : (activeTab === "new" ? newData : unreadData) || [];
    const isLoading = activeTab === "all" ? ((allLoading || allFetching) && page === 1) : (activeTab === "new" ? newLoading : unreadLoading);
    const isError = activeTab === "all" ? allError : (activeTab === "new" ? newError : unreadError);
    const hasMore = (activeTab === "all" && allData?.meta && allNotifications.length > 0) ? allData.meta.page < allData.meta.totalPages : false;

    const { observerRef } = useInfiniteScroll({
        onLoadMore: () => {
            if (activeTab === "all" && hasMore && !allFetching) {
                setPage(prev => prev + 1);
            }
        },
        hasMore,
        isLoading: allFetching,
    });

    const handleUpdateNotification = useCallback((updatedNotification: INotification) => {
        setAllNotifications(prev => 
            prev.map(item => item.id === updatedNotification.id ? updatedNotification : item)
        );
    }, []);

    const handleMarkAllAsRead = useCallback(async () => {
        try {
            await markAllAsRead().unwrap();
            setPage(1);
            setAllNotifications([]);
            setLastAllData(null); // Clear last data to prevent stale accumulation
            toast.success("All notifications marked as read");
        } catch {
            toast.error("Failed to mark all as read");
        }
    }, [markAllAsRead]);

    const handleTabChange = useCallback((tab: string) => {
        setActiveTab(tab as NotificationFilter);
    }, []);

    return (
        <div className="flex flex-col px-4 pt-6 lg:pb-0 pb-10 md:px-6 lg:pt-0">
            {/* Header Section */}
            <div className="flex flex-row items-center justify-between gap-3 mb-6 pt-16 md:pt-0">
                <h1 className="text-xl font-medium text-gray-950">Notifications</h1>
                <button
                    onClick={handleMarkAllAsRead}
                    disabled={isMarkingAll}
                    className="flex px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed rounded-lg text-white text-sm font-medium items-center justify-center gap-2 transition-all min-w-[150px]"
                >
                    {isMarkingAll ? (
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-solid border-white border-r-transparent" />
                    ) : (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    )}
                    <span >{isMarkingAll ? 'Marking...' : 'Mark all as read'}</span>
                </button>
            </div>

            <NotificationToolbar activeTab={activeTab} onTabChange={handleTabChange} />

            <div className="bg-white rounded-lg overflow-hidden border border-gray-100 shadow-sm">
                <NotificationList 
                    notifications={displayData} 
                    isLoading={isLoading}
                    isError={isError}
                    hasMore={hasMore}
                    hideFooter={activeTab !== "all"}
                    onUpdateNotification={handleUpdateNotification}
                />
                
                {activeTab === "all" && <div ref={observerRef} className="h-4 w-full" />}
                
                {allFetching && page > 1 && (
                    <div className="py-4 text-center">
                        <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-solid border-blue-600 border-r-transparent" />
                    </div>
                )}
            </div>
        </div>
    );
};

export default NotificationPageComponent;
