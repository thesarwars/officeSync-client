import React from "react";

/**
 * Utility to detect URLs starting with http://, https://, or www. 
 * and render them as clickable links that open in a new tab.
 * 
 * Returns an array of strings and React elements to avoid dangerouslySetInnerHTML.
 */
export const linkifyText = (text: string, isCurrentUser?: boolean): (string | React.ReactElement)[] => {
  if (!text) return [];

  // Regex to match URLs starting with http://, https://, or www.
  const urlRegex = /(https?:\/\/[^\s]+|www\.[^\s]+)/gi;

  const parts = text.split(urlRegex);
  
  return parts.map((part, index) => {
    if (part.match(urlRegex)) {
      const url = part.startsWith("www.") ? `https://${part}` : part;
      return (
        <a
          key={index}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={`${
            isCurrentUser 
              ? "text-blue-100 hover:text-white" 
              : "text-blue-600 hover:text-blue-700"
          } underline break-all inline-block`}
          onClick={(e) => e.stopPropagation()}
        >
          {part}
        </a>
      );
    }
    return part;
  });
};
