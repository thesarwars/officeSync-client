"use client";

import React from "react";

interface RemainderToolbarProps {
    activeTab: "todo" | "completed";
    onTabChange: (tab: "todo" | "completed") => void;
}

const RemainderToolbar: React.FC<RemainderToolbarProps> = ({
    activeTab,
    onTabChange,
}) => {
    const tabs = [
        { id: "todo" as const, label: "To Do" },
        { id: "completed" as const, label: "Completed" },
    ];

    return (
        <div className=" mb-4">
            <div className="flex gap-6">
                {tabs?.map((tab) => (
                    <button
                        key={tab?.id}
                        onClick={() => onTabChange(tab?.id)}
                        className={`pb-3 text-sm font-medium transition-colors relative ${activeTab === tab?.id
                                ? "text-blue-600"
                                : "text-gray-600 hover:text-gray-900"
                            }`}
                    >
                        {tab?.label}
                        {activeTab === tab?.id && (
                            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
                        )}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default RemainderToolbar;
