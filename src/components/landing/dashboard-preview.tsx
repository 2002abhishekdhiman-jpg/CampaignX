"use client";

import { motion } from "framer-motion";
import {
  BarChart3,
  Bell,
  FolderOpen,
  LayoutDashboard,
  ListTodo,
  Mail,
  Megaphone,
  Search,
  UserPlus,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { cn } from "cn";
import { CampaignXIcon } from "@/components/branding/campaignx-logo";
import { StatusBadge } from "@/components/common/status-badge";
import {
  CAMPAIGNS,
  COMPLETION_SLICES,
  DASHBOARD_STATS,
  PERFORMANCE_SERIES,
  UPCOMING_ACTIVITIES,
} from "@/mocks";

/* ------------------------------------------------------------------ */
/* Mini sidebar — mirrors the real ERP navigation                       */
/* ------------------------------------------------------------------ */

const PREVIEW_NAV: { label: string; icon: LucideIcon; active?: boolean }[] = [
  { label: "Dashboard", icon: LayoutDashboard, active: true },
  { label: "Campaigns", icon: Megaphone },
  { label: "Leads", icon: UserPlus },
  { label: "Tasks", icon: ListTodo },
  { label: "Content", icon: Mail },
  { label: "Assets", icon: FolderOpen },
  { label: "Analytics", icon: BarChart3 },
  { label: "Team", icon: UsersRound },
];

function PreviewSidebar() {
  return (
    <aside className="hidden w-40 shrink-0 flex-col border-r border-border bg-card/60 md:flex">
      <div className="flex items-center gap-2 px-3 py-3.5">
        <CampaignXIcon className="size-6" />
        <span className="text-sm font-semibold tracking-tight">CampaignX</span>
      </div>
      <nav className="flex-1 space-y-0.5 px-2" aria-hidden>
        {PREVIEW_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <span
              key={item.label}
              className={cn(
                "flex items-center gap-2 rounded-lg px-2 py-1.5 text-[11.5px]",
                item.active
                  ? "bg-accent font-medium text-accent-foreground"
                  : "text-muted-foreground",
              )}
            >
              <Icon className={cn("size-3.5", item.active && "text-primary")} />
              {item.label}
            </span>
          );
        })}
      </nav>
      <div className="m-2 rounded-lg border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 p-2.5">
        <p className="text-[10.5px] font-semibold">CampaignX AI</p>
        <p className="mt-0.5 text-[10px] leading-snug text-muted-foreground">
          Smarter campaign decisions.
        </p>
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* Performance chart — lightweight SVG area (no chart lib in preview)   */
/* ------------------------------------------------------------------ */

