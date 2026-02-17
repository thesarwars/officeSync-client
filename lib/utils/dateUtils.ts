/**
 * Formats a date string (YYYY-MM-DD) to an ISO string with the current local time.
 * This is useful for sending dates to the API that should preserve the time of creation/update.
 * 
 * @param dateStr - The date string in YYYY-MM-DD format.
 * @returns The ISO string in UTC or null if input is invalid.
 */
export const formatToISOWithCurrentTime = (dateStr: string | null | undefined): string | null => {
  if (!dateStr) return null;
  try {
    const [year, month, day] = dateStr.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    const now = new Date();
    date.setHours(now.getHours(), now.getMinutes(), now.getSeconds(), now.getMilliseconds());
    return date.toISOString();
  } catch (error) {
    console.error("Error formatting date:", error);
    return dateStr;
  }
};
