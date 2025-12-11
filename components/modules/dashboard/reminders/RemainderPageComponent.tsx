"use client";

import React, { useState } from "react";
import { mockReminders } from "@/data/reminderData";
import RemainderToolbar from "./RemainderToolbar";
import RemainderList from "./RemainderList";
import CreateRemainderModal from "./CreateRemainderModal";

const RemainderPageComponent = () => {
    const [activeTab, setActiveTab] = useState<"todo" | "completed">("todo");
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [selectedReminders, setSelectedReminders] = useState<Set<string>>(new Set());

    const toggleReminder = (id: string) => {
        setSelectedReminders(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    };

    // Filter reminders based on active tab
    const filteredReminders = mockReminders.filter((reminder) => {
        if (activeTab === "todo") return !reminder.isDone;
        if (activeTab === "completed") return reminder.isDone;
        return true;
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
            <div className="bg-white rounded-lg overflow-hidden">
                <RemainderList
                    reminders={filteredReminders}
                    selectedReminders={selectedReminders}
                    onToggleReminder={toggleReminder}
                />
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