function PreviewChart() {
  const data = PERFORMANCE_SERIES;
  const width = 560;
  const height = 150;
  const max = Math.max(...data.map((d) => d.reach));
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * (width - 16) + 8;
    const y = height - 12 - (d.reach / max) * (height - 32);
    return { x, y };
  });
  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const area = `${line} L${points[points.length - 1].x},${height} L${points[0].x},${height} Z`;

  return (
    <div className="min-w-0">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold">Campaign performance</p>
        <span className="text-[10px] text-muted-foreground">Last 6 months</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-32 w-full sm:h-40"
        role="img"
        aria-label="Campaign performance trend over the last six months"
      >
        <defs>
          <linearGradient id="cx-preview-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <line
            key={f}
            x1="8"
            x2={width - 8}
            y1={height * f - 6}
            y2={height * f - 6}
            stroke="currentColor"
            className="text-border"
            strokeWidth="1"
          />
        ))}
        <path d={area} fill="url(#cx-preview-area)" />
        <motion.path
          d={line}
          fill="none"
          stroke="#2563eb"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.1, ease: "easeOut", delay: 0.5 }}
        />
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3" fill="#fff" stroke="#2563eb" strokeWidth="2" />
        ))}
      </svg>
      <div className="mt-1 flex justify-between px-1 text-[10px] text-muted-foreground">
        {data.map((d) => (
          <span key={d.month}>{d.month}</span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Small building blocks                                                */
/* ------------------------------------------------------------------ */

function StatCards() {
  return (
    <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
      {DASHBOARD_STATS.map((stat, index) => (
        <motion.div
          key={stat.key}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.55 + index * 0.07 }}
          className="rounded-xl border bg-card p-3 shadow-card"
        >
          <p className="truncate text-[11px] font-medium text-muted-foreground">
            {stat.label}
          </p>
          <p className="mt-1 text-lg font-semibold tracking-tight tabular-nums">
            {stat.value}
          </p>
          <p
            className={cn(
              "mt-0.5 text-[10.5px] font-medium",
              stat.trend === "up"
                ? "text-success"
                : stat.trend === "down"
                  ? "text-destructive"
                  : "text-warning",
            )}
          >
            {stat.delta} <span className="font-normal text-muted-foreground">{stat.deltaLabel}</span>
          </p>
        </motion.div>
      ))}
    </div>
  );
}

function CampaignRows() {
  return (
    <div className="rounded-xl border bg-card p-3 shadow-card">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-xs font-semibold">Active campaigns</p>
        <span className="text-[10px] font-medium text-primary">View all</span>
      </div>
      <ul className="space-y-2">
        {CAMPAIGNS.slice(0, 4).map((campaign) => (
          <li key={campaign.id} className="rounded-lg border bg-background/60 p-2">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-[11.5px] font-medium">{campaign.name}</span>
              <StatusBadge value={campaign.status} className="px-1.5 py-px text-[10px]" />
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <span
                  className="block h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600"
                  style={{ width: `${campaign.progress}%` }}
                />
              </span>
              <span className="text-[10px] tabular-nums text-muted-foreground">
                {campaign.progress}%
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TasksAndActivity() {
  const total = COMPLETION_SLICES.reduce((sum, slice) => sum + slice.value, 0);
  const completed = COMPLETION_SLICES.find((slice) => slice.key === "completed")?.value ?? 0;
  const pct = Math.round((completed / total) * 100);

  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      <div className="rounded-xl border bg-card p-3 shadow-card">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-semibold">Task completion</p>
          <span className="text-[10px] font-medium text-primary">{pct}%</span>
        </div>
        <div className="space-y-1.5">
          {COMPLETION_SLICES.map((slice) => (
            <div key={slice.key} className="flex items-center gap-2">
              <span className="w-20 shrink-0 truncate text-[10.5px] text-muted-foreground">
                {slice.name}
              </span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <span
                  className={cn(
                    "block h-full rounded-full",
                    slice.key === "completed"
                      ? "bg-success"
                      : slice.key === "overdue"
                        ? "bg-destructive"
                        : slice.key === "pending"
                          ? "bg-warning"
                          : "bg-primary",
                  )}
                  style={{ width: `${(slice.value / total) * 100}%` }}
                />
              </span>
              <span className="w-4 text-right text-[10px] tabular-nums text-muted-foreground">
                {slice.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border bg-card p-3 shadow-card">
        <p className="mb-2 text-xs font-semibold">Recent activity</p>
        <ul className="space-y-1.5">
          {UPCOMING_ACTIVITIES.slice(0, 4).map((activity) => (
            <li key={activity.id} className="flex items-start gap-2">
              <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
              <div className="min-w-0">
                <p className="truncate text-[11px] font-medium">{activity.title}</p>
                <p className="truncate text-[10px] text-muted-foreground">{activity.meta}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function TeamStrip() {
  const members = [
    { name: "Priya Sharma", initials: "PS", color: "bg-emerald-100 text-emerald-700" },
    { name: "Marcus Chen", initials: "MC", color: "bg-amber-100 text-amber-700" },
    { name: "Aisha Khan", initials: "AK", color: "bg-indigo-100 text-indigo-700" },
    { name: "Sofia Almeida", initials: "SA", color: "bg-rose-100 text-rose-700" },
    { name: "Daniel Okafor", initials: "DO", color: "bg-sky-100 text-sky-700" },
  ];
  return (
    <div className="rounded-xl border bg-card p-3 shadow-card">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold">Team members</p>
        <div className="flex -space-x-1.5" aria-hidden>
          {members.map((member) => (
            <span
              key={member.initials}
              className={cn(
                "flex size-6 items-center justify-center rounded-full text-[9px] font-semibold ring-2 ring-card",
                member.color,
              )}
            >
              {member.initials}
            </span>
          ))}
        </div>
      </div>
      <div className="mt-2 space-y-1.5">
        {members.slice(0, 3).map((member) => (
          <div key={member.name} className="flex items-center gap-2">
            <span
              className={cn(
                "flex size-5 items-center justify-center rounded-full text-[9px] font-semibold",
                member.color,
              )}
            >
              {member.initials}
            </span>
            <span className="min-w-0 flex-1 truncate text-[11px]">{member.name}</span>
            <span className="text-[10px] text-muted-foreground">on track</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Exported preview                                                     */
/* ------------------------------------------------------------------ */

interface DashboardPreviewProps {
  className?: string;
  /** Animation delay offset — the hero staggers this in after the CTAs. */
  delay?: number;
}

/**
 * A static-but-realistic CampaignX ERP dashboard, composed from the same
 * mock records the real dashboard renders (stats, campaigns, activity).
 * Purely presentational — no auth, no queries, no business logic.
 */
export function DashboardPreview({ className, delay = 0 }: DashboardPreviewProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border bg-card shadow-[0_24px_60px_-24px_rgb(15_23_42/0.25)]",
        className,
      )}
      aria-hidden
    >
      {/* Browser-ish top bar */}
      <div className="flex items-center gap-2 border-b bg-muted/50 px-3 py-2">
        <span className="size-2 rounded-full bg-red-400/70" />
        <span className="size-2 rounded-full bg-amber-400/70" />
        <span className="size-2 rounded-full bg-emerald-400/70" />
        <span className="ml-2 hidden rounded-md bg-background px-2 py-0.5 text-[10px] text-muted-foreground sm:block">
          app.campaignx.io/dashboard
        </span>
        <span className="ml-auto flex items-center gap-1.5 text-[10px] text-muted-foreground">
          <Search className="size-3" />
          <Bell className="size-3" />
        </span>
      </div>

      <div className="flex">
        <PreviewSidebar />

        <div className="min-w-0 flex-1 p-3 sm:p-4">
          {/* Header row */}
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold tracking-tight">Dashboard</p>
              <p className="text-[11px] text-muted-foreground">
                Welcome back — here&apos;s your campaign overview.
              </p>
            </div>
            <span className="hidden items-center gap-2 rounded-lg border bg-background px-2 py-1 text-[10.5px] text-muted-foreground sm:flex">
              <Search className="size-3" /> Search campaigns, leads…
            </span>
          </div>

          <motion.div
            className="flex flex-col gap-2.5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: delay + 0.35 }}
          >
            <StatCards />

            <div className="grid gap-2.5 lg:grid-cols-[1.6fr_1fr]">
              <div className="rounded-xl border bg-card p-3 shadow-card">
                <PreviewChart />
              </div>
              <CampaignRows />
            </div>

            <TasksAndActivity />
            <TeamStrip />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
