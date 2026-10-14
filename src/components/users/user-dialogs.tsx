"use client";

import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, ShieldCheck, UserCog } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/common/status-badge";
import { PERMISSION_GROUPS, ROLE_LABELS, ROLE_PERMISSIONS } from "@/constants/permissions";
import { ROLE_ORDER, effectivePermissions } from "@/lib/permissions";
import { authService } from "@/services/auth.service";
import { userService } from "@/services/user.service";
import { useAuditLogs, useTasks } from "@/hooks/use-modules";
import { useCampaigns } from "@/hooks/use-campaigns";
import type { Permission, RoleKey, User, UserStatus } from "@/types";
import { cn } from "cn";

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

/** Assignable roles — the UI never creates another unrestricted Super Admin. */
export const ASSIGNABLE_ROLES: RoleKey[] = ROLE_ORDER.filter(
  (key) => key !== "super-admin",
);

const DEPARTMENTS = [
  "Operations",
  "Campaigns",
  "Marketing",
  "Creative",
  "Sales",
  "Finance",
];

/** Permission chips preview for a role (used by create + role-change). */
function RolePermissionPreview({ role }: { role: RoleKey }) {
  const permissions =
    role === "super-admin"
      ? (Object.values(PERMISSION_GROUPS).flat() as Permission[])
      : ROLE_PERMISSIONS[role] ?? [];
  return (
    <div className="max-h-40 space-y-3 overflow-y-auto rounded-lg border bg-muted/40 p-3">
      {Object.entries(PERMISSION_GROUPS).map(([group, groupPermissions]) => {
        const held = groupPermissions.filter((permission) =>
          permissions.includes(permission),
        );
        if (held.length === 0) return null;
        return (
          <div key={group}>
            <p className="text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase">
              {group}
            </p>
            <div className="mt-1 flex flex-wrap gap-1">
              {held.map((permission) => (
                <span
                  key={permission}
                  className="rounded-md bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] text-primary"
                >
                  {permission}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function useInvalidateUsers() {
  const queryClient = useQueryClient();
  return async () => {
    await queryClient.invalidateQueries({ queryKey: ["users"] });
    await queryClient.invalidateQueries({ queryKey: ["roles"] });
    await queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
  };
}

/* ------------------------------------------------------------------ */
/* Create user                                                         */
/* ------------------------------------------------------------------ */

const createSchema = z.object({
  name: z.string().min(2, "Full name is required."),
  email: z.string().email("Enter a valid email address."),
  role: z.enum([
    "admin",
    "campaign-manager",
    "marketing-manager",
    "team-member",
    "viewer",
  ]),
  department: z.string().min(1, "Department is required."),
  status: z.enum(["active", "pending"]),
});

type CreateValues = z.infer<typeof createSchema>;

export function CreateUserDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const invalidate = useInvalidateUsers();
  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateValues>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      name: "",
      email: "",
      role: "team-member",
      department: "Operations",
      status: "pending",
    },
  });

  const role = useWatch({ control, name: "role" });

  const onSubmit = async (values: CreateValues) => {
    try {
      await userService.create(values);
      await invalidate();
      toast.success(`${values.name} invited as ${ROLE_LABELS[values.role]}.`);
      reset();
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong.");
    }
  };

  const fieldError = (name: keyof CreateValues) =>
    errors[name] ? (
      <p role="alert" className="text-xs text-destructive">
        {errors[name]?.message}
      </p>
    ) : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Create user</DialogTitle>
          <DialogDescription>
            Grant workspace access with a role. Super Admin accounts can&apos;t be
            created here.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="cu-name">Full name</Label>
            <Input id="cu-name" placeholder="Jordan Blake" {...register("name")} />
            {fieldError("name")}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cu-email">Email</Label>
            <Input
              id="cu-email"
              type="email"
              placeholder="jordan@company.com"
              {...register("email")}
            />
            {fieldError("email")}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Role</Label>
              <Select
                value={role}
                onValueChange={(value) =>
                  setValue("role", value as CreateValues["role"], {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger className="w-full" aria-label="Role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ASSIGNABLE_ROLES.map((key) => (
                    <SelectItem key={key} value={key}>
                      {ROLE_LABELS[key]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldError("role")}
            </div>
            <div className="space-y-1.5">
              <Label>Department</Label>
              <Select
                onValueChange={(value) =>
                  setValue("department", value, { shouldValidate: true })
                }
                defaultValue="Operations"
              >
                <SelectTrigger className="w-full" aria-label="Department">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DEPARTMENTS.map((department) => (
                    <SelectItem key={department} value={department}>
                      {department}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldError("department")}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Status</Label>
            <Select
              onValueChange={(value) =>
                setValue("status", value as CreateValues["status"], {
                  shouldValidate: true,
                })
              }
              defaultValue="pending"
            >
              <SelectTrigger className="w-full" aria-label="Status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending (invitation)</SelectItem>
                <SelectItem value="active">Active</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="flex items-center gap-1.5 text-xs">
              <ShieldCheck className="size-3.5 text-primary" />
              Default permissions for {ROLE_LABELS[role]}
            </Label>
            <RolePermissionPreview role={role} />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" data-slot="icon" />
              ) : null}
              Create user
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Change role                                                         */
/* ------------------------------------------------------------------ */

export function ChangeRoleDialog({
  user,
  onClose,
}: {
  user: User | null;
  onClose: () => void;
}) {
  const invalidate = useInvalidateUsers();
  const [nextRole, setNextRole] = useState<RoleKey | null>(null);
  const [saving, setSaving] = useState(false);
  const target = nextRole ?? user?.role ?? null;

  if (!user) return null;

  const save = async () => {
    if (!nextRole || nextRole === user.role) {
      onClose();
      return;
    }
    setSaving(true);
    try {
      await userService.updateRole(user.id, nextRole);
      await invalidate();
      toast.success(
        `${user.name} is now ${ROLE_LABELS[nextRole]}.`,
      );
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Change role — {user.name}</DialogTitle>
          <DialogDescription>
            Current role: <strong>{ROLE_LABELS[user.role]}</strong>. The new role
            takes effect immediately (dashboard, sidebar, data scope and actions).
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-1.5">
          <Label>New role</Label>
          <Select
            value={nextRole ?? user.role}
            onValueChange={(value) => setNextRole(value as RoleKey)}
          >
            <SelectTrigger className="w-full" aria-label="New role">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ASSIGNABLE_ROLES.map((key) => (
                <SelectItem key={key} value={key}>
                  {ROLE_LABELS[key]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {target ? (
          <div className="space-y-1.5">
            <Label className="flex items-center gap-1.5 text-xs">
              <UserCog className="size-3.5 text-primary" />
              Permissions after the change ({target})
            </Label>
            <RolePermissionPreview role={target} />
          </div>
        ) : null}

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={saving || !nextRole}>
            {saving ? "Saving..." : "Change role"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Custom (per-user) permissions                                       */
/* ------------------------------------------------------------------ */

export function UserPermissionsDialog({
  user,
  onClose,
}: {
  user: User | null;
  onClose: () => void;
}) {
  const invalidate = useInvalidateUsers();
  const [grants, setGrants] = useState<Permission[]>(user?.grants ?? []);
  const [revokes, setRevokes] = useState<Permission[]>(user?.revokes ?? []);
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const isSuper = user.role === "super-admin";
  const rolePerms = ROLE_PERMISSIONS[user.role] ?? [];

  const toggle = (
    permission: Permission,
    checked: boolean,
    bucket: "grants" | "revokes",
  ) => {
    const setter = bucket === "grants" ? setGrants : setRevokes;
    const other = bucket === "grants" ? setRevokes : setGrants;
    setter((current) =>
      checked
        ? [...new Set([...current, permission])]
        : current.filter((item) => item !== permission),
    );
    // A permission can't be both granted and revoked.
    other((current) => current.filter((item) => item !== permission));
  };

  const save = async () => {
    setSaving(true);
    try {
      await userService.updatePermissions(user.id, { grants, revokes });
      await invalidate();
      toast.success(`Permissions updated for ${user.name}.`);
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const effective = effectivePermissions({
    role: user.role,
    grants,
    revokes,
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Manage permissions — {user.name}</DialogTitle>
          <DialogDescription>
            Effective permissions = role permissions + individual grants −
            individual revokes.
          </DialogDescription>
        </DialogHeader>

        {isSuper ? (
          <p className="rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-xs text-foreground">
            Super Admins always hold every permission — overrides don&apos;t apply.
          </p>
        ) : (
          <div className="cx-scrollbar max-h-[55vh] space-y-5 overflow-y-auto pr-2">
            <div>
              <p className="mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Grant on top of {ROLE_LABELS[user.role]}
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {Object.entries(PERMISSION_GROUPS).map(([group, permissions]) =>
                  permissions
                    .filter((permission) => !rolePerms.includes(permission))
                    .map((permission) => (
                      <label
                        key={`grant-${permission}`}
                        className={cn(
                          "flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-xs transition-colors",
                          grants.includes(permission)
                            ? "border-primary/40 bg-primary/5 text-foreground"
                            : "text-muted-foreground hover:bg-muted",
                        )}
                      >
                        <Checkbox
                          checked={grants.includes(permission)}
                          onCheckedChange={(value) =>
                            toggle(permission, Boolean(value), "grants")
                          }
                        />
                        <span className="font-mono">{permission}</span>
                        <span className="ml-auto text-[10px] text-muted-foreground">
                          {group}
                        </span>
                      </label>
                    )),
                )}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Revoke from role
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {Object.entries(PERMISSION_GROUPS).map(([group, permissions]) =>
                  permissions
                    .filter((permission) => rolePerms.includes(permission))
                    .map((permission) => (
                      <label
                        key={`revoke-${permission}`}
                        className={cn(
                          "flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-xs transition-colors",
                          revokes.includes(permission)
                            ? "border-destructive/40 bg-destructive/5 text-foreground"
                            : "text-muted-foreground hover:bg-muted",
                        )}
                      >
                        <Checkbox
                          checked={revokes.includes(permission)}
                          onCheckedChange={(value) =>
                            toggle(permission, Boolean(value), "revokes")
                          }
                        />
                        <span className="font-mono">{permission}</span>
                        <span className="ml-auto text-[10px] text-muted-foreground">
                          {group}
                        </span>
                      </label>
                    )),
                )}
              </div>
            </div>

            <div className="rounded-lg border bg-muted/40 px-3 py-2.5">
              <p className="text-xs font-semibold text-foreground">
                Effective permissions: {effective.length}
              </p>
              <p className="mt-1 line-clamp-2 font-mono text-[10.5px] text-muted-foreground">
                {effective.join(", ")}
              </p>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={saving || isSuper}>
            {saving ? "Saving..." : "Save permissions"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* User detail (profile · permissions · assignments · activity)        */
/* ------------------------------------------------------------------ */

export function UserDetailSheet({
  user,
  onClose,
}: {
  user: User | null;
  onClose: () => void;
}) {
  const campaigns = useCampaigns();
  const tasks = useTasks();
  const audit = useAuditLogs();

  const assignments = useMemo(() => {
    if (!user) return { campaigns: [], tasks: [] };
    return {
      campaigns: (campaigns.data ?? []).filter(
        (item) => item.owner.name === user.name,
      ),
      tasks: (tasks.data ?? []).filter((item) => item.assignee.name === user.name),
    };
  }, [campaigns.data, tasks.data, user]);

  if (!user) return null;

  const effective = effectivePermissions(user);
  const activity = (audit.data ?? []).filter(
    (log) => log.user.name === user.name,
  );

  const detail = [
    { label: "Email", value: user.email },
    { label: "Phone", value: user.phone ?? "—" },
    { label: "Role", value: ROLE_LABELS[user.role] },
    { label: "Department", value: user.department ?? "—" },
    { label: "Title", value: user.title ?? "—" },
    { label: "Status", value: user.status },
    {
      label: "Created",
      value: user.createdAt
        ? new Date(user.createdAt).toLocaleDateString()
        : "—",
    },
    { label: "Last login", value: user.lastActive },
  ];

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>{user.name}</SheetTitle>
        </SheetHeader>

        <div className="space-y-5 px-4 pb-6">
          {/* Profile */}
          <section className="rounded-xl border bg-card p-4 shadow-card">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">Profile</h3>
              <StatusBadge value={user.status} />
            </div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5">
              {detail.map((entry) => (
                <div key={entry.label}>
                  <dt className="text-[11px] text-muted-foreground">{entry.label}</dt>
                  <dd className="truncate text-sm text-foreground">{entry.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Permissions */}
          <section className="rounded-xl border bg-card p-4 shadow-card">
            <h3 className="mb-3 text-sm font-semibold">Permissions</h3>
            <div className="space-y-3 text-xs">
              <div>
                <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Role permissions ({ROLE_LABELS[user.role]})
                </p>
                <div className="flex flex-wrap gap-1">
                  {(user.role === "super-admin"
                    ? (Object.values(PERMISSION_GROUPS).flat() as Permission[])
                    : ROLE_PERMISSIONS[user.role] ?? []
                  )
                    .slice(0, 12)
                    .map((permission) => (
                      <span
                        key={permission}
                        className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
                      >
                        {permission}
                      </span>
                    ))}
                  {(ROLE_PERMISSIONS[user.role]?.length ?? 0) > 12 ? (
                    <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                      +{(ROLE_PERMISSIONS[user.role]?.length ?? 0) - 12} more
                    </span>
                  ) : null}
                </div>
              </div>
              <div>
                <p className="mb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Custom grants
                </p>
                <p className="font-mono text-[11px] text-success">
                  {user.grants?.length ? user.grants.join(", ") : "None"}
                </p>
              </div>
              <div>
                <p className="mb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Custom revokes
                </p>
                <p className="font-mono text-[11px] text-destructive">
                  {user.revokes?.length ? user.revokes.join(", ") : "None"}
                </p>
              </div>
              <div className="rounded-lg border bg-muted/40 px-3 py-2">
                <p className="font-semibold text-foreground">
                  Effective permissions: {effective.length}
                </p>
              </div>
            </div>
          </section>

          {/* Assignments */}
          <section className="rounded-xl border bg-card p-4 shadow-card">
            <h3 className="mb-3 text-sm font-semibold">Assignments</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="mb-1.5 text-[11px] text-muted-foreground">
                  Campaigns ({assignments.campaigns.length})
                </p>
                {assignments.campaigns.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No campaigns assigned.</p>
                ) : (
                  <ul className="space-y-1">
                    {assignments.campaigns.slice(0, 5).map((campaign) => (
                      <li key={campaign.id} className="truncate text-xs text-foreground">
                        {campaign.name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <p className="mb-1.5 text-[11px] text-muted-foreground">
                  Tasks ({assignments.tasks.length})
                </p>
                {assignments.tasks.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No tasks assigned.</p>
                ) : (
                  <ul className="space-y-1">
                    {assignments.tasks.slice(0, 5).map((task) => (
                      <li key={task.id} className="truncate text-xs text-foreground">
                        {task.title}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>

          {/* Activity */}
          <section className="rounded-xl border bg-card p-4 shadow-card">
            <h3 className="mb-3 text-sm font-semibold">Recent activity</h3>
            {audit.isPending ? (
              <p className="text-xs text-muted-foreground">Loading activity…</p>
            ) : audit.isError ? (
              <p className="text-xs text-muted-foreground">
                Activity requires the audit.view permission.
              </p>
            ) : activity.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No recorded activity yet.
              </p>
            ) : (
              <ul className="divide-y divide-border/70">
                {activity.slice(0, 6).map((log) => (
                  <li key={log.id} className="py-2">
                    <p className="text-xs text-foreground">
                      <span className="font-medium">{log.action}</span>{" "}
                      <span className="text-muted-foreground">· {log.record}</span>
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {log.module} · {log.timestamp}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}

/* ------------------------------------------------------------------ */
/* Status helper (activate / deactivate / suspend)                     */
/* ------------------------------------------------------------------ */

export function statusAfterToggle(current: UserStatus): UserStatus {
  return current === "active" ? "inactive" : "active";
}

/** Sends a password-reset email (mock backend answers with a message). */
export async function sendPasswordReset(user: User): Promise<void> {
  await authService.forgotPassword(user.email);
  toast.success(`Password reset link sent to ${user.email}.`);
}
