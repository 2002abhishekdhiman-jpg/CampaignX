"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/common/states";
import type { CompletionSlice } from "@/types";
import { cn } from "cn";

const SLICE_COLORS: Record<CompletionSlice["key"], string> = {
  completed: "#2563eb",
  inProgress: "#0ea5e9",
  pending: "#f59e0b",
  overdue: "#ef4444",
};

const SLICE_TEXT: Record<CompletionSlice["key"], string> = {
  completed: "text-primary",
  inProgress: "text-info",
  pending: "text-[color-mix(in_oklch,var(--warning),var(--foreground)_30%)]",
  overdue: "text-danger",
};

interface CampaignCompletionProps {
  query: UseQueryResult<CompletionSlice[], Error>;
}

export function CampaignCompletion({ query }: CampaignCompletionProps) {
  if (query.isPending) {
    return (
      <div className="rounded-xl border bg-card p-4 shadow-card">
        <Skeleton className="mb-4 h-4 w-40" />
        <div className="flex items-center gap-4">
          <Skeleton className="size-40 rounded-full" />
          <div className="flex-1 space-y-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-3.5" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (query.isError) {
    return (
      <ErrorState
        description="We couldn't load campaign completion."
        onRetry={() => query.refetch()}
      />
    );
  }

  const slices = query.data;
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const completed = slices.find((slice) => slice.key === "completed")?.value ?? 0;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <section
      data-cx-reveal
      aria-labelledby="completion-title"
      className="flex flex-col rounded-xl border bg-card p-4 shadow-card"
    >
      <div className="mb-2 flex items-center justify-between">
        <h2 id="completion-title" className="text-sm font-semibold text-foreground">
          Campaign Performance
        </h2>
        <span className="text-xs text-muted-foreground">Completion</span>
      </div>

      <div className="relative mx-auto h-44 w-full max-w-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={slices}
              dataKey="value"
              nameKey="name"
              innerRadius="68%"
              outerRadius="96%"
              paddingAngle={3}
              startAngle={90}
              endAngle={-270}
              stroke="none"
              isAnimationActive
              animationDuration={900}
            >
              {slices.map((slice) => (
                <Cell key={slice.key} fill={SLICE_COLORS[slice.key]} />
              ))}
            </Pie>
            <Tooltip
              cursor={false}
              contentStyle={{
                background: "var(--popover)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius)",
                color: "var(--popover-foreground)",
                fontSize: 12,
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tracking-tight text-foreground">
            {percentage}%
          </span>
          <span className="text-[11px] text-muted-foreground">Completed</span>
        </div>
      </div>

      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
        {slices.map((slice) => (
          <li key={slice.key} className="flex items-center gap-2 text-xs">
            <span
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: SLICE_COLORS[slice.key] }}
              aria-hidden
            />
            <span className="truncate text-muted-foreground">{slice.name}</span>
            <span
              className={cn("ml-auto font-medium tabular-nums", SLICE_TEXT[slice.key])}
            >
              {slice.value}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
