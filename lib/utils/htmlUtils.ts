/**
 * Checks if an HTML string is effectively empty (e.g., only contains empty tags like <p></p> or <br>)
 */
export const isHtmlEmpty = (html: string | null | undefined): boolean => {
  if (!html) return true;
  
  // Remove all HTML tags and trim
  const stripped = html.replace(/<[^>]*>/g, "").trim();
  
  // Also check for common empty patterns like <p></p> or <p><br></p>
  // if stripping tags results in an empty string, it's effectively empty
  // unless it contains something like an image or iframe which we don't expect in summary
  return stripped === "" || stripped === "&nbsp;";
};

export interface TruncatedHtml {
  content: string;
  wasTruncated: boolean;
}

/**
 * Truncates an HTML string by preserving basic formatting and structure.
 * Returns an object with the content and a truncation flag.
 */
export const truncateHtml = (html: string | null | undefined, limit: number = 200): TruncatedHtml => {
  if (!html || isHtmlEmpty(html)) return { content: "", wasTruncated: false };
  
  let processed = html;

  // Replace bulky block-level tags like tables with spaces
  processed = processed.replace(/<(table|tr|td|blockquote|article|section)[^>]*>/gi, " ");
  
  // Keep structural and formatting tags: b, strong, i, em, u, span, h1-h3, p, br, ul, ol, li
  // Strip all other tags
  processed = processed.replace(/<(?!(\/?(b|strong|i|em|u|span|h[1-3]|p|br|ul|ol|li)))\/?[a-z][a-z0-9]*[^>]*>/gi, "");
  
  // Condense multiple spaces and trim
  processed = processed.replace(/\s{2,}/g, " ").trim();
  
  if (processed.length <= limit) {
    return { content: processed, wasTruncated: false };
  }
  
  // Simple truncation
  return { 
    content: processed.substring(0, limit).trim(),
    wasTruncated: true 
  };
};
