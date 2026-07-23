"use client";

import { useAppSelector } from "@/lib/hook";

/**
 * The active workspace is whatever the current JWT is scoped to, mirrored in
 * redux as `user.tenantId` (updated on login and on switch).
 */
export function useActiveWorkspace() {
  const user = useAppSelector((state) => state.user.user);
  return {
    activeWorkspaceId: user?.tenantId ?? null,
    role: user?.role ?? null,
  };
}
