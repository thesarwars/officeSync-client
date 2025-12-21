import { removeTokenFromCookies } from "@/services/authServices";

export const clearSession = async () => {
  // Clear cookies
  await removeTokenFromCookies();

  // Clear local storage and session storage if on client side
  if (typeof window !== "undefined") {
    localStorage.clear();
    sessionStorage.clear();
  }
};
