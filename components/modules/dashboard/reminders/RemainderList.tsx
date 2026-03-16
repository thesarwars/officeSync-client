"use client";

import React, { useState } from "react";
import moment from "moment";
import { IReminder } from "@/types/reminderTypes";
import ClockSVGComponent from "@/public/assets/dashboard-svg/Clock";
import CircularCheckbox from "@/components/ui/CircularCheckbox";
import { useCompleteReminderMutation } from "@/lib/api/remindersApi";
import { toast } from "sonner";
import SafeHtml from "@/components/shared/SafeHtml";
import { useRouter } from "next/navigation";


interface RemainderListProps {
    reminders: IReminder[];
    limit?: number;
    emptyMessage?: string;
    onClose?: () => void;
}

const RemainderList = ({
    reminders,
    limit,
    emptyMessage = "No reminders found",
    onClose,
}: RemainderListProps) => {
    const [completeReminder] = useCompleteReminderMutation();
    const [completingIds, setCompletingIds] = useState<Set<string>>(new Set());
    const router = useRouter();

    const handleNavigate = (reminder: IReminder) => {
        if (reminder?.type === "email_followup" && reminder?.conversationId) {
            router.push(`/inbox/${reminder?.conversationId}`);
            onClose?.();
        }
    };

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
        return moment(isoString).fromNow();
    };

    const displayedReminders = limit ? reminders?.slice(0, limit) : reminders;

    if (displayedReminders?.length === 0) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500 text-sm italic">{emptyMessage}</p>
            </div>
        );
    }

    return (
        <div className="space-y-0">
            {displayedReminders?.map((reminder, idx) => (
                <div
                    key={reminder?.id || `rem-${idx}`}
                    className="flex items-center gap-3 p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                    {/* Custom Circular Checkbox (Toggleable) */}
                    <CircularCheckbox
                        checked={reminder?.status === "completed"}
                        isLoading={completingIds.has(reminder?.id)}
                        onChange={() => handleToggle(reminder?.id, reminder?.status)}
                    />

                    {/* Clock Icon */}
                    <div className="shrink-0 w-10 h-10 flex items-center justify-center rounded-full border border-gray-200">
                        <ClockSVGComponent className="w-5 h-5" />
                    </div>

                    {/* Content */}
                    <div 
                        className={`flex-1 min-w-0 ${reminder?.type === "email_followup" ? "cursor-pointer hover:bg-gray-100/50 p-1 rounded transition-colors" : ""}`}
                        onClick={() => handleNavigate(reminder)}
                    >
                        <SafeHtml
                            html={
                                reminder?.type === "email_followup" 
                                    ? "Email followup" 
                                    : (reminder?.title || "General reminder")
                            }
                            className="text-sm font-semibold text-gray-900 mb-0.5"
                        />
                        <p className="text-xs text-gray-600">
                            {formatTriggerAt(reminder?.triggerAt)}
                        </p>
                    </div>

                    {/* Time */}
                    <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs text-gray-500">
                            {calculateTimeAgo(reminder?.triggerAt)}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default RemainderList;
