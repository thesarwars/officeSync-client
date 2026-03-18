"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import RemainderList from "./RemainderList";
import CreateRemainderModal from "./CreateRemainderModal";
import { useGetRemindersQuery } from "@/lib/api/remindersApi";
import { ReminderStatus } from "@/types/reminderTypes";


interface RemainderModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreateModalChange?: (isOpen: boolean) => void;
}

const RemainderModal = ({
    isOpen,
    onClose,
    onCreateModalChange,
}: RemainderModalProps) => {
    const [activeTab, setActiveTab] = useState<"todo" | "done">("todo");
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const handleSetCreateModal = (value: boolean) => {
        setIsCreateModalOpen(value);
        onCreateModalChange?.(value);
    };

    const statusMap: Record<string, ReminderStatus> = {
        todo: "scheduled",
        done: "completed",
    };

    const { data: reminders = [], isFetching } = useGetRemindersQuery({
        status: statusMap[activeTab],
    });

    if (!isOpen) return null;

    return (
        <>
            {/* Overlay */}
            <div
                className="fixed inset-0 z-40"
                onClick={() => { if (!isCreateModalOpen) onClose(); }}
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
                        <div className="p-4 space-y-4 animate-pulse">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <div className="w-5 h-5 rounded-full bg-gray-100" />
                                    <div className="w-10 h-10 rounded-full bg-gray-100" />
                                    <div className="flex-1 space-y-2">
                                        <div className="h-4 bg-gray-100 rounded w-3/4" />
                                        <div className="h-3 bg-gray-100 rounded w-1/4" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <RemainderList 
                            reminders={reminders} 
                            limit={5} 
                            emptyMessage="No reminders in this category"
                            onClose={onClose}
                        />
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
                        onClick={() => handleSetCreateModal(true)}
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
                onClose={() => handleSetCreateModal(false)}
            />
        </>
    );
};

export default RemainderModal;
