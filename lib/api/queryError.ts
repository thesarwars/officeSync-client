/**
 * Turning an RTK Query error into something a user can act on.
 *
 * A list that renders "Failed to load X. Please try again." for every failure tells the user
 * to retry an action that will never succeed: a `403` is not a transient fault, it is the
 * server saying this account is not allowed to see this. Retrying it forever, or reporting it
 * as a bug, is the behaviour that copy invites.
 *
 * The backend's `RolesGuard` throws `ForbiddenException` with a message naming the roles it
 * wanted ("User does not have required role(s): admin, owner"). That is useful in a log and
 * wrong on a screen — it leaks the authorization model to someone who cannot act on it — so
 * the status is mapped here rather than the server's message being surfaced verbatim.
 */

/**
 * The HTTP status off an RTK Query error, when it has one.
 *
 * The base query's error type is `unknown` to callers, and a `FetchBaseQueryError` can also
 * carry a non-numeric `status` (`'FETCH_ERROR'`, `'PARSING_ERROR'`, `'TIMEOUT_ERROR'`) — those
 * are genuine network faults and correctly fall through to the retry wording.
 */
export const queryErrorStatus = (error: unknown): number | undefined => {
  if (typeof error !== "object" || error === null) return undefined;
  const status = (error as { status?: unknown }).status;
  return typeof status === "number" ? status : undefined;
};

/** True when the request was refused on authorization grounds rather than failing. */
export const isForbiddenError = (error: unknown): boolean =>
  queryErrorStatus(error) === 403;

/**
 * A message for a failed list read. `subject` is the plural noun the screen shows — "members",
 * "guests" — and is interpolated into the sentence, so pass it lowercase.
 */
export const describeListError = (error: unknown, subject: string): string => {
  switch (queryErrorStatus(error)) {
    case 401:
      return "Your session has expired. Sign in again to continue.";
    case 403:
      return `You don't have permission to view ${subject}. Ask a workspace owner or admin if you need access.`;
    case 404:
      return `We couldn't find ${subject} for this workspace.`;
    default:
      return `Failed to load ${subject}. Please try again.`;
  }
};
