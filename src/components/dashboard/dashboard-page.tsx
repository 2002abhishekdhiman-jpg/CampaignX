"use client";

import { RoleDashboard } from "./role-dashboards";

/**
 * Dashboard route — delegates to the role-specific dashboard registry so
 * Super Admin / Admin / Campaign Manager / Marketing Manager / Team Member
 * and Viewer each get a genuinely different dashboard.
 */
export function DashboardPage() {
  return <RoleDashboard />;
}
