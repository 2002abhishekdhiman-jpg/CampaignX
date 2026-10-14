"use client";

import { useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StatusBadge } from "@/components/common/status-badge";
import { PERMISSION_GROUPS } from "@/constants/permissions";
import { ROLE_PERMISSIONS } from "@/constants/permissions";
import { useAuditLogs, useUsers } from "@/hooks/use-modules";
import type { Role } from "@/types";

/**
 * Role details — member count, active members, assigned users, permissions
 * and recent activity. All numbers come from the live user table.
 */
export function RoleDetailDialog({
  role,
  onClose,
}: {
  role: Role | null;
  onClose: () => void;
}) {
  const users = useUsers();
  const audit = useAuditLogs();

  const members = useMemo(
    () => (role && users.data ? users.data.filter((user) => user.role === role.key) : []),
    [role, users.data],
  );

  if (!role) return null;

  const activeMembers = members.filter((user) => user.status === "active").length;
  const memberNames = new Set(members.map((member) => member.name));
  const activity = (audit.data ?? []).filter((log) => memberNames.has(log.user.name));
  const permissions =
    role.key === "super-admin"
      ? (Object.values(PERMISSION_GROUPS).flat() as string[])
      : ROLE_PERMISSIONS[role.key] ?? role.permissions;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{role.label}</DialogTitle>
          <DialogDescription>{role.description}</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border bg-muted/40 p-3">
            <p className="text-[11px] text-muted-foreground">Users</p>
            <p className="text-xl font-semibold tabular-nums text-foreground">
              {users.isPending ? "…" : members.length}
            </p>
          </div>
          <div className="rounded-xl border bg-muted/40 p-3">
            <p className="text-[11px] text-muted-foreground">Active users</p>
            <p className="text-xl font-semibold tabular-nums text-foreground">
              {users.isPending ? "…" : activeMembers}
            </p>
          </div>
          <div className="rounded-xl border bg-muted/40 p-3">
            <p className="text-[11px] text-muted-foreground">Permissions</p>
            <p className="text-xl font-semibold tabular-nums text-foreground">
              {permissions.length}
            </p>
          </div>
        </div>

        <section>
          <h4 className="mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Assigned users
          </h4>
          {users.isPending ? (
            <p className="text-sm text-muted-foreground">Loading members…</p>
          ) : members.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No users hold this role yet.
            </p>
          ) : (
            <ul className="divide-y divide-border/70 rounded-lg border">
              {members.map((member) => (
                <li
                  key={member.id}
                  className="flex items-center justify-between gap-3 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {member.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {member.email}
                    </p>
                  </div>
                  <StatusBadge value={member.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h4 className="mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Permissions
          </h4>
          <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto">
            {permissions.map((permission) => (
              <span
                key={permission}
                className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
              >
                {permission}
              </span>
            ))}
          </div>
        </section>

        <section>
          <h4 className="mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Recent activity
          </h4>
          {audit.isPending ? (
            <p className="text-sm text-muted-foreground">Loading activity…</p>
          ) : audit.isError ? (
            <p className="text-sm text-muted-foreground">
              Activity requires the audit.view permission.
            </p>
          ) : activity.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No recent activity from members of this role.
            </p>
          ) : (
            <ul className="divide-y divide-border/70 rounded-lg border">
              {activity.slice(0, 5).map((log) => (
                <li key={log.id} className="px-3 py-2">
                  <p className="text-sm text-foreground">
                    <span className="font-medium">{log.user.name}</span>{" "}
                    <span className="text-muted-foreground">{log.action}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {log.module} · {log.timestamp}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </DialogContent>
    </Dialog>
  );
}
