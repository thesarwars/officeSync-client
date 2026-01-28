"use client";

import React from "react";
import { IReminder } from "@/types/reminderTypes";
import ClockSVGComponent from "@/public/assets/dashboard-svg/Clock";
import CircularCheckbox from "@/components/ui/CircularCheckbox";
import { useCompleteReminderMutation } from "@/lib/api/remindersApi";
import { toast } from "sonner";

interface RemainderListProps {
    reminders: IReminder[];
}

const RemainderList: React.FC<RemainderListProps> = ({
    reminders,
}) => {
    const [completeReminder] = useCompleteReminderMutation();
    const [completingIds, setCompletingIds] = React.useState<Set<string>>(new Set());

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
        const diffInSecs = Math.floor(diffInMs / 1000);
        const diffInMins = Math.floor(diffInSecs / 60);
        const diffInHours = Math.floor(diffInMins / 60);

        if (diffInMins < 1) return "Just now";
        if (diffInMins < 60) return `${diffInMins} min ago`;
        if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? "s" : ""} ago`;
        return `${Math.floor(diffInHours / 24)} day${Math.floor(diffInHours / 24) > 1 ? "s" : ""} ago`;
    };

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
                        <p className="text-xs text-gray-600">
                            {formatTriggerAt(reminder.triggerAt)}
                        </p>
                    </div>

                    {/* Time */}
                    <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs text-gray-500">
                            {calculateTimeAgo(reminder.triggerAt)}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default RemainderList;
