import { toast } from "sonner";

/**
 * Machine codes the backend attaches to a blocked limit/feature action
 * (EPIC-03). The exception filter copies `code` onto the error body so the
 * client can show a specific upgrade prompt instead of a generic error.
 */
export const ENTITLEMENT_MESSAGES: Record<string, string> = {
  LIMIT_PROJECTS: "You've reached your project limit — upgrade your plan to add more.",
  LIMIT_TASKS: "You've reached your task limit — upgrade your plan to add more.",
  LIMIT_USERS: "You've reached your member limit — upgrade your plan to add more.",
  LIMIT_GUESTS: "Guests aren't available on your current plan — upgrade to invite guests.",
  LIMIT_STORAGE: "You're out of storage on your current plan — upgrade for more space.",
  FEATURE_DISABLED: "This feature isn't available on your current plan — upgrade to enable it.",
};

/** The entitlement code on an RTK Query / axios error, if any. */
export function entitlementCode(err: unknown): string | undefined {
  const code = (err as { data?: { code?: unknown } })?.data?.code;
  return typeof code === "string" && code in ENTITLEMENT_MESSAGES ? code : undefined;
}

/**
 * If `err` is an entitlement block, show its upgrade toast and return true;
 * otherwise return false so the caller can handle it normally.
 */
export function showEntitlementToast(err: unknown): boolean {
  const code = entitlementCode(err);
  if (!code) return false;
  toast.error(ENTITLEMENT_MESSAGES[code]);
  return true;
}
