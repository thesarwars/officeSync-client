"use client";

import React, { useState } from "react";
import RemainderToolbar from "./RemainderToolbar";
import RemainderList from "./RemainderList";
import CreateRemainderModal from "./CreateRemainderModal";
import { useGetRemindersQuery } from "@/lib/api/remindersApi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ReminderStatus } from "@/types/reminderTypes";

const RemainderPageComponent = () => {
    const [activeTab, setActiveTab] = useState<"todo" | "completed">("todo");
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const statusMap: Record<string, ReminderStatus> = {
        todo: "scheduled",
        completed: "completed",
    };

    const { data: reminders = [], isFetching, error } = useGetRemindersQuery({
        status: statusMap[activeTab],
    });

    return (
        <div className="flex flex-col px-4 pt-6 lg:pb-0 pb-10 md:px-6 lg:pt-0">
            {/* Header Section - Responsive */}
            <div className="flex flex-row items-center justify-between gap-3 mb-6 pt-16 md:pt-0">
                <h1 className="text-xl font-medium text-gray-950">Reminders</h1>

                {/* Create New Reminder Button */}
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                >
                    <span className="text-lg">+</span>
                    <span className="hidden sm:inline">Create New Reminder</span>
                    <span className="sm:hidden">Create</span>
                </button>
            </div>

            {/* Toolbar with tabs */}
            <RemainderToolbar activeTab={activeTab} onTabChange={setActiveTab} />

            {/* Reminder List */}
            <div className="bg-white rounded-lg overflow-hidden min-h-[400px] flex flex-col">
                {isFetching ? (
                    <div className="flex-1 flex items-center justify-center">
                        <LoadingSpinner />
                    </div>
                ) : error ? (
                    <div className="flex-1 flex items-center justify-center text-red-500">
                        Failed to load reminders.
                    </div>
                ) : (
                    <RemainderList reminders={reminders} />
                )}
            </div>

            {/* Create Reminder Modal */}
            <CreateRemainderModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
            />
        </div>
    );
};

export default RemainderPageComponent;
