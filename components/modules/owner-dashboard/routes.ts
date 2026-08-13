/**
 * Where a staff session lands when no specific destination was asked for.
 *
 * This used to be `/backOffice/dashboard`. That page's revenue, activity and KPI panels
 * were fixture-backed end to end, so the route and its components were deleted rather
 * than relabelled — EPIC-06 allows such panels to be shown as preview data *or* hidden,
 * and there is no honest third option while the real analytics epic is unwritten.
 *
 * `/backOffice/subscriptions` replaces it as the landing page: it is the first live,
 * API-backed panel in the sidebar, and `billing.read` is held by every role in the
 * backend's static permission map, so no role can land somewhere it is refused.
 *
 * Kept in one place because the sign-in redirect and the post-password-rotation redirect
 * must agree — a second copy is how one of them ends up pointing at a route that is gone.
 */
export const BACKOFFICE_HOME = "/backOffice/subscriptions";
