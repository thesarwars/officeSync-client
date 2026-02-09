import React from "react";

interface TypingIndicatorProps {
  typingUsers: { userId: string; displayName: string }[];
}

const TypingIndicator: React.FC<TypingIndicatorProps> = ({ typingUsers }) => {
  if (!typingUsers || typingUsers?.length === 0) return null;
//  console.log("typingUsers",typingUsers)
  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm border-t border-gray-100 italic transition-all duration-300 animate-in fade-in slide-in-from-bottom-2">
      <div className="flex gap-1 items-center h-4">
        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-duration:0.8s] [animation-delay:-0.3s]"></span>
        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-duration:0.8s] [animation-delay:-0.15s]"></span>
        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-duration:0.8s]"></span>
      </div>
      <span className="text-[11px] text-gray-500 font-medium">
        {typingUsers?.map(u => u?.displayName)?.join(", ")} {typingUsers?.length === 1 ? "is" : "are"} typing...
      </span>
    </div>
  );
};

export default TypingIndicator;
