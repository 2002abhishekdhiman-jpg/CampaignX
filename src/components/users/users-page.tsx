"use client";

import { useMemo, useState } from "react";
import { MoreHorizontal, Trash2, UserPlus, Users as UsersIcon, UserSearch } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Can } from "@/components/common/can";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { UserChip } from "@/components/common/user-chip";
import { TableSkeleton } from "@/components/common/skeletons";
import { ErrorState, EmptyState } from "@/components/common/states";
import { DataTable } from "@/components/tables/data-table";
import { createAppColumnHelper } from "@/components/tables/table-factory";
import { ROLE_LABELS } from "@/constants/permissions";
import { ROLE_ORDER } from "@/lib/permissions";
import { useUsers } from "@/hooks/use-modules";
import { userService } from "@/services/user.service";
import { formatDate } from "@/lib/format";
import { useAuth } from "@/providers/auth-provider";
import type { User, UserStatus } from "@/types";
import { cn } from "cn";
import {
  ASSIGNABLE_ROLES,
  ChangeRoleDialog,
  CreateUserDialog,
  UserDetailSheet,
  UserPermissionsDialog,
  sendPasswordReset,
} from "./user-dialogs";

const helper = createAppColumnHelper<User>();

/* ------------------------------------------------------------------ */
/* Stats cards — computed from real user data                          */
/* ------------------------------------------------------------------ */

function StatCard({
  label,
  value,
  tone = "primary",
}: {
  label: string;
  value: number;
  tone?: "primary" | "success" | "warning" | "danger";
}) {
  const tones = {
    primary: "text-primary",
    success: "text-success",
    warning: "text-[color-mix(in_oklch,var(--warning),var(--foreground)_30%)]",
    danger: "text-destructive",
  } as const;
  return (
    <div className="rounded-xl border bg-card p-4 shadow-card">
      <p className="text-[13px] font-medium text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-1 text-2xl font-semibold tabular-nums tracking-tight",
          tones[tone],
        )}
      >
        {value}
      </p>
    </div>
  );
}

