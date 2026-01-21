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
