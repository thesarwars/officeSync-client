import { useMemo } from "react";

import { useAppSelector } from "@/lib/hook";

// UI AFFORDANCES ONLY. Everything here exists so a control a role cannot use is hidden
// rather than clicked into a 403 the operator has to interpret. `BackofficePermissionsGuard`
// on the backend is the only authority over what a staff account may read; nothing in this
// file is enforcement, and a caller must never treat a `true` here as permission granted.

// Mirrors BACKOFFICE_PERMISSIONS in
// backend/src/modules/back-office/backoffice-permissions.constants.ts. Kept as a literal
// tuple here rather than imported — the client and backend are separate deployables.
export const BACKOFFICE_PERMISSIONS = [
  "billing.read",
  "organizations.read",
  "events.read",
  "events.payload.read",
  "plans.manage",
  "staff.manage",
] as const;

export type BackofficePermission = (typeof BACKOFFICE_PERMISSIONS)[number];

export interface UseBackofficePermissions {
  permissions: string[];
  has: (permission: BackofficePermission) => boolean;
  canReadBilling: boolean;
  canReadOrganizations: boolean;
  canReadEvents: boolean;
  /**
   * `events.payload.read` is what a `read_only` account lacks. The three read flags above
   * are held by every role in the static map, so hiding on them guards against a future
   * narrower role rather than any account that exists now — do not read a `true` as
   * evidence the surface was checked.
   *
   * There is deliberately no `canManageStaff`: `staff.manage` is in the permission
   * vocabulary for a later epic, but no staff-CRUD surface exists at all (accounts are
   * managed out-of-band by `scripts/backoffice-user.ts`), so a flag for it could only ever
   * gate something that does not exist.
   */
  canReadEventPayload: boolean;
  /**
   * `plans.manage`, held only by `finance` and `super_admin`. Unlike the read flags, this
   * one genuinely discriminates among live accounts: `read_only`, `support` and `engineer`
   * can all see the plan catalog and none of them can change it. The Plans page hides its
   * create/edit/retire controls on this, so those roles are not walked into a 403 — the
   * backend guard is still the only thing enforcing it.
   */
  canManagePlans: boolean;
}

/**
 * Reads the permission list `GET /back-office/auth/me` already resolved and
 * BackOfficeLayout wrote into the slice. Deliberately issues no request of its own — a
 * second probe would be a redundant round trip per mounted component.
 *
 * Deny-by-default throughout: no staff object, or an absent/empty `permissions` array,
 * yields false for every flag and never throws.
 */
export const useBackofficePermissions = (): UseBackofficePermissions => {
  const staff = useAppSelector((state) => state.backofficeUser.staff);

  return useMemo(() => {
    // The slice types `permissions` as `string[]`, so this stays a string comparison — no
    // cast to BackofficePermission, which would assert something the server never promised.
    const permissions = staff?.permissions ?? [];

    // Answered from the list the server sent, never re-derived from `role`. The backend's
    // role -> permission map is static code that can change between deploys, so a
    // client-side re-derivation would silently disagree with the guard; the server's answer
    // is the one the guard will use.
    const has = (permission: BackofficePermission): boolean =>
      permissions.includes(permission);

    // No `role` field: callers that want it read `state.backofficeUser.staff.role`
    // directly, as BackOfficeTopbar and BackOfficeBottomNavigation already do. Re-exposing
    // it here would be a second route to the same value.
    return {
      permissions,
      has,
      canReadBilling: has("billing.read"),
      canReadOrganizations: has("organizations.read"),
      canReadEvents: has("events.read"),
      canReadEventPayload: has("events.payload.read"),
      canManagePlans: has("plans.manage"),
    };
  }, [staff]);
};
