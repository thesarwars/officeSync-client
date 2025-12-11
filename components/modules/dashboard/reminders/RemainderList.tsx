"use client";

import React from "react";
import { IReminder } from "@/types/reminderTypes";
import { formatTimeAgo } from "@/data/reminderData";
import ClockSVGComponent from "@/public/assets/dashboard-svg/Clock";
import CircularCheckbox from "@/components/ui/CircularCheckbox";

interface RemainderListProps {
    reminders: IReminder[];
    selectedReminders: Set<string>;
    onToggleReminder: (id: string) => void;
}

const RemainderList: React.FC<RemainderListProps> = ({
    reminders,
    selectedReminders,
    onToggleReminder,
}) => {
    if (reminders.length === 0) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500 text-sm">No reminders found</p>
            </div>
        );
    }

    return (
        <div className="space-y-0">
            {reminders.map((reminder) => (
                <div
                    key={reminder.id}
                    className="flex items-center gap-3 p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                    {/* Custom Circular Checkbox (Toggleable) */}
                    <CircularCheckbox
                        checked={selectedReminders.has(reminder.id)}
                        onChange={() => onToggleReminder(reminder.id)}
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
                        <p className="text-xs text-gray-600">
                            {reminder.date} at {reminder.time}
                        </p>
                    </div>

                    {/* Time */}
                    <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs text-gray-500">
                            {formatTimeAgo(reminder.createdAt)}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default RemainderList;
