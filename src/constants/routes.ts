/**
 * Route → permission map.
 *
 * `RequireAuth` resolves the current pathname here (longest prefix wins, so
 * `/campaigns/cmp-1` resolves to `campaigns.view`). Sidebar hiding is only a
 * convenience — this guard is what actually blocks direct URL access.
 */
import type { Permission } from "@/types";

export interface RouteRule {
  prefix: string;
  permission: Permission;
}

export const ROUTE_RULES: RouteRule[] = [
  { prefix: "/dashboard", permission: "dashboard.view" },
  { prefix: "/campaigns", permission: "campaigns.view" },
  { prefix: "/leads", permission: "leads.view" },
  { prefix: "/contacts", permission: "contacts.view" },
  { prefix: "/organizations", permission: "organizations.view" },
  { prefix: "/tasks", permission: "tasks.view" },
  { prefix: "/calendar", permission: "calendar.view" },
  { prefix: "/content", permission: "content.view" },
  { prefix: "/assets", permission: "assets.view" },
  { prefix: "/email-campaigns", permission: "email.view" },
  { prefix: "/social-media", permission: "social.view" },
  { prefix: "/analytics", permission: "analytics.view" },
  { prefix: "/reports", permission: "reports.view" },
  { prefix: "/team", permission: "team.view" },
  { prefix: "/approvals", permission: "approvals.view" },
  { prefix: "/notifications", permission: "notifications.view" },
  { prefix: "/users", permission: "users.view" },
  { prefix: "/roles", permission: "roles.view" },
  { prefix: "/permissions", permission: "roles.view" },
  { prefix: "/audit-logs", permission: "audit.view" },
  { prefix: "/settings", permission: "settings.view" },
  // `/profile` only requires an authenticated session.
];

/** Longest-prefix match: `/campaigns/cmp-1` → `campaigns.view`. */
export function permissionForPath(pathname: string): Permission | null {
  const matches = ROUTE_RULES.filter(
    (rule) => pathname === rule.prefix || pathname.startsWith(`${rule.prefix}/`),
  );
  if (matches.length === 0) return null;
  return matches.reduce((best, rule) =>
    rule.prefix.length > best.prefix.length ? rule : best,
  ).permission;
}
