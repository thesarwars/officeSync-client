import { removeBackofficeTokensFromCookies } from "@/services/backofficeAuthServices";

/**
 * Contrast with `clearSession()` (helpers/sessionHelper.ts): that helper calls
 * `localStorage.clear()` / `sessionStorage.clear()` unconditionally, which is safe only
 * because it assumes the customer app owns the entire browser storage for its origin.
 * The back office and the customer app are served from the same origin (path-based
 * routing under `/backOffice/*`, not a subdomain — see ADR-001), so a blunt `clear()`
 * here would also wipe the customer's persisted `auth`/`user`/`onboarding`/
 * `integrationRedirect` state and log out whatever customer session happens to be
 * active in the same browser tab. That is unusable for us: a staff member's session
 * expiring must never be able to sign a customer out.
 *
 * Instead this only removes the one localStorage key redux-persist uses for the
 * back-office slice (`persist:backofficeUser`, from the `key: "backofficeUser"`
 * persistReducer in lib/store.ts) and the back-office cookies.
 */
export const clearBackofficeSession = async () => {
  // `try`/`finally`, because the local teardown must happen even if the server action
  // fails. Awaiting the cookie clear first and letting it throw — offline, a 500, a deploy
  // mid-flight — would skip both the localStorage removal and the redirect, so the operator
  // clicks "Sign out", nothing visibly happens, and every credential survives. Every caller
  // invokes this without awaiting, so the rejection would also be unhandled.
  try {
    // Clear cookies via server action (boAccessToken + boRefreshToken only).
    await removeBackofficeTokensFromCookies();
  } catch (error: unknown) {
    console.error("Failed to clear back-office cookies; clearing locally anyway", error);
  } finally {
    if (typeof window !== "undefined") {
      // Only the back-office persisted slice — never localStorage.clear().
      localStorage.removeItem("persist:backofficeUser");

      // A hard navigation, so the whole redux store (including any in-memory
      // backofficeApi cache) is discarded along with the page.
      window.location.href = "/backOffice/signIn";
    }
  }
};
