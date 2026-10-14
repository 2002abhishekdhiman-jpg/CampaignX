"use client";

import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  DollarSign,
  Eye,
  Target,
  TrendingUp,
  UserPlus,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/common/page-header";
import { ErrorState } from "@/components/common/states";
import { useAnalyticsOverview } from "@/hooks/use-modules";
import type { DateRangeKey } from "@/services/analytics.service";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/format";
import { cn } from "cn";

const RANGES: { value: DateRangeKey; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "7d", label: "7 Days" },
  { value: "30d", label: "30 Days" },
  { value: "3m", label: "3 Months" },
  { value: "6m", label: "6 Months" },
  { value: "12m", label: "12 Months" },
  { value: "custom", label: "Custom" },
];

const SOURCE_COLORS = ["#2563eb", "#0ea5e9", "#6366f1", "#14b8a6", "#f59e0b"];

const tooltipStyle = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius)",
  color: "var(--popover-foreground)",
  fontSize: 12,
} as const;

function ChartCard({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("flex flex-col rounded-xl border bg-card p-4 shadow-card", className)}>
      <div className="mb-3">
        <h2 className="text-sm font-semibold">{title}</h2>
        {description ? <p className="mt-0.5 text-xs text-muted-foreground">{description}</p> : null}
      </div>
      <div className="h-60">{children}</div>
    </section>
  );
}

