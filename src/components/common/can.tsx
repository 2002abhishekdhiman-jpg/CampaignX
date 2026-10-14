"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/providers/auth-provider";
import type { Permission, RoleKey } from "@/types";

interface GateProps {
  children: ReactNode;
  /** Rendered when the check fails (defaults to nothing). */
  fallback?: ReactNode;
}

/**
 * Permission-aware rendering:
 *
 * <Can permission="campaigns.create">
 *   <CreateCampaignButton />
 * </Can>
 *
 * Hiding is a UX convenience only — every mutation is independently
 * authorized by the service layer (and the real backend API).
 */
export function Can({
  permission,
  children,
  fallback = null,
}: GateProps & { permission: Permission }) {
  const { can } = useAuth();
  return <>{can(permission) ? children : fallback}</>;
}

/** Alias kept for explicit call sites / backend-parity naming. */
export const PermissionGuard = Can;

/** Role-based gate — use sparingly; prefer granular permissions. */
export function RoleGuard({
  roles,
  children,
  fallback = null,
}: GateProps & { roles: RoleKey[] }) {
  const { user } = useAuth();
  return <>{user && roles.includes(user.role) ? children : fallback}</>;
}
