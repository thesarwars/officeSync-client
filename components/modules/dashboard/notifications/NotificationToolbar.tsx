"use client";

import React from "react";

interface NotificationToolbarProps {
    activeTab: "all" | "new" | "unread";
    onTabChange: (tab: "all" | "new" | "unread") => void;
}

const NotificationToolbar: React.FC<NotificationToolbarProps> = ({
    activeTab,
    onTabChange,
}) => {
    const tabs = [
        { id: "all" as const, label: "All" },
        { id: "new" as const, label: "New" },
        { id: "unread" as const, label: "Unread" },
    ];

    return (
        <div className="border-b border-gray-200 mb-4">
            <div className="flex gap-6">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => onTabChange(tab.id)}
                        className={`pb-3 text-sm font-medium transition-colors relative ${activeTab === tab.id
                                ? "text-blue-600"
                                : "text-gray-600 hover:text-gray-900"
                            }`}
                    >
                        {tab.label}
                        {activeTab === tab.id && (
                            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
                        )}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default NotificationToolbar;