export function AnalyticsPage() {
  const [range, setRange] = useState<DateRangeKey>("30d");
  const query = useAnalyticsOverview(range);

  const kpis = [
    { icon: Eye, label: "Total reach", value: formatNumber(query.data?.totals.reach ?? 0), tone: "bg-primary/10 text-primary" },
    { icon: UserPlus, label: "Leads", value: formatNumber(query.data?.totals.leads ?? 0), tone: "bg-info/10 text-info" },
    { icon: Target, label: "Conversions", value: formatNumber(query.data?.totals.conversions ?? 0), tone: "bg-success/10 text-success" },
    { icon: DollarSign, label: "Revenue", value: formatCurrency(query.data?.totals.revenue ?? 0, true), tone: "bg-success/10 text-success" },
    { icon: TrendingUp, label: "ROI", value: `${(query.data?.totals.roi ?? 0).toFixed(2)}x`, tone: "bg-warning/15 text-[color-mix(in_oklch,var(--warning),var(--foreground)_30%)]" },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Analytics"
        description="Understand what is working across every channel and campaign."
        actions={
          <Select value={range} onValueChange={(value) => setRange(value as DateRangeKey)}>
            <SelectTrigger size="sm" className="h-9 w-36" aria-label="Date range">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {RANGES.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      {query.isPending ? (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-24 rounded-xl" />
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Skeleton className="h-72 rounded-xl" />
            <Skeleton className="h-72 rounded-xl" />
          </div>
        </div>
      ) : query.isError ? (
        <ErrorState
          description="We couldn't load analytics data."
          onRetry={() => query.refetch()}
        />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {kpis.map((kpi) => (
              <div key={kpi.label} className="rounded-xl border bg-card p-4 shadow-card">
                <div className="flex items-center gap-2">
                  <span className={cn("flex size-7 items-center justify-center rounded-lg", kpi.tone)}>
                    <kpi.icon className="size-3.5" />
                  </span>
                  <p className="text-xs text-muted-foreground">{kpi.label}</p>
                </div>
                <p className="mt-1.5 text-xl font-semibold tracking-tight tabular-nums">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {/* Channel performance */}
            <ChartCard title="Channel performance" description="Reach, leads and revenue by channel">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={query.data.channels} margin={{ top: 4, right: 8, bottom: 0, left: -10 }}>
                  <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="channel"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                    tickFormatter={(value: number) => `${Math.round(value / 1000)}k`}
                  />
                  <Tooltip cursor={{ fill: "var(--muted)", opacity: 0.6 }} contentStyle={tooltipStyle} />
                  <Bar dataKey="reach" name="Reach" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={22} animationDuration={800} />
                  <Bar dataKey="leads" name="Leads" fill="#0ea5e9" radius={[4, 4, 0, 0]} maxBarSize={22} animationDuration={800} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* Conversion funnel */}
            <ChartCard title="Conversion funnel" description="From impressions to customers">
              <div className="flex h-full flex-col justify-center gap-2">
                {query.data.funnel.map((stage, index) => {
                  const max = query.data.funnel[0].value;
                  const width = Math.max(8, (stage.value / max) * 100);
                  return (
                    <div key={stage.stage} className="flex items-center gap-3">
                      <span className="w-24 shrink-0 text-right text-[11px] text-muted-foreground">
                        {stage.stage}
                      </span>
                      <div className="h-6 flex-1 overflow-hidden rounded-md bg-muted">
                        <div
                          className="flex h-full items-center rounded-md px-2 text-[10.5px] font-semibold text-white transition-all duration-700"
                          style={{
                            width: `${width}%`,
                            backgroundColor: `color-mix(in oklch, var(--chart-1), transparent ${index * 12}%)`,
                          }}
                        >
                          {formatNumber(stage.value)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ChartCard>

            {/* Lead sources */}
            <ChartCard title="Lead sources" description="Where new leads come from">
              <div className="flex h-full items-center">
                <ResponsiveContainer width="60%" height="100%">
                  <PieChart>
                    <Pie
                      data={query.data.sources}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="58%"
                      outerRadius="88%"
                      paddingAngle={3}
                      stroke="none"
                      animationDuration={800}
                    >
                      {query.data.sources.map((entry, index) => (
                        <Cell key={entry.name} fill={SOURCE_COLORS[index % SOURCE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
                <ul className="flex-1 space-y-2">
                  {query.data.sources.map((entry, index) => (
                    <li key={entry.name} className="flex items-center gap-2 text-xs">
                      <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: SOURCE_COLORS[index % SOURCE_COLORS.length] }}
                      />
                      <span className="text-muted-foreground">{entry.name}</span>
                      <span className="ml-auto font-medium tabular-nums">{entry.value}%</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ChartCard>

            {/* Revenue trends */}
            <ChartCard title="Revenue trends" description="Revenue vs. spend over time">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={query.data.revenue} margin={{ top: 4, right: 8, bottom: 0, left: -10 }}>
                  <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                    tickFormatter={(value: number) => `$${Math.round(value / 1000)}k`}
                  />
                  <Tooltip
                    cursor={{ stroke: "var(--border)" }}
                    contentStyle={tooltipStyle}
                    formatter={(value) => [formatCurrency(Number(value)), ""]}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                    animationDuration={900}
                  />
                  <Line
                    type="monotone"
                    dataKey="spend"
                    name="Spend"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                    dot={{ r: 3 }}
                    animationDuration={900}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          {/* Channel table summary */}
          <section className="overflow-hidden rounded-xl border bg-card shadow-card">
            <div className="border-b px-4 py-3">
              <h2 className="text-sm font-semibold">Channel breakdown</h2>
            </div>
            <div className="cx-scrollbar overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/50 text-left text-xs font-semibold text-muted-foreground">
                    <th className="px-4 py-2.5">Channel</th>
                    <th className="px-4 py-2.5 text-right">Reach</th>
                    <th className="px-4 py-2.5 text-right">Leads</th>
                    <th className="px-4 py-2.5 text-right">Conversions</th>
                    <th className="px-4 py-2.5 text-right">Revenue</th>
                    <th className="px-4 py-2.5 text-right">Conv. rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {query.data.channels.map((channel) => (
                    <tr key={channel.channel} className="transition-colors hover:bg-muted/40">
                      <td className="px-4 py-2.5 font-medium">{channel.channel}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">
                        {formatNumber(channel.reach)}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums">
                        {formatNumber(channel.leads)}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums">
                        {formatNumber(channel.conversions)}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums">
                        {formatCurrency(channel.revenue, true)}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums">
                        {formatPercent((channel.conversions / channel.leads) * 100)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
