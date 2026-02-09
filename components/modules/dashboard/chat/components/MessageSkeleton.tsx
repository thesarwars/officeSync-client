import React from "react";

const MessageItemSkeleton = ({ isCurrentUser = false }: { isCurrentUser?: boolean }) => (
    <div className={`flex items-end gap-2 ${isCurrentUser ? "flex-row-reverse" : "flex-row"} animate-pulse`}>
        {!isCurrentUser && (
            <div className="w-7 h-7 rounded-full bg-gray-100 flex-shrink-0 mb-1 border border-gray-200" />
        )}
        <div className={`flex flex-col max-w-[85%] sm:max-w-[70%] ${isCurrentUser ? "items-end" : "items-start"}`}>
            <div
                className={`px-3 sm:px-4 py-2 rounded-2xl min-h-[36px] min-w-[120px] ${isCurrentUser
                    ? "bg-blue-50 border border-blue-100"
                    : "bg-gray-50 border border-gray-100"
                    }`}
            >
                <div className="h-3 bg-gray-200 rounded w-full mb-2" />
                <div className="h-3 bg-gray-200 rounded w-3/4" />
            </div>
            {isCurrentUser && (
                <div className="flex items-center gap-1 mt-1">
                    <div className="h-2 bg-gray-100 rounded w-8" />
                    <div className="w-3 h-3 bg-gray-100 rounded-full" />
                </div>
            )}
        </div>
    </div>
);

const MessageSkeleton = () => {
    return (
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4 bg-white">
            <MessageItemSkeleton isCurrentUser={false} />
            <MessageItemSkeleton isCurrentUser={true} />
            <MessageItemSkeleton isCurrentUser={false} />
            <MessageItemSkeleton isCurrentUser={true} />
            <MessageItemSkeleton isCurrentUser={false} />
        </div>
    );
};

export { MessageSkeleton, MessageItemSkeleton };
