"use client";

import { useState } from "react";
import { Check, Plus, ShieldCheck, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PageHeader } from "@/components/common/page-header";
import { TableSkeleton } from "@/components/common/skeletons";
import { ErrorState } from "@/components/common/states";
import { PERMISSION_GROUPS } from "@/constants/permissions";
import { useRoles } from "@/hooks/use-modules";
import { roleService } from "@/services/user.service";
import { useAuth } from "@/providers/auth-provider";
import type { Permission, Role } from "@/types";
import { cn } from "cn";
import { RoleDetailDialog } from "./role-detail-dialog";
import Link from "next/link";
import { ShieldCheck as ShieldCheckIcon } from "lucide-react";

function EditPermissionsDialog({
  role,
  onClose,
}: {
  role: Role | null;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<Permission[]>(role?.permissions ?? []);
  const [saving, setSaving] = useState(false);

  const toggle = (permission: Permission, checked: boolean) => {
    setSelected((current) =>
      checked
        ? [...new Set([...current, permission])]
        : current.filter((item) => item !== permission),
    );
  };

  const save = async () => {
    if (!role) return;
    setSaving(true);
    try {
      await roleService.updatePermissions(role.key, selected);
      await queryClient.invalidateQueries({ queryKey: ["roles"] });
      toast.success(`Permissions updated for ${role.label}.`);
      onClose();
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  if (!role) return null;

  const isLocked = role.key === "super-admin";

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit permissions — {role.label}</DialogTitle>
          <DialogDescription>
            Toggle what members with this role can do across CampaignX.
          </DialogDescription>
        </DialogHeader>

        {isLocked ? (
          <p className="rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-xs text-foreground">
            The Super Admin role always holds every permission and cannot be edited.
          </p>
        ) : (
          <ScrollArea className="max-h-[55vh] pr-3">
            <div className="space-y-5">
              {Object.entries(PERMISSION_GROUPS).map(([group, permissions]) => (
                <div key={group}>
                  <p className="mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    {group}
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {permissions.map((permission) => {
                      const checked = selected.includes(permission);
                      return (
                        <label
                          key={permission}
                          className={cn(
                            "flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-xs transition-colors",
                            checked
                              ? "border-primary/40 bg-primary/5 text-foreground"
                              : "text-muted-foreground hover:bg-muted",
                          )}
                        >
                          <Checkbox
                            checked={checked}
                            onCheckedChange={(value) => toggle(permission, Boolean(value))}
                          />
                          <span className="font-mono">{permission}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={saving || isLocked}>
            {saving ? "Saving..." : "Save permissions"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function RolesPage() {
  const query = useRoles();
  const { can } = useAuth();
  const [editing, setEditing] = useState<Role | null>(null);
  const [detail, setDetail] = useState<Role | null>(null);

  if (query.isPending) return <TableSkeleton rows={4} />;

  if (query.isError) {
    return (
      <div className="space-y-5">
        <PageHeader title="Roles" description="Role-based access control for your workspace." />
        <ErrorState description="We couldn't load roles." onRetry={() => query.refetch()} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Roles"
        description="Role-based access control — each role bundles a set of granular permissions."
        actions={
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/permissions">
                <ShieldCheckIcon className="size-4" data-slot="icon" /> Permission matrix
              </Link>
            </Button>
            {can("roles.manage") ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => toast.success("Custom roles are coming soon — edit an existing one.")}
              >
                <Plus className="size-4" data-slot="icon" /> New role
              </Button>
            ) : null}
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {query.data.map((role) => {
          const isSuper = role.key === "super-admin";
          const preview = role.permissions.slice(0, 6);
          return (
            <article
              key={role.key}
              className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "flex size-9 items-center justify-center rounded-lg",
                      isSuper ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                    )}
                  >
                    <ShieldCheck className="size-4.5" />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold">{role.label}</h2>
                    <p className="text-[11px] text-muted-foreground">
                      {role.users} user{role.users === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground">
                  {isSuper ? "All" : `${role.permissions.length} perms`}
                </span>
              </div>

              <p className="text-xs leading-relaxed text-muted-foreground">{role.description}</p>

              <div className="flex flex-wrap gap-1.5">
                {preview.map((permission) => (
                  <span
                    key={permission}
                    className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
                  >
                    {permission}
                  </span>
                ))}
                {role.permissions.length > preview.length ? (
                  <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                    +{role.permissions.length - preview.length} more
                  </span>
                ) : null}
              </div>

              <div className="mt-auto flex items-center justify-between border-t pt-3">
                <span className="flex items-center gap-1 text-[11px] text-success">
                  <Check className="size-3" /> Active role
                </span>
                <div className="flex items-center gap-1.5">
                  <Button variant="ghost" size="xs" onClick={() => setDetail(role as Role)}>
                    Details
                  </Button>
                  <Button
                    variant="outline"
                    size="xs"
                    disabled={!can("roles.manage")}
                    onClick={() => setEditing(role as Role)}
                  >
                    Edit permissions
                  </Button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {!can("roles.manage") ? (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <X className="size-3.5" /> Only Super Admins can change role permissions.
        </p>
      ) : null}

      <EditPermissionsDialog
        key={editing?.key ?? "closed"}
        role={editing}
        onClose={() => setEditing(null)}
      />
      <RoleDetailDialog
        key={`detail-${detail?.key ?? "closed"}`}
        role={detail}
        onClose={() => setDetail(null)}
      />
    </div>
  );
}
