"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import ClockSVGComponent from "@/public/assets/dashboard-svg/Clock";
import CircularCheckbox from "@/components/ui/CircularCheckbox";
import CreateRemainderModal from "./CreateRemainderModal";
import { useCompleteReminderMutation, useGetRemindersQuery } from "@/lib/api/remindersApi";
import { ReminderStatus } from "@/types/reminderTypes";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { toast } from "sonner";

interface RemainderModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const RemainderModal: React.FC<RemainderModalProps> = ({
    isOpen,
    onClose,
}) => {
    const [activeTab, setActiveTab] = useState<"todo" | "done">("todo");
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const statusMap: Record<string, ReminderStatus> = {
        todo: "scheduled",
        done: "completed",
    };

    const [completingIds, setCompletingIds] = useState<Set<string>>(new Set());

    const { data: reminders = [], isFetching } = useGetRemindersQuery({
        status: statusMap[activeTab],
    });

    const [completeReminder] = useCompleteReminderMutation();

    // Get only the 5 most recent reminders
    const recentReminders = useMemo(() => reminders.slice(0, 5), [reminders]);

    const handleToggle = async (id: string, currentStatus: string) => {
        if (currentStatus === "completed" || completingIds.has(id)) return;
        
        setCompletingIds(prev => new Set(prev).add(id));
        try {
            await completeReminder({ id }).unwrap();
            toast.success("Reminder marked as completed");
        } catch {
            toast.error("Failed to complete reminder");
        } finally {
            setCompletingIds(prev => {
                const newSet = new Set(prev);
                newSet.delete(id);
                return newSet;
            });
        }
    };

    const formatTriggerAt = (isoString: string) => {
        const date = new Date(isoString);
        return date.toLocaleString("en-US", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        }).replace(",", " at");
    };

    const calculateTimeAgo = (isoString: string) => {
        const trigger = new Date(isoString);
        const now = new Date();
        const diffInMs = now.getTime() - trigger.getTime();
        const diffInMins = Math.floor(diffInMs / 60000);
        const diffInHours = Math.floor(diffInMins / 60);

        if (diffInMins < 1) return "Just now";
        if (diffInMins < 60) return `${diffInMins} min ago`;
        if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? "s" : ""} ago`;
        return `${Math.floor(diffInHours / 24)} day${Math.floor(diffInHours / 24) > 1 ? "s" : ""} ago`;
    };

    if (!isOpen) return null;

    return (
        <>
            {/* Overlay */}
            <div
                className="fixed inset-0 z-40"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="absolute right-0 top-16 w-[calc(100vw-2rem)] sm:w-[500px] bg-white border border-gray-200 rounded-lg shadow-xl z-50 max-h-[70vh] sm:max-h-[600px] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900">Reminder</h2>
                    <button
                        onClick={onClose}
                        className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                        aria-label="Close"
                    >
                        <X size={20} className="text-gray-600" />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex gap-6 px-4 pt-4 border-b border-gray-200">
                    <button 
                        onClick={() => setActiveTab("todo")}
                        className={`pb-3 text-sm font-medium relative transition-colors ${
                            activeTab === "todo" ? "text-blue-600" : "text-gray-600 hover:text-gray-900"
                        }`}
                    >
                        To Do
                        {activeTab === "todo" && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
                    </button>
                    <button 
                        onClick={() => setActiveTab("done")}
                        className={`pb-3 text-sm font-medium relative transition-colors ${
                            activeTab === "done" ? "text-blue-600" : "text-gray-600 hover:text-gray-900"
                        }`}
                    >
                        Done
                        {activeTab === "done" && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
                    </button>
                </div>

                {/* Reminder List */}
                <div className="max-h-[400px] overflow-y-auto flex flex-col min-h-[100px]">
                    {isFetching ? (
                        <div className="flex-1 flex items-center justify-center p-8">
                            <LoadingSpinner />
                        </div>
                    ) : recentReminders.length === 0 ? (
                        <div className="p-8 text-center text-gray-500 text-sm italic">
                            No reminders in this category
                        </div>
                    ) : (
                        recentReminders.map((reminder) => (
                            <div
                                key={reminder.id}
                                className="p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                            >
                                <div className="flex items-center gap-3">
                                    {/* Custom Circular Checkbox (Toggleable) */}
                                    <CircularCheckbox
                                        checked={reminder.status === "completed"}
                                        isLoading={completingIds.has(reminder.id)}
                                        onChange={() => handleToggle(reminder.id, reminder.status)}
                                    />

                                    {/* Clock Icon */}
                                    <div className="shrink-0 w-10 h-10 flex items-center justify-center rounded-full border border-gray-200">
                                        <ClockSVGComponent className="w-5 h-5" />
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-gray-900 mb-0.5">
                                            {reminder.body}
                                        </p>
                                        <p className="text-xs text-gray-600 mb-1">
                                            {formatTriggerAt(reminder.triggerAt)}
                                        </p>
                                    </div>

                                    {/* Time */}
                                    <span className="text-xs text-gray-500 shrink-0">
                                        {calculateTimeAgo(reminder.triggerAt)}
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-200 flex items-center justify-between">
                    <Link href="/reminders" onClick={onClose}>
                        <button className="text-sm text-gray-600 hover:text-gray-900 font-medium">
                            View All
                        </button>
                    </Link>
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium flex items-center gap-2 transition-colors"
                    >
                        <span className="text-lg">+</span>
                        Create New Reminder
                    </button>
                </div>
            </div>

            {/* Create Reminder Modal */}
            <CreateRemainderModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
            />
        </>
    );
};

export default RemainderModal;
