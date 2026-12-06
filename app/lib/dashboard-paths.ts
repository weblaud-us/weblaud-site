/**
 * Paths served by the other app on this domain, weblaud-dashboard: the admin
 * panel, the client portal and the emailed-link pages. nginx routes them
 * there (and vite.config.ts's dev proxy does locally).
 *
 * A link to one must be a full page load (`<Link reloadDocument>` or `<a>`).
 * A client-side navigation would ask this app for route data it does not
 * have.
 */
export const DASHBOARD_PATH_PREFIXES = ["/portal", "/cpadmin", "/sign", "/email-preferences"];

export function isDashboardPath(href: string): boolean {
  const path = href.split(/[?#]/)[0];
  return DASHBOARD_PATH_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));
}
