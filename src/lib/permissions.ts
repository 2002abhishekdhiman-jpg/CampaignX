/**
 * Centralized authorization engine.
 *
 * Every permission decision in CampaignX flows through here — UI (`<Can/>`,
 * guards) and the service layer (the stand-in for backend authorization)
 * both call these helpers. Never compare `user.role === "..."` in components.
 */
import { ApiError } from "@/lib/api/client";
import { ALL_PERMISSIONS, ROLE_PERMISSIONS } from "@/constants/permissions";
import type { Permission, RoleKey, User } from "@/types";

/** Canonical hierarchy order — used for display and test matrices. */
export const ROLE_ORDER: RoleKey[] = [
  "super-admin",
  "admin",
  "campaign-manager",
  "marketing-manager",
  "team-member",
  "viewer",
];

/** Roles whose data is scoped to records assigned to the user. */
export const SCOPED_ROLES: RoleKey[] = ["team-member"];

export function isScopedRole(role: RoleKey): boolean {
  return SCOPED_ROLES.includes(role);
}

/** Does a role hold a permission (role → permission map only)? */
export function roleHasPermission(role: RoleKey, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

/**
 * Effective permission list:
 *   role permissions + user grants − user revokes
 *
 * Super Admin is locked to full access (it is the root of the hierarchy and
 * cannot be locked out of the system it administers).
 */
export function effectivePermissions(
  user: Pick<User, "role" | "grants" | "revokes"> | null | undefined,
): Permission[] {
  if (!user) return [];
  if (user.role === "super-admin") return [...ALL_PERMISSIONS];

  const base = ROLE_PERMISSIONS[user.role] ?? [];
  const merged = new Set<Permission>(base);
  for (const grant of user.grants ?? []) merged.add(grant);
  for (const revoke of user.revokes ?? []) merged.delete(revoke);
  return [...merged];
}

/** Effective permission set — O(1) lookups for repeated `can()` checks. */
export function effectivePermissionSet(
  user: Pick<User, "role" | "grants" | "revokes"> | null | undefined,
): Set<Permission> {
  return new Set(effectivePermissions(user));
}

/** Does a user hold a permission (including per-user overrides)? */
export function userCan(
  user: Pick<User, "role" | "grants" | "revokes"> | null | undefined,
  permission: Permission,
): boolean {
  if (!user) return false;
  if (user.role === "super-admin") return true;
  if ((user.revokes ?? []).includes(permission)) return false;
  if ((user.grants ?? []).includes(permission)) return true;
  return roleHasPermission(user.role, permission);
}

/** All permissions granted to a role (de-duplicated). */
export function permissionsForRole(role: RoleKey): Permission[] {
  return [...new Set(ROLE_PERMISSIONS[role] ?? [])];
}

/** Throws a 401-flavoured ApiError when there is no authenticated user. */
export function requireSessionUser(
  user: Pick<User, "role"> | null | undefined,
): asserts user is User {
  if (!user) {
    throw new ApiError("Unauthenticated.", 401);
  }
}

/** Throws 403 when the user lacks the permission or is not active. */
export function assertCan(
  user: Pick<User, "role" | "status"> | null | undefined,
  permission: Permission,
): void {
  if (!user) throw new ApiError("Unauthenticated.", 401);
  if (user.status !== "active" && user.status !== "pending") {
    throw new ApiError("This account is deactivated or suspended.", 403);
  }
  if (!userCan(user, permission)) {
    throw new ApiError(`Missing permission: ${permission}`, 403);
  }
}
