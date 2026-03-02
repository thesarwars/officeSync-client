export const formatToISOWithCurrentTime = (dateStr: string | null | undefined): string | null => {
  if (!dateStr) return null;
  try {
    const [year, month, day] = dateStr.split("-").map(Number);
    
  
    const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
    
    return date.toISOString();
  } catch (error) {
    console.error("Error formatting date:", error);
    return dateStr;
  }
};