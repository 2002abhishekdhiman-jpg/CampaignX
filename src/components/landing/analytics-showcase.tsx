"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { TrendingUp, UsersRound, Zap } from "lucide-react";
import { AnimatedNumber } from "@/components/animations/animated-number";
import { CHANNEL_PERFORMANCE, PERFORMANCE_SERIES, REVENUE_TREND } from "@/mocks";
import { Reveal, Section, SectionHeading } from "./primitives";

/* ------------------------------------------------------------------ */
/* KPI cards                                                           */
/* ------------------------------------------------------------------ */

const KPIS = [
  { label: "Reach", value: 525900, prefix: "", suffix: "", icon: Zap },
  { label: "Leads generated", value: 12840, prefix: "", suffix: "", icon: UsersRound },
  { label: "Conversions", value: 1763, prefix: "", suffix: "", icon: TrendingUp },
  { label: "Revenue tracked", value: 1169000, prefix: "$", suffix: "", icon: TrendingUp },
];

/* ------------------------------------------------------------------ */
/* Performance line chart (SVG, animates on viewport entry)            */
/* ------------------------------------------------------------------ */

function PerformanceChart() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  const width = 640;
  const height = 220;
  const data = PERFORMANCE_SERIES;
  const series = [
    { key: "reach" as const, color: "#2563eb", label: "Reach" },
    { key: "leads" as const, color: "#7c3aed", label: "Leads" },
    { key: "conversions" as const, color: "#0ea5e9", label: "Conversions" },
  ];
  const max = Math.max(...data.flatMap((d) => series.map((s) => d[s.key])));

  const toPoints = (key: "reach" | "leads" | "conversions") =>
    data.map((d, i) => {
      const x = (i / (data.length - 1)) * (width - 40) + 20;
      const y = height - 24 - (d[key] / max) * (height - 48);
      return { x, y };
    });

  const toPath = (points: { x: number; y: number }[]) =>
    points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");

  return (
    <div ref={ref} className="rounded-xl border bg-card p-4 shadow-card">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-foreground">Campaign performance</p>
        <div className="flex items-center gap-3">
          {series.map((s) => (
            <span key={s.key} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span className="size-2 rounded-full" style={{ background: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-48 w-full sm:h-56"
        role="img"
        aria-label="Illustrative chart showing reach, leads and conversions trending upward over six months"
      >
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <line
            key={f}
            x1="20"
            x2={width - 20}
            y1={height * f - 12}
            y2={height * f - 12}
            stroke="currentColor"
            className="text-border"
          />
        ))}
        {series.map((s, index) => (
          <motion.path
            key={s.key}
            d={toPath(toPoints(s.key))}
            fill="none"
            stroke={s.color}
            strokeWidth="2.5"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={inView ? { pathLength: 1, opacity: 1 } : {}}
            transition={{ duration: 1, delay: index * 0.15, ease: "easeOut" }}
          />
        ))}
        {data.map((d, i) => {
          const x = (i / (data.length - 1)) * (width - 40) + 20;
          return (
            <text
              key={d.month}
              x={x}
              y={height - 6}
              textAnchor="middle"
              className="fill-muted-foreground text-[10px]"
            >
              {d.month}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Channel bar chart                                                  */
/* ------------------------------------------------------------------ */

function ChannelChart() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const max = Math.max(...CHANNEL_PERFORMANCE.map((c) => c.leads));

  return (
    <div ref={ref} className="rounded-xl border bg-card p-4 shadow-card">
      <p className="mb-3 text-sm font-semibold text-foreground">Leads by channel</p>
      <ul className="space-y-3">
        {CHANNEL_PERFORMANCE.map((channel, index) => (
          <li key={channel.channel}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="text-foreground">{channel.channel}</span>
              <span className="font-medium tabular-nums text-muted-foreground">
                {channel.leads.toLocaleString()}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <motion.span
                className="block h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600"
                initial={{ width: 0 }}
                animate={inView ? { width: `${(channel.leads / max) * 100}%` } : {}}
                transition={{ duration: 0.7, delay: index * 0.08, ease: "easeOut" }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Revenue vs spend bars                                              */
/* ------------------------------------------------------------------ */

function RevenueChart() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const max = Math.max(...REVENUE_TREND.map((r) => r.revenue));

  return (
    <div ref={ref} className="rounded-xl border bg-card p-4 shadow-card">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground">Revenue vs spend</p>
        <span className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-primary" /> Revenue
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-violet-400" /> Spend
          </span>
        </span>
      </div>
      <div className="flex h-36 items-end justify-between gap-2.5">
        {REVENUE_TREND.map((row, index) => (
          <div key={row.month} className="flex flex-1 flex-col items-center gap-1.5">
            <div className="flex h-28 w-full items-end justify-center gap-1">
              <motion.span
                className="w-1/2 rounded-t bg-primary"
                initial={{ height: 0 }}
                animate={inView ? { height: `${(row.revenue / max) * 100}%` } : {}}
                transition={{ duration: 0.6, delay: index * 0.07, ease: "easeOut" }}
              />
              <motion.span
                className="w-1/2 rounded-t bg-violet-400"
                initial={{ height: 0 }}
                animate={inView ? { height: `${(row.spend / max) * 100}%` } : {}}
                transition={{ duration: 0.6, delay: index * 0.07 + 0.05, ease: "easeOut" }}
              />
            </div>
            <span className="text-[10px] text-muted-foreground">{row.month}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Analytics — animated KPI cards and charts that start when the section
 * enters the viewport. All figures are illustrative sample data drawn from
 * the same mock dataset the product demos use.
 */
export function AnalyticsShowcase() {
  return (
    <Section id="analytics" ariaLabel="Analytics">
      <SectionHeading
        tag="Analytics"
        title={
          <>
            Turn campaign data into <span className="text-primary">better decisions.</span>
          </>
        }
        description="Performance, conversion and team activity update in one place — so the next decision is based on evidence, not guesswork."
      />

      {/* Illustrative-data disclaimer */}
      <Reveal className="mt-4 text-center">
        <span className="inline-block rounded-full border bg-muted/60 px-3 py-1 text-[11px] text-muted-foreground">
          Illustrative sample data — not customer statistics
        </span>
      </Reveal>

      {/* KPI cards */}
      <Reveal stagger className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {KPIS.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-xl border bg-card p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-[13px] font-medium text-muted-foreground">{kpi.label}</p>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-4" aria-hidden />
                </span>
              </div>
              <p className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                {kpi.prefix}
                <AnimatedNumber value={kpi.value} suffix={kpi.suffix} />
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs font-medium text-success">
                <TrendingUp className="size-3.5" aria-hidden />
                trending up
                <span className="font-normal text-muted-foreground">across campaigns</span>
              </p>
            </div>
          );
        })}
      </Reveal>

      {/* Charts */}
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PerformanceChart />
        </div>
        <ChannelChart />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RevenueChart />
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-card">
          <p className="text-sm font-semibold text-foreground">Task completion</p>
          <ul className="mt-3 space-y-3">
            {[
              { label: "Completed", value: 76, tone: "bg-success" },
              { label: "In progress", value: 54, tone: "bg-primary" },
              { label: "In review", value: 32, tone: "bg-warning" },
            ].map((row) => (
              <li key={row.label}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-foreground">{row.label}</span>
                  <span className="font-medium tabular-nums text-muted-foreground">
                    {row.value}%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <motion.span
                    className={`block h-full rounded-full ${row.tone}`}
                    initial={{ width: 0 }}
                    whileInView={{ width: `${row.value}%` }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                  />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 rounded-lg bg-muted/60 p-2.5 text-[11px] leading-relaxed text-muted-foreground">
            Team performance, activity trends and comparisons share the same data model
            as the Reports module.
          </p>
        </div>
      </div>
    </Section>
  );
}
