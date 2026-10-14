import { cn } from "cn";
import { humanize } from "@/lib/format";
import type { TaskPriority } from "@/types";

type Tone = "success" | "warning" | "danger" | "info" | "primary" | "neutral";

const TONE_CLASSES: Record<Tone, string> = {
  success: "border-success/25 bg-success/10 text-success",
  warning: "border-warning/30 bg-warning/10 text-[color-mix(in_oklch,var(--warning),var(--foreground)_28%)]",
  danger: "border-danger/25 bg-danger/10 text-danger",
  info: "border-info/25 bg-info/10 text-info",
  primary: "border-primary/25 bg-primary/10 text-primary",
  neutral: "border-border bg-muted text-muted-foreground",
};

/** Canonical status → tone mapping used across every CampaignX module. */
const STATUS_TONES: Record<string, Tone> = {
  // campaigns
  active: "success",
  draft: "neutral",
  scheduled: "info",
  paused: "warning",
  completed: "primary",
  archived: "neutral",
  // leads
  new: "info",
  contacted: "neutral",
  qualified: "primary",
  proposal: "warning",
  won: "success",
  lost: "danger",
  // contacts
  inactive: "neutral",
  unsubscribed: "danger",
  // tasks
  "in-progress": "info",
  review: "warning",
  todo: "neutral",
  urgent: "danger",
  high: "warning",
  medium: "info",
  low: "neutral",
  // content
  approved: "success",
  published: "success",
  // email
  sending: "info",
  sent: "success",
  // social
  // approvals
  pending: "warning",
  rejected: "danger",
  changes: "warning",
  // users
  // reports
  ready: "success",
  generating: "info",
  // audit
  success: "success",
  failed: "danger",
  // misc
  client: "primary",
  partner: "info",
  prospect: "warning",
};

interface StatusBadgeProps {
  value: string;
  className?: string;
}

export function StatusBadge({ value, className }: StatusBadgeProps) {
  const tone = STATUS_TONES[value] ?? "neutral";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        TONE_CLASSES[tone],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current opacity-70" aria-hidden />
      {humanize(value)}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return <StatusBadge value={priority} />;
}

export { TONE_CLASSES };
export type { Tone };
