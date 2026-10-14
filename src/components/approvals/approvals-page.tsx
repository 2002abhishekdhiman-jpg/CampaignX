"use client";

import { useMemo, useState } from "react";
import {
  Archive,
  ClipboardCheck,
  DollarSign,
  FileText,
  Mail,
  Megaphone,
  MessageSquare,
  Share2,
  ThumbsDown,
  ThumbsUp,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { UserChip } from "@/components/common/user-chip";
import { TableSkeleton } from "@/components/common/skeletons";
import { EmptyState, ErrorState } from "@/components/common/states";
import { useApprovals, useDecideApproval } from "@/hooks/use-modules";
import { formatCurrency } from "@/lib/format";
import { useAuth } from "@/providers/auth-provider";
import type { Approval, ApprovalStatus, ApprovalType } from "@/types";
import { cn } from "cn";

const TYPE_META: Record<ApprovalType, { icon: LucideIcon; label: string; tone: string }> = {
  campaign: { icon: Megaphone, label: "Campaign", tone: "bg-primary/10 text-primary" },
  content: { icon: FileText, label: "Content", tone: "bg-info/10 text-info" },
  budget: { icon: DollarSign, label: "Budget", tone: "bg-warning/15 text-[color-mix(in_oklch,var(--warning),var(--foreground)_30%)]" },
  advertisement: { icon: Archive, label: "Advertisement", tone: "bg-primary/10 text-primary" },
  "social-post": { icon: Share2, label: "Social post", tone: "bg-info/10 text-info" },
  "email-campaign": { icon: Mail, label: "Email campaign", tone: "bg-success/10 text-success" },
};

const TABS: { value: "all" | ApprovalStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "changes", label: "Changes requested" },
  { value: "rejected", label: "Rejected" },
];

function ApprovalCard({ approval }: { approval: Approval }) {
  const decide = useDecideApproval();
  const { can } = useAuth();
  const meta = TYPE_META[approval.type];
  const canDecide = can("approvals.manage") || can("approve");
  const resolved = approval.status !== "pending";

  return (
    <article className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-card">
      <div className="flex items-start gap-3">
        <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", meta.tone)}>
          <meta.icon className="size-4.5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-semibold">{approval.title}</h3>
            <StatusBadge value={approval.status} />
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {meta.label} · {approval.campaign}
          </p>
        </div>
        <StatusBadge value={approval.priority} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/50 px-3 py-2">
        <UserChip user={approval.requester} sub={`Submitted ${approval.submittedAt}`} />
        {approval.amount ? (
          <span className="text-sm font-semibold tabular-nums">
            {formatCurrency(approval.amount)}
          </span>
        ) : null}
      </div>

      <div className="flex items-center justify-end gap-2">
        {resolved ? (
          <span className="text-xs text-muted-foreground">
            {approval.status === "approved"
              ? "Approved"
              : approval.status === "rejected"
                ? "Rejected"
                : "Awaiting updates"}
          </span>
        ) : canDecide ? (
          <>
            <Button
              variant="outline"
              size="sm"
              disabled={decide.isPending}
              onClick={() => decide.mutate({ id: approval.id, status: "changes" })}
            >
              <MessageSquare className="size-3.5" data-slot="icon" /> Request changes
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-destructive hover:bg-destructive/10"
              disabled={decide.isPending}
              onClick={() => decide.mutate({ id: approval.id, status: "rejected" })}
            >
              <ThumbsDown className="size-3.5" data-slot="icon" /> Reject
            </Button>
            <Button
              size="sm"
              disabled={decide.isPending}
              onClick={() => decide.mutate({ id: approval.id, status: "approved" })}
            >
              <ThumbsUp className="size-3.5" data-slot="icon" /> Approve
            </Button>
          </>
        ) : (
          <span className="text-xs text-muted-foreground">
            You need approval permissions to decide.
          </span>
        )}
      </div>
    </article>
  );
}

export function ApprovalsPage() {
  const query = useApprovals();
  const [tab, setTab] = useState<"all" | ApprovalStatus>("pending");

  const rows = useMemo(() => {
    const result = query.data ?? [];
    return tab === "all" ? result : result.filter((item) => item.status === tab);
  }, [query.data, tab]);

  const pendingCount = (query.data ?? []).filter((item) => item.status === "pending").length;

  if (query.isPending) return <TableSkeleton rows={6} />;

  if (query.isError) {
    return (
      <div className="space-y-5">
        <PageHeader title="Approvals" description="Review campaigns, content and budgets awaiting sign-off." />
        <ErrorState description="We couldn't load approvals." onRetry={() => query.refetch()} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Approvals"
        description="Review campaigns, content and budgets awaiting sign-off."
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Tabs value={tab} onValueChange={(value) => setTab(value as typeof tab)}>
          <TabsList>
            {TABS.map((item) => (
              <TabsTrigger key={item.value} value={item.value}>
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <ClipboardCheck className="size-3.5" />
          {pendingCount} awaiting your decision
        </span>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="Nothing here."
          description={
            tab === "pending"
              ? "All caught up — no requests are waiting for you."
              : "No requests match this filter."
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {rows.map((approval) => (
            <ApprovalCard key={approval.id} approval={approval} />
          ))}
        </div>
      )}
    </div>
  );
}
