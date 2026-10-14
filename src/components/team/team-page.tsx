"use client";

import { useMemo, useState } from "react";
import { MessageSquare, UserPlus, UsersRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { UserChip } from "@/components/common/user-chip";
import { TableSkeleton } from "@/components/common/skeletons";
import { EmptyState, ErrorState } from "@/components/common/states";
import { useTeam } from "@/hooks/use-modules";
import { ROLE_LABELS } from "@/constants/permissions";
import { formatNumber } from "@/lib/format";
import type { RoleKey } from "@/types";

const ROLE_FILTERS: RoleKey[] = [
  "super-admin",
  "admin",
  "campaign-manager",
  "marketing-manager",
  "team-member",
  "viewer",
];

export function TeamPage() {
  const query = useTeam();
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const members = useMemo(() => {
    let result = query.data ?? [];
    if (roleFilter !== "all") result = result.filter((member) => member.role === roleFilter);
    if (statusFilter !== "all") result = result.filter((member) => member.status === statusFilter);
    return result;
  }, [query.data, roleFilter, statusFilter]);

  if (query.isPending) return <TableSkeleton rows={6} />;

  if (query.isError) {
    return (
      <div className="space-y-5">
        <PageHeader title="Team" description="Everyone working on your campaigns." />
        <ErrorState description="We couldn't load your team." onRetry={() => query.refetch()} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Team"
        description="Everyone working on your campaigns — workload, roles and performance."
        actions={
          <Button variant="outline" size="sm" onClick={() => toast.success("Invitation link copied to clipboard.")}>
            <UserPlus className="size-4" data-slot="icon" /> Invite member
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger size="sm" className="h-9 w-48" aria-label="Filter by role">
            <SelectValue placeholder="Role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            {ROLE_FILTERS.map((role) => (
              <SelectItem key={role} value={role}>
                {ROLE_LABELS[role]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger size="sm" className="h-9 w-36" aria-label="Filter by status">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {members.length === 0 ? (
        <EmptyState
          icon={UsersRound}
          title="No team members found."
          description="Adjust your filters to see more people."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {members.map((member) => (
            <article
              key={member.id}
              className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
            >
              <div className="flex items-start gap-3">
                <UserChip user={member} size="md" className="flex-1" sub={member.title} />
                <StatusBadge value={member.status} />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[10.5px] font-medium text-primary">
                  {ROLE_LABELS[member.role]}
                </span>
                <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10.5px] text-muted-foreground">
                  {member.location ?? "Remote"}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-muted/60 py-2">
                  <p className="text-sm font-semibold tabular-nums">{member.activeCampaigns}</p>
                  <p className="text-[10px] text-muted-foreground">Campaigns</p>
                </div>
                <div className="rounded-lg bg-muted/60 py-2">
                  <p className="text-sm font-semibold tabular-nums">{member.tasks}</p>
                  <p className="text-[10px] text-muted-foreground">Tasks</p>
                </div>
                <div className="rounded-lg bg-muted/60 py-2">
                  <p className="text-sm font-semibold tabular-nums">
                    {formatNumber(member.performance)}%
                  </p>
                  <p className="text-[10px] text-muted-foreground">Perf.</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>Performance</span>
                  <span>{member.performance}%</span>
                </div>
                <Progress value={member.performance} aria-label={`${member.name} performance`} />
              </div>

              <div className="mt-auto flex items-center justify-between border-t pt-3">
                <span className="text-[11px] text-muted-foreground">
                  Active {member.lastActive}
                </span>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => toast.success(`Message sent to ${member.name}.`)}
                >
                  <MessageSquare className="size-3.5" /> Message
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
