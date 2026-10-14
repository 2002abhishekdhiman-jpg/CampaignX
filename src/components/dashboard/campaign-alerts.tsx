"use client";

import Link from "next/link";
import type { UseQueryResult } from "@tanstack/react-query";
import {
  ArrowUpRight,
  CircleAlert,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/common/states";
import { cn } from "cn";
import type { AlertSeverity, CampaignAlert } from "@/types";

const SEVERITY = {
  high: {
    badge: "bg-danger/10 text-danger border-danger/25",
    label: "HIGH",
    icon: CircleAlert,
    tone: "bg-danger/10 text-danger",
  },
  medium: {
    badge: "bg-warning/15 text-[color-mix(in_oklch,var(--warning),var(--foreground)_30%)] border-warning/30",
    label: "MEDIUM",
    icon: CircleAlert,
    tone: "bg-warning/15 text-[color-mix(in_oklch,var(--warning),var(--foreground)_30%)]",
  },
  low: {
    badge: "bg-success/10 text-success border-success/25",
    label: "LOW",
    icon: TrendingUp,
    tone: "bg-success/10 text-success",
  },
} satisfies Record<AlertSeverity, { badge: string; label: string; icon: typeof CircleAlert; tone: string }>;

interface CampaignAlertsProps {
  query: UseQueryResult<CampaignAlert[], Error>;
}

export function CampaignAlerts({ query }: CampaignAlertsProps) {
  return (
    <section
      data-cx-reveal
      aria-labelledby="alerts-title"
      className="flex flex-col rounded-xl border bg-card p-4 shadow-card"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 id="alerts-title" className="text-sm font-semibold text-foreground">
          Campaign Alerts
        </h2>
        <Link
          href="/notifications"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          View All <ArrowUpRight className="size-3.5" />
        </Link>
      </div>

      {query.isPending ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3">
              <Skeleton className="size-9 rounded-lg" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-1/2" />
                <Skeleton className="h-3 w-3/4" />
              </div>
              <Skeleton className="h-5 w-14 rounded-full" />
            </div>
          ))}
        </div>
      ) : query.isError ? (
        <ErrorState
          description="We couldn't load campaign alerts."
          onRetry={() => query.refetch()}
          className="border-0 py-8"
        />
      ) : (
        <ul className="space-y-2">
          {query.data.map((alert) => {
            const config = SEVERITY[alert.severity];
            const Icon = config.icon;
            return (
              <li key={alert.id}>
                <Link
                  href="/analytics"
                  className="group flex items-center gap-3 rounded-lg border border-transparent p-2 transition-all duration-150 hover:border-border hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-lg",
                      config.tone,
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">
                      {alert.campaign}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {alert.message}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide",
                      config.badge,
                    )}
                  >
                    {config.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-auto flex items-center gap-1.5 pt-3 text-[11px] text-muted-foreground">
        <TrendingDown className="size-3.5" />
        Updated a few minutes ago
      </p>
    </section>
  );
}
