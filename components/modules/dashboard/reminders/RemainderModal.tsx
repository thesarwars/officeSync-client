"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { mockReminders, formatTimeAgo } from "@/data/reminderData";
import ClockSVGComponent from "@/public/assets/dashboard-svg/Clock";
import CircularCheckbox from "@/components/ui/CircularCheckbox";
import CreateRemainderModal from "./CreateRemainderModal";

interface RemainderModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const RemainderModal: React.FC<RemainderModalProps> = ({
    isOpen,
    onClose,
}) => {
    const [selectedReminders, setSelectedReminders] = useState<Set<string>>(new Set());
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    if (!isOpen) return null;

    // Get only the 5 most recent reminders that are not done
    const recentReminders = mockReminders.filter(r => !r.isDone).slice(0, 5);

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

    return (
        <>
            {/* Overlay */}
            <div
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
                    <button className="pb-3 text-sm font-medium text-blue-600 relative">
                        To Do
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
                    </button>
                    <button className="pb-3 text-sm font-medium text-gray-600 hover:text-gray-900">
                        Done
                    </button>
                </div>

                {/* Reminder List */}
                <div className="max-h-[400px] overflow-y-auto">
                    {recentReminders.map((reminder) => (
                        <div
                            key={reminder.id}
                            className="p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                {/* Custom Circular Checkbox (Toggleable) */}
                                <CircularCheckbox
                                    checked={selectedReminders.has(reminder.id)}
                                    onChange={() => toggleReminder(reminder.id)}
                                />

                                {/* Clock Icon */}
                                <div className="shrink-0 w-10 h-10 flex items-center justify-center rounded-full border border-gray-200">
                                    <ClockSVGComponent className="w-5 h-5" />
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-gray-900 mb-0.5">
                                        {reminder.title}
                                    </p>
                                    <p className="text-xs text-gray-600 mb-1">
                                        {reminder.date} at {reminder.time}
                                    </p>
                                </div>

                                {/* Time */}
                                <span className="text-xs text-gray-500 shrink-0">
                                    {formatTimeAgo(reminder.createdAt)}
                                </span>
                            </div>
                        </div>
                    ))}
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
