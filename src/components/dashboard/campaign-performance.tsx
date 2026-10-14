"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ErrorState } from "@/components/common/states";
import type { CampaignMetricPoint } from "@/types";
import { cn } from "cn";
import { useState } from "react";

const SERIES = [
  { key: "reach", label: "Reach", color: "#2563eb" },
  { key: "engagement", label: "Engagement", color: "#0ea5e9" },
  { key: "leads", label: "Leads", color: "#6366f1" },
  { key: "conversions", label: "Conversions", color: "#14b8a6" },
] as const;

const RANGES = [
  { value: "this-month", label: "This Month", slice: -2 },
  { value: "3-months", label: "Last 3 Months", slice: -3 },
  { value: "6-months", label: "Last 6 Months", slice: -99 },
] as const;

interface CampaignPerformanceProps {
  query: UseQueryResult<CampaignMetricPoint[], Error>;
  className?: string;
}

export function CampaignPerformance({ query, className }: CampaignPerformanceProps) {
  const [range, setRange] = useState("6-months");
  const slice = RANGES.find((item) => item.value === range)?.slice ?? -99;

  return (
    <section
      data-cx-reveal
      aria-labelledby="performance-title"
      className={cn(
        "flex flex-col rounded-xl border bg-card p-4 shadow-card",
        className,
      )}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="performance-title" className="text-sm font-semibold text-foreground">
            Campaign Performance Overview
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Reach, engagement, leads and conversions over time
          </p>
        </div>
        <Select value={range} onValueChange={setRange}>
          <SelectTrigger size="sm" className="h-8 w-36 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            {RANGES.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mb-2 flex flex-wrap gap-x-4 gap-y-1.5">
        {SERIES.map((series) => (
          <span key={series.key} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: series.color }}
              aria-hidden
            />
            {series.label}
          </span>
        ))}
      </div>

      {query.isPending ? (
        <div className="flex h-56 items-end gap-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="flex-1 rounded-t-md" style={{ height: `${40 + ((index * 13) % 55)}%` }} />
          ))}
        </div>
      ) : query.isError ? (
        <ErrorState
          description="We couldn't load performance data."
          onRetry={() => query.refetch()}
        />
      ) : (
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={slice === -99 ? query.data : query.data.slice(slice)}
              margin={{ top: 4, right: 4, bottom: 0, left: -18 }}
              barGap={2}
            >
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                dy={4}
              />
              <YAxis
                domain={[0, 100]}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
              />
              <Tooltip
                cursor={{ fill: "var(--muted)", opacity: 0.6 }}
                contentStyle={{
                  background: "var(--popover)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius)",
                  color: "var(--popover-foreground)",
                  fontSize: 12,
                }}
              />
              {SERIES.map((series) => (
                <Bar
                  key={series.key}
                  dataKey={series.key}
                  name={series.label}
                  fill={series.color}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={14}
                  animationDuration={800}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