function UserStats({ users }: { users: User[] }) {
  const active = users.filter((user) => user.status === "active").length;
  const inactive = users.filter((user) => user.status === "inactive").length;
  const suspended = users.filter((user) => user.status === "suspended").length;
  const pending = users.filter((user) => user.status === "pending").length;

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Total users" value={users.length} />
        <StatCard label="Active" value={active} tone="success" />
        <StatCard label="Inactive" value={inactive} tone="warning" />
        <StatCard label="Suspended" value={suspended} tone="danger" />
        <StatCard label="Pending invites" value={pending} tone="primary" />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <UsersIcon className="size-3.5" /> By role:
        </span>
        {ROLE_ORDER.map((key) => {
          const count = users.filter((user) => user.role === key).length;
          if (count === 0) return null;
          return (
            <span
              key={key}
              className="rounded-full border bg-card px-2.5 py-1 text-[11px] font-medium text-foreground shadow-sm"
            >
              {ROLE_LABELS[key]}
              <span className="ml-1.5 font-semibold tabular-nums text-primary">
                {count}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function UsersPage() {
  const query = useUsers();
  const { can, user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [roleTarget, setRoleTarget] = useState<User | null>(null);
  const [permTarget, setPermTarget] = useState<User | null>(null);
  const [detailTarget, setDetailTarget] = useState<User | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");

  const rows = useMemo(() => {
    const result = query.data ?? [];
    return result.filter((user) => {
      if (statusFilter !== "all" && user.status !== statusFilter) return false;
      if (roleFilter !== "all" && user.role !== roleFilter) return false;
      if (
        departmentFilter !== "all" &&
        (user.department ?? "Unassigned") !== departmentFilter
      )
        return false;
      return true;
    });
  }, [query.data, statusFilter, roleFilter, departmentFilter]);

  const departments = useMemo(() => {
    const set = new Set<string>();
    (query.data ?? []).forEach((user) =>
      set.add(user.department ?? "Unassigned"),
    );
    return [...set].sort();
  }, [query.data]);

  const setStatus = async (target: User, status: UserStatus) => {
    try {
      await userService.updateStatus(target.id, status);
      await queryClient.invalidateQueries({ queryKey: ["users"] });
      await queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
      toast.success(
        `${target.name} ${status === "active" ? "activated" : status === "suspended" ? "suspended" : "deactivated"}.`,
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong.");
    }
  };

  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor("name", {
          header: "User",
          cell: ({ row }) => (
            <UserChip
              user={row.original}
              sub={row.original.title ?? row.original.email}
              size="md"
            />
          ),
        }),
        helper.accessor("email", {
          header: "Email",
          cell: ({ getValue }) => (
            <span className="text-sm text-muted-foreground">{getValue()}</span>
          ),
        }),
        helper.accessor("role", {
          header: "Role",
          cell: ({ getValue }) => (
            <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
              {ROLE_LABELS[getValue()]}
            </span>
          ),
        }),
        helper.accessor(
          (user) => user.department ?? "—",
          {
            id: "department",
            header: "Department",
            cell: ({ getValue }) => (
              <span className="text-sm text-muted-foreground">{getValue()}</span>
            ),
          },
        ),
        helper.accessor("status", {
          header: "Status",
          cell: ({ getValue }) => <StatusBadge value={getValue()} />,
        }),
        helper.accessor("lastActive", {
          header: "Last login",
          cell: ({ getValue }) => (
            <span className="text-xs whitespace-nowrap text-muted-foreground">
              {getValue()}
            </span>
          ),
        }),
        helper.accessor("createdAt", {
          header: "Joined",
          cell: ({ getValue }) => (
            <span className="text-xs whitespace-nowrap text-muted-foreground">
              {getValue() ? formatDate(getValue() as string) : "—"}
            </span>
          ),
        }),
        helper.display({
          id: "actions",
          header: "Actions",
          enableSorting: false,
          enableHiding: false,
          cell: ({ row }) => {
            const target = row.original;
            const isSelf = target.id === currentUser?.id;
            const suspended = target.status === "suspended";
            const inactive = target.status === "inactive";
            return (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Actions for ${target.name}`}
                  >
                    <MoreHorizontal className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>{target.name}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setDetailTarget(target)}>
                    <UserSearch className="size-4" /> View profile
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={!can("users.update") || isSelf}
                    onClick={() => setRoleTarget(target)}
                  >
                    <UsersIcon className="size-4" /> Change role
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={!can("roles.manage")}
                    onClick={() => setPermTarget(target)}
                  >
                    <UsersIcon className="size-4" /> Manage permissions
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    disabled={!can("users.update") || target.status === "active"}
                    onClick={() => setStatus(target, "active")}
                  >
                    Activate
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={!can("users.update") || isSelf || inactive}
                    onClick={() => setStatus(target, "inactive")}
                  >
                    Deactivate
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={!can("users.update") || isSelf || suspended}
                    onClick={() => setStatus(target, "suspended")}
                  >
                    Suspend
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={!can("users.update")}
                    onClick={() => void sendPasswordReset(target)}
                  >
                    Reset password
                  </DropdownMenuItem>
                  {can("users.delete") && !isSelf ? (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={() => setDeleteTarget(target)}
                      >
                        <Trash2 className="size-4" /> Delete user
                      </DropdownMenuItem>
                    </>
                  ) : null}
                </DropdownMenuContent>
              </DropdownMenu>
            );
          },
        }),
      ]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [can, currentUser?.id, queryClient],
  );

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await userService.remove(deleteTarget.id);
      await queryClient.invalidateQueries({ queryKey: ["users"] });
      await queryClient.invalidateQueries({ queryKey: ["audit-logs"] });
      toast.success(`${deleteTarget.name} removed from the workspace.`);
      setDeleteTarget(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong.");
    }
  };

  if (query.isPending) return <TableSkeleton rows={8} />;

  if (query.isError) {
    return (
      <div className="space-y-5">
        <PageHeader title="Users" description="Manage who can access CampaignX." />
        <ErrorState
          description="We couldn't load users. Your account may lack the users.view permission."
          onRetry={() => query.refetch()}
        />
      </div>
    );
  }

  const users = query.data ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Users"
        description="Manage who can access CampaignX, what role they hold and what they can do."
        actions={
          <Can permission="users.create">
            <Button onClick={() => setInviteOpen(true)}>
              <UserPlus className="size-4" data-slot="icon" /> Create user
            </Button>
          </Can>
        }
      />

      <UserStats users={users} />

      <DataTable
        columns={columns}
        data={rows}
        selectable={can("users.delete")}
        exportName="campaignx-users"
        searchPlaceholder="Search users, emails, roles..."
        emptyTitle="No users found."
        emptyDescription="Adjust the filters, or invite teammates to collaborate in this workspace."
        emptyAction={
          can("users.create") ? (
            <Button size="sm" onClick={() => setInviteOpen(true)}>
              <UserPlus className="size-4" data-slot="icon" /> Create user
            </Button>
          ) : null
        }
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger size="sm" className="h-9 w-32" aria-label="Filter by status">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger size="sm" className="h-9 w-40" aria-label="Filter by role">
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All roles</SelectItem>
                {ROLE_ORDER.map((key) => (
                  <SelectItem key={key} value={key}>
                    {ROLE_LABELS[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
              <SelectTrigger
                size="sm"
                className="h-9 w-40"
                aria-label="Filter by department"
              >
                <SelectValue placeholder="Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All departments</SelectItem>
                {departments.map((department) => (
                  <SelectItem key={department} value={department}>
                    {department}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
        bulkActions={
          can("users.delete") ? (
            <span className="text-xs text-muted-foreground">
              {rows.length} users · {ASSIGNABLE_ROLES.length} assignable roles
            </span>
          ) : null
        }
      />

      {rows.length === 0 && users.length > 0 ? (
        <EmptyState
          icon={UsersIcon}
          title="No users match these filters."
          description="Try a different role, status or department filter."
        />
      ) : null}

      <CreateUserDialog open={inviteOpen} onOpenChange={setInviteOpen} />

      <ChangeRoleDialog
        key={`role-${roleTarget?.id ?? "closed"}`}
        user={roleTarget}
        onClose={() => setRoleTarget(null)}
      />
      <UserPermissionsDialog
        key={`perm-${permTarget?.id ?? "closed"}`}
        user={permTarget}
        onClose={() => setPermTarget(null)}
      />
      <UserDetailSheet
        key={`detail-${detailTarget?.id ?? "closed"}`}
        user={detailTarget}
        onClose={() => setDetailTarget(null)}
      />

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {deleteTarget?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              They lose access immediately. Their tasks and comments stay in the
              workspace.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Remove user</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
