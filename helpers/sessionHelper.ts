

import { removeTokenFromCookies } from "@/services/authServices";

export const clearSession = async () => {
  // Clear cookies via server action (includes accessToken, refreshToken, and onboarding_finished)
  await removeTokenFromCookies();

  // Clear local storage and session storage on client side
  if (typeof window !== "undefined") {
    // Clear all localStorage
    localStorage.clear();
    
    // Clear all sessionStorage
    sessionStorage.clear();
    
    // Redirect to login page
    window.location.href = "/login";
  }
};



