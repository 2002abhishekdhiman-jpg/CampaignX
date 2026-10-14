import { apiFetch, isMockMode, mockDelay } from "@/lib/api/client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import { AUDIT_LOGS, ROLES, USERS } from "@/mocks";
import type { AuditLog, Role, RoleKey, User, UserStatus } from "@/types";
import {
  ALL_PERMISSIONS,
  ROLE_DESCRIPTIONS,
  ROLE_LABELS,
  ROLE_PERMISSIONS,
} from "@/constants/permissions";
import type { Permission } from "@/types";
import { ROLE_ORDER } from "@/lib/permissions";
import { ApiError, recordAudit, refreshSessionUser, requirePermission } from "./guards";

/**
 * User / role management — the most security-sensitive service.
 *
 * All mutations require the caller's effective permissions and are written
 * to the audit log. The Super Admin role cannot be created or assigned from
 * the UI (it is the root of the hierarchy).
 */
function assertAssignableRole(role: RoleKey): void {
  if (role === "super-admin") {
    throw new ApiError(
      "Super Admin accounts cannot be created or assigned from the UI.",
      403,
    );
  }
}

export const userService = {
  async list(): Promise<User[]> {
    requirePermission("users.view");
    if (isMockMode) {
      await mockDelay();
      return [...USERS];
    }
    const res = await apiFetch<{ data: User[] }>(ENDPOINTS.users.list);
    return res.data;
  },

  async getById(id: string): Promise<User> {
    requirePermission("users.view");
    if (isMockMode) {
      await mockDelay(220);
      const user = USERS.find((item) => item.id === id);
      if (!user) throw new ApiError("User not found.", 404);
      return user;
    }
    const res = await apiFetch<{ data: User }>(`${ENDPOINTS.users.list}/${id}`);
    return res.data;
  },

  async create(input: Partial<User>): Promise<User> {
    requirePermission("users.create");
    const role = input.role ?? "team-member";
    assertAssignableRole(role);
    if (isMockMode) {
      await mockDelay(650);
      const created: User = {
        id: `usr-${Date.now()}`,
        name: input.name ?? "New User",
        email: input.email ?? "",
        role,
        department: input.department,
        status: input.status ?? "pending",
        initials: (input.name ?? "NU")
          .split(" ")
          .map((part) => part[0])
          .slice(0, 2)
          .join("")
          .toUpperCase(),
        color: "bg-blue-100 text-blue-700",
        lastActive: "Invited just now",
        createdAt: new Date().toISOString(),
        grants: [],
        revokes: [],
      };
      USERS.push(created);
      recordAudit({ action: "Created user", module: "Users", record: created.email });
      return created;
    }
    const res = await apiFetch<{ data: User }>(ENDPOINTS.users.list, {
      method: "POST",
      body: JSON.stringify(input),
    });
    return res.data;
  },

  async updateRole(id: string, role: RoleKey): Promise<User> {
    const actor = requirePermission("users.update");
    assertAssignableRole(role);
    if (isMockMode) {
      await mockDelay(450);
      const index = USERS.findIndex((item) => item.id === id);
      if (index === -1) throw new ApiError("User not found.", 404);
      const user = USERS[index];
      const before = user.role;
      if (before === role) return user;
      // Immutable update — in-place mutation would defeat react-query's
      // structural sharing (old and new refs both see the change), leaving
      // every reference-keyed view (tables, remount keys) stale.
      const updated: User = { ...user, role };
      USERS[index] = updated;
      recordAudit({
        action: "Changed role",
        module: "Users",
        record: `${user.name} · ${ROLE_LABELS[before]} → ${ROLE_LABELS[role]}`,
        status: "warning",
      });
      // The actor's own authorization state must refresh immediately.
      if (actor.id === user.id) refreshSessionUser(updated);
      return updated;
    }
    const res = await apiFetch<{ data: User }>(`${ENDPOINTS.users.list}/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    });
    return res.data;
  },

  async updateStatus(id: string, status: UserStatus): Promise<User> {
    const actor = requirePermission("users.update");
    if (actor.id === id && status !== "active") {
      throw new ApiError("You cannot deactivate or suspend your own account.", 403);
    }
    if (isMockMode) {
      await mockDelay(400);
      const index = USERS.findIndex((item) => item.id === id);
      if (index === -1) throw new ApiError("User not found.", 404);
      const updated: User = { ...USERS[index], status };
      USERS[index] = updated;
      const label =
        status === "active"
          ? "Activated user"
          : status === "suspended"
            ? "Suspended user"
            : "Deactivated user";
      recordAudit({
        action: label,
        module: "Users",
        record: updated.name,
        status: status === "active" ? "success" : "warning",
      });
      return updated;
    }
    const res = await apiFetch<{ data: User }>(`${ENDPOINTS.users.list}/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    return res.data;
  },

  /**
   * Per-user permission overrides:
   *   effective = role permissions + grants − revokes
   * Restricted to Super Admin (`roles.manage`).
   */
  async updatePermissions(
    id: string,
    overrides: { grants: Permission[]; revokes: Permission[] },
  ): Promise<User> {
    const actor = requirePermission("roles.manage");
    if (isMockMode) {
      await mockDelay(450);
      const index = USERS.findIndex((item) => item.id === id);
      if (index === -1) throw new ApiError("User not found.", 404);
      const user = USERS[index];
      const previous = new Set([
        ...(user.grants ?? []).map((p) => `+${p}`),
        ...(user.revokes ?? []).map((p) => `-${p}`),
      ]);
      const updated: User = {
        ...user,
        grants: [...overrides.grants],
        revokes: [...overrides.revokes],
      };
      USERS[index] = updated;
      const next = new Set([
        ...overrides.grants.map((p) => `+${p}`),
        ...overrides.revokes.map((p) => `-${p}`),
      ]);
      const added = [...next].filter((entry) => !previous.has(entry));
      const removed = [...previous].filter((entry) => !next.has(entry));
      recordAudit({
        action: "Updated permissions",
        module: "Users",
        record: `${user.name}${
          added.length || removed.length
            ? ` · ${[...added, ...removed.map((entry) => `removed ${entry}`)].join(", ")}`
            : ""
        }`,
      });
      if (actor.id === user.id) refreshSessionUser(updated);
      return updated;
    }
    const res = await apiFetch<{ data: User }>(`${ENDPOINTS.users.list}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(overrides),
    });
    return res.data;
  },

  async remove(id: string): Promise<void> {
    const actor = requirePermission("users.delete");
    if (actor.id === id) {
      throw new ApiError("You cannot delete your own account.", 403);
    }
    if (isMockMode) {
      await mockDelay(450);
      const index = USERS.findIndex((user) => user.id === id);
      if (index > -1) {
        const [removed] = USERS.splice(index, 1);
        recordAudit({
          action: "Deleted user",
          module: "Users",
          record: removed?.email ?? id,
          status: "warning",
        });
      }
      return;
    }
    await apiFetch(`${ENDPOINTS.users.list}/${id}`, { method: "DELETE" });
  },
};

export const roleService = {
  /** Live role list — user counts always reflect the current user table. */
  async list(): Promise<Role[]> {
    requirePermission("roles.view");
    if (isMockMode) {
      await mockDelay();
      return ROLE_ORDER.map((key) => ({
        key,
        label: ROLE_LABELS[key],
        description: ROLE_DESCRIPTIONS[key],
        permissions:
          key === "super-admin"
            ? [...ALL_PERMISSIONS]
            : [...(ROLE_PERMISSIONS[key] ?? [])],
        users: USERS.filter((user) => user.role === key).length,
      }));
    }
    const res = await apiFetch<{ data: Role[] }>(ENDPOINTS.roles.list);
    return res.data;
  },

  /** Super Admin only — persists a custom permission set for a role. */
  async updatePermissions(key: Role["key"], permissions: Permission[]): Promise<Role> {
    requirePermission("roles.manage");
    if (key === "super-admin") {
      throw new ApiError(
        "The Super Admin role always holds every permission and cannot be edited.",
        403,
      );
    }
    if (isMockMode) {
      await mockDelay(500);
      const role = ROLES.find((item) => item.key === key);
      if (!role) throw new ApiError("Role not found.", 404);
      role.permissions = permissions;
      ROLE_PERMISSIONS[key] = permissions;
      recordAudit({
        action: "Updated role permissions",
        module: "Roles",
        record: `${ROLE_LABELS[key]} · ${permissions.length} permissions`,
      });
      return role;
    }
    const res = await apiFetch<{ data: Role }>(`${ENDPOINTS.roles.list}/${key}`, {
      method: "PATCH",
      body: JSON.stringify({ permissions }),
    });
    return res.data;
  },
};

export const auditService = {
  async list(): Promise<AuditLog[]> {
    requirePermission("audit.view");
    if (isMockMode) {
      await mockDelay();
      return AUDIT_LOGS;
    }
    const res = await apiFetch<{ data: AuditLog[] }>(ENDPOINTS.auditLogs.list);
    return res.data;
  },
};

/** Role summary helpers used by the Super Admin dashboards. */
export function usersByRole(users: User[]): Record<RoleKey, number> {
  const counts = Object.fromEntries(ROLE_ORDER.map((key) => [key, 0])) as Record<
    RoleKey,
    number
  >;
  users.forEach((user) => {
    counts[user.role] = (counts[user.role] ?? 0) + 1;
  });
  return counts;
}
