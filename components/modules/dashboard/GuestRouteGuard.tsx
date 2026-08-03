"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useRole } from "@/hooks/useRole";

/**
 * Client-side redirect guard for guests (EPIC-02, STORY-017).
 *
 * There is no Next middleware for in-app routing, so a guest could type a URL
 * for a member-only page (/members, /inbox, /settings, /chat, /teams,
 * /calendar…). Those pages would mount member-only queries that the backend
 * 403s — this keeps a guest inside the routes they can actually use. It is a
 * UX guard only; the real access control is the server-side GuestScopeGuard.
 */
const GUEST_ALLOWED_PREFIXES = ["/projects", "/project", "/tasks", "/task", "/settings/profile"];

/**
 * Whether the current path is one a guest may use.
 *
 * Exported so the layout can withhold `children` on a disallowed route instead of
 * mounting them. Redirecting from an effect alone is not enough: the effect runs *after*
 * the first paint, so a guest deep-linking `/members` would mount that page, fire the
 * member-only queries, and flash "You don't have permission…" (previously "Failed to load
 * members") for a frame before the redirect landed — reporting a denial for a page they
 * were never shown, and spending a guaranteed 403 to do it.
 */
export function useIsGuestAllowedRoute(): boolean {
  const { isGuest } = useRole();
  const pathname = usePathname();

  if (!isGuest) return true;
  return GUEST_ALLOWED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function GuestRouteGuard() {
  const { isGuest } = useRole();
  const pathname = usePathname();
  const router = useRouter();
  const allowed = useIsGuestAllowedRoute();

  useEffect(() => {
    if (!isGuest) return;
    if (!allowed) {
      router.replace("/projects/list");
    }
  }, [isGuest, allowed, pathname, router]);

  return null;
}

export default GuestRouteGuard;
