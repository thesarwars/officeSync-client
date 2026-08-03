/**
 * The organization billing detail route (STORY-035). Both back-office tables link here,
 * so the path is spelled once — when that screen lands and the segment moves, the rows
 * follow it instead of quietly 404ing from two separate string literals.
 *
 * `encodeURIComponent` for the same reason `backofficeApi` uses it on every `tenantId`:
 * the value reaches this helper from an API payload, and one carrying `?` or `#` would
 * otherwise rewrite the href into a different route with an invisible query/fragment.
 */
export const organizationDetailHref = (tenantId: string): string =>
  `/backOffice/organizations/${encodeURIComponent(tenantId)}`;
