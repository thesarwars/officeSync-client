/**
 * Processes email HTML content to separate new content from quoted/forwarded content
 * Returns an object with the main content and quoted content separately
 */
export const processEmailContent = (htmlContent: string): { 
  mainContent: string; 
  quotedContent: string | null;
} => {
  if (!htmlContent) {
    return { mainContent: '', quotedContent: null };
  }

  // Common patterns that indicate quoted content in email replies
  const quotedContentPatterns = [
    // Outlook's reply divider
    /<div id="divRplyFwdMsg"[\s\S]*?<\/div>/i,
    // Horizontal rule often used to separate content
    /<hr[^>]*>[\s\S]*$/i,
    // Gmail's quoted content
    /<div class="gmail_quote"[\s\S]*?<\/div>/i,
    // Generic blockquote
    /<blockquote[\s\S]*?<\/blockquote>/i,
  ];

  let mainContent = htmlContent;
  let quotedContent: string | null = null;

  // Try to find and extract quoted content
  for (const pattern of quotedContentPatterns) {
    const match = htmlContent.match(pattern);
    if (match) {
      const matchIndex = match.index || 0;
      mainContent = htmlContent.substring(0, matchIndex);
      quotedContent = match[0];
      break;
    }
  }

  // If we found quoted content, clean up the main content
  if (quotedContent) {
    // Remove trailing whitespace and empty tags
    mainContent = mainContent.trim();
  }

  return {
    mainContent: mainContent || htmlContent,
    quotedContent,
  };
};
