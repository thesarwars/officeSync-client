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

export function GuestRouteGuard() {
  const { isGuest } = useRole();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!isGuest) return;
    const allowed = GUEST_ALLOWED_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    );
    if (!allowed) {
      router.replace("/projects/list");
    }
  }, [isGuest, pathname, router]);

  return null;
}

export default GuestRouteGuard;
