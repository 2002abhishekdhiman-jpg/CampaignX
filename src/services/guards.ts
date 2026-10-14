/**
 * Service-layer authorization — the frontend stand-in for backend checks.
 *
 * Every service method calls `requirePermission()` (reads) or
 * `assertPermission()` (mutations) before touching data, so a restricted
 * user cannot bypass the UI by calling the service directly. The real
 * Laravel backend must mirror these rules; the shapes below are identical
 * to the ApiError statuses the API returns (401/403).
 *
 * Data scoping: `team-member` only ever receives records assigned to them.
 */
import { ApiError } from "@/lib/api/client";
import { getSessionUser, patchSessionUser } from "@/lib/session";
import { assertCan, isScopedRole, userCan } from "@/lib/permissions";
import { AUDIT_LOGS } from "@/mocks";
import type { AuditLog, Permission, User } from "@/types";
import { format } from "date-fns";

/** Current user or 401. */
export function currentUser(): User {
  const user = getSessionUser();
  if (!user) throw new ApiError("Unauthenticated.", 401);
  return user;
}

/** Throws 401/403 unless the signed-in user actively holds the permission. */
export function requirePermission(permission: Permission): User {
  const user = currentUser();
  assertCan(user, permission);
  return user;
}

/** Throws 401/403 unless the user holds at least one of the permissions. */
export function requireAnyPermission(permissions: Permission[]): User {
  const user = currentUser();
  assertCan(user, permissions[0]); // throws for inactive/suspended accounts
  if (!permissions.some((permission) => userCan(user, permission))) {
    throw new ApiError(`Missing permission: ${permissions.join(" | ")}`, 403);
  }
  return user;
}

/** Non-throwing check — used for scoping decisions, never as the only gate. */
export function may(permission: Permission): boolean {
  const user = getSessionUser();
  return userCan(user, permission);
}

/** True when this user only sees records assigned to them. */
export function isScoped(user: User): boolean {
  return isScopedRole(user.role) && user.status === "active";
}

/** Filter helper: keep records owned/assigned to `user` (by display name). */
export function scopeToUser<T>(
  user: User,
  items: T[],
  ownerOf: (item: T) => { name: string } | undefined,
): T[] {
  if (!isScoped(user)) return items;
  return items.filter((item) => ownerOf(item)?.name === user.name);
}

/* ------------------------------------------------------------------ */
/* Audit logging                                                       */
/* ------------------------------------------------------------------ */

interface AuditInput {
  action: string;
  module: string;
  record: string;
  status?: AuditLog["status"];
}

let auditSeq = 0;

/** Append an audit record for a security-relevant action. */
export function recordAudit({
  action,
  module,
  record,
  status = "success",
}: AuditInput): void {
  const actor = getSessionUser();
  auditSeq += 1;
  AUDIT_LOGS.unshift({
    id: `log-${Date.now()}-${auditSeq}`,
    user: actor
      ? { name: actor.name, initials: actor.initials, color: actor.color }
      : { name: "System", initials: "SY", color: "bg-muted text-muted-foreground" },
    action,
    module,
    record,
    timestamp: format(new Date(), "yyyy-MM-dd HH:mm"),
    ip: "127.0.0.1",
    status,
  });
  // Keep the in-memory log bounded.
  if (AUDIT_LOGS.length > 60) AUDIT_LOGS.length = 60;
}

/**
 * Persist an updated version of the signed-in user (used after role /
 * permission changes so the new authorization state applies immediately).
 */
export function refreshSessionUser(next: User): void {
  const current = getSessionUser();
  if (current && current.id === next.id) patchSessionUser(next);
}

export { ApiError };
