"use client";

import type { ComponentType, ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock3,
  ListTodo,
  Megaphone,
  ShieldCheck,
  UserCog,
  Users as UsersIcon,
  type LucideIcon,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { AnimatedNumber } from "@/components/animations/animated-number";
import { AIActionCards } from "./ai-action-cards";
import { CampaignAlerts } from "./campaign-alerts";
import { CampaignCompletion } from "./campaign-completion";
import { CampaignPerformance } from "./campaign-performance";
import { NotificationsCard } from "./notifications-card";
import { QuickActions } from "./quick-actions";
import { RightDashboardPanel } from "./right-panel";
import { StatsGrid } from "./stats-grid";
import { UpcomingActivities } from "./upcoming-activities";
import { WelcomeSection } from "./welcome-section";
import { useDashboardData } from "@/hooks/use-dashboard";
import { useCampaigns } from "@/hooks/use-campaigns";
import {
  useAuditLogs,
  useContacts,
  useContent,
  useEmailCampaigns,
  useLeads,
  useSocialPosts,
  useTasks,
  useUsers,
} from "@/hooks/use-modules";
import { useCollection } from "@/hooks/use-collection";
import { analyticsService } from "@/services/analytics.service";
import { campaignService } from "@/services/campaign.service";
import { ROLE_LABELS } from "@/constants/permissions";
import { ROLE_ORDER } from "@/lib/permissions";
import { useAuth } from "@/providers/auth-provider";
import { gsap, ScrollTrigger, useGsapContext } from "@/lib/gsap";
import type { RoleKey } from "@/types";
import { cn } from "cn";

/* ------------------------------------------------------------------ */
/* Shared building blocks                                              */
/* ------------------------------------------------------------------ */

/** Sections reveal on scroll once data has settled (skipped for reduced motion). */
function useReveal(ready: boolean) {
  useGsapContext(
    () => {
      const sections = gsap.utils.toArray<HTMLElement>("[data-cx-reveal]");
      sections.forEach((section) => {
        gsap.from(section, {
          y: 16,
          autoAlpha: 0,
          duration: 0.45,
          ease: "power2.out",
          scrollTrigger: { trigger: section, start: "top 92%", once: true },
        });
      });
      ScrollTrigger.refresh();
    },
    [ready],
  );
}

interface MiniStatProps {
  label: string;
  value: number;
  suffix?: string;
  meta?: string;
  icon: LucideIcon;
  tone?: "primary" | "info" | "success" | "warning";
}

const TONES = {
  primary: "bg-primary/10 text-primary",
  info: "bg-info/10 text-info",
  success: "bg-success/10 text-success",
  warning: "bg-warning/15 text-[color-mix(in_oklch,var(--warning),var(--foreground)_30%)]",
} as const;

/** Compact statistic card used across the role dashboards. */
export function MiniStat({ label, value, suffix = "", meta, icon: Icon, tone = "primary" }: MiniStatProps) {
  return (
    <div
      data-cx-reveal
      className="group overflow-hidden rounded-xl border bg-card p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[13px] font-medium text-muted-foreground">{label}</p>
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-110",
            TONES[tone],
          )}
        >
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground">
        <AnimatedNumber value={value} suffix={suffix} />
      </p>
      {meta ? <p className="mt-0.5 text-xs text-muted-foreground">{meta}</p> : null}
    </div>
  );
}

/** Card shell with a heading — keeps dashboard sections visually consistent. */
export function SectionCard({
  title,
  action,
  children,
  className,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      data-cx-reveal
      className={cn("rounded-xl border bg-card p-4 shadow-card", className)}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-2.5">
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} className="h-9 w-full rounded-lg" />
      ))}
    </div>
  );
}

function RowLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between gap-2 rounded-lg px-2 py-2 transition-colors hover:bg-muted/70"
    >
      {children}
      <ArrowRight className="size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* 1. Super Admin — full system + user management                      */
/* ------------------------------------------------------------------ */

function SuperAdminDashboard() {
  const users = useUsers();
  const campaigns = useCampaigns();
  const audit = useAuditLogs();
  const performance = useCollection(
    ["dashboard", "performance"],
    analyticsService.performanceSeries,
  );
  const completion = useCollection(
    ["dashboard", "completion"],
    analyticsService.completion,
  );
  const schedule = useCollection(["dashboard", "schedule"], campaignService.todaySchedule);
  const reminders = useCollection(["dashboard", "reminders"], campaignService.reminders);
  const ready = !(
    users.isPending ||
    campaigns.isPending ||
    audit.isPending ||
    performance.isPending
  );
  useReveal(ready);

  const list = users.data ?? [];
  const active = list.filter((user) => user.status === "active").length;
  const inactive = list.filter(
    (user) => user.status === "inactive" || user.status === "suspended",
  ).length;
  const campaignList = campaigns.data ?? [];
  const activeCampaigns = campaignList.filter((item) => item.status === "active").length;

  const byRole = ROLE_ORDER.map((key) => ({
    key,
    label: ROLE_LABELS[key],
    count: list.filter((user) => user.role === key).length,
  }));
  const maxRoleCount = Math.max(1, ...byRole.map((entry) => entry.count));

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-5">
        <WelcomeSection />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MiniStat label="Total users" value={list.length} icon={UsersIcon} meta="Workspace members" />
          <MiniStat
            label="Active users"
            value={active}
            icon={CheckCircle2}
            tone="success"
            meta={`${list.length - active} inactive / suspended`}
          />
          <MiniStat label="Inactive / suspended" value={inactive} icon={UserCog} tone="warning" meta="Access blocked" />
          <MiniStat
            label="Active campaigns"
            value={activeCampaigns}
            icon={Megaphone}
            tone="info"
            meta={`${campaignList.length} total campaigns`}
          />
        </div>

        <SectionCard
          title="Users by role"
          action={
            <Link
              href="/users"
              className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Manage users <ArrowRight className="size-3" />
            </Link>
          }
        >
          {users.isPending ? (
            <ListSkeleton rows={6} />
          ) : (
            <div className="space-y-2.5">
              {byRole.map((entry) => (
                <div key={entry.key} className="flex items-center gap-3">
                  <span className="w-40 shrink-0 truncate text-xs font-medium text-foreground">
                    {entry.label}
                  </span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <span
                      className="block h-full rounded-full bg-primary transition-all duration-500"
                      style={{ width: `${(entry.count / maxRoleCount) * 100}%` }}
                    />
                  </span>
                  <span className="w-6 text-right text-xs font-semibold tabular-nums text-foreground">
                    {entry.count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <QuickActions />

        <div className="grid gap-4 lg:grid-cols-3">
          <SectionCard title="Recent activity" className="lg:col-span-2">
            {audit.isPending ? (
              <ListSkeleton rows={5} />
            ) : (
              <ul className="divide-y divide-border/70">
                {(audit.data ?? []).slice(0, 6).map((log) => (
                  <li key={log.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm text-foreground">
                        <span className="font-medium">{log.user.name}</span>{" "}
                        <span className="text-muted-foreground">{log.action.toLowerCase()}</span>{" "}
                        <span className="font-medium">{log.record}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {log.module} · {log.timestamp}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium",
                        log.status === "success" && "bg-success/15 text-success",
                        log.status === "warning" && "bg-warning/15 text-[color-mix(in_oklch,var(--warning),var(--foreground)_30%)]",
                        log.status === "failed" && "bg-destructive/15 text-destructive",
                      )}
                    >
                      {log.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
          <NotificationsCard />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <CampaignPerformance query={performance} className="lg:col-span-2" />
          <CampaignCompletion query={completion} />
        </div>
      </div>

      <aside className="flex min-w-0 flex-col gap-5">
        <SectionCard title="Administration">
          <div className="space-y-2">
            <RowLink href="/users">
              <span className="flex items-center gap-2 text-sm text-foreground">
                <UsersIcon className="size-4 text-muted-foreground" /> User management
              </span>
            </RowLink>
            <RowLink href="/roles">
              <span className="flex items-center gap-2 text-sm text-foreground">
                <ShieldCheck className="size-4 text-muted-foreground" /> Roles &amp; permissions
              </span>
            </RowLink>
            <RowLink href="/audit-logs">
              <span className="flex items-center gap-2 text-sm text-foreground">
                <ListTodo className="size-4 text-muted-foreground" /> Audit logs
              </span>
            </RowLink>
            <RowLink href="/settings">
              <span className="flex items-center gap-2 text-sm text-foreground">
                <UserCog className="size-4 text-muted-foreground" /> System settings
              </span>
            </RowLink>
          </div>
        </SectionCard>
        <RightDashboardPanel schedule={schedule} reminders={reminders} />
      </aside>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Admin — operational management                                   */
/* ------------------------------------------------------------------ */

function AdminDashboard() {
  const { stats, performance, completion, activities, schedule, reminders, alerts } =
    useDashboardData();
  const ready = !(
    stats.isPending ||
    performance.isPending ||
    completion.isPending ||
    activities.isPending ||
    schedule.isPending ||
    reminders.isPending ||
    alerts.isPending
  );
  useReveal(ready);

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-5">
        <div className="grid gap-4 lg:grid-cols-[1.7fr_1fr]">
          <WelcomeSection />
          <AIActionCards />
        </div>

        <StatsGrid query={stats} />

        <QuickActions />

        <div className="grid gap-4 lg:grid-cols-3">
          <UpcomingActivities query={activities} />
          <CampaignCompletion query={completion} />
          <CampaignAlerts query={alerts} />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <CampaignPerformance query={performance} className="lg:col-span-2" />
          <NotificationsCard />
        </div>
      </div>

      <RightDashboardPanel schedule={schedule} reminders={reminders} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Campaign Manager — campaign-centric                             */
/* ------------------------------------------------------------------ */

function CampaignManagerDashboard() {
  const campaigns = useCampaigns();
  const tasks = useTasks();
  const performance = useCollection(["dashboard", "performance"], analyticsService.performanceSeries);
  const completion = useCollection(["dashboard", "completion"], analyticsService.completion);
  const activities = useCollection(["dashboard", "activities"], campaignService.upcomingActivities);
  const alerts = useCollection(["dashboard", "alerts"], campaignService.alerts);
  const schedule = useCollection(["dashboard", "schedule"], campaignService.todaySchedule);
  const reminders = useCollection(["dashboard", "reminders"], campaignService.reminders);
  const ready = !(campaigns.isPending || tasks.isPending || performance.isPending);
  useReveal(ready);

  const list = campaigns.data ?? [];
  const active = list.filter((item) => item.status === "active").length;
  const completed = list.filter((item) => item.status === "completed").length;
  const openTasks = (tasks.data ?? []).filter((task) => task.status !== "completed");

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-5">
        <WelcomeSection />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MiniStat label="My campaigns" value={list.length} icon={Megaphone} meta="Assigned to you" />
          <MiniStat label="Active" value={active} icon={CheckCircle2} tone="success" meta="Currently running" />
          <MiniStat label="Completed" value={completed} icon={Circle} tone="info" meta="Delivered" />
          <MiniStat label="Open tasks" value={openTasks.length} icon={ListTodo} tone="warning" meta="Across my campaigns" />
        </div>

        <QuickActions />

        <SectionCard
          title="Campaign progress"
          action={
            <Link href="/campaigns" className="flex items-center gap-1 text-xs font-medium text-primary hover:underline">
              All campaigns <ArrowRight className="size-3" />
            </Link>
          }
        >
          {campaigns.isPending ? (
            <ListSkeleton rows={4} />
          ) : list.length === 0 ? (
            <EmptyState
              icon={Megaphone}
              title="No campaigns assigned yet."
              description="Campaigns assigned to you will appear here with their progress and deadlines."
              className="border-0 py-8"
            />
          ) : (
            <div className="space-y-3">
              {list.slice(0, 5).map((campaign) => (
                <Link
                  key={campaign.id}
                  href={`/campaigns/${campaign.id}`}
                  className="block rounded-lg border bg-background/60 p-3 transition-colors hover:border-primary/35"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate text-sm font-medium text-foreground">{campaign.name}</span>
                    <StatusBadge value={campaign.status} />
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <span
                        className="block h-full rounded-full bg-primary transition-all duration-500"
                        style={{ width: `${campaign.progress}%` }}
                      />
                    </span>
                    <span className="text-xs tabular-nums text-muted-foreground">{campaign.progress}%</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </SectionCard>

        <div className="grid gap-4 lg:grid-cols-3">
          <UpcomingActivities query={activities} />
          <CampaignCompletion query={completion} />
          <CampaignAlerts query={alerts} />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <CampaignPerformance query={performance} className="lg:col-span-2" />
          <NotificationsCard />
        </div>
      </div>

      <RightDashboardPanel schedule={schedule} reminders={reminders} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Marketing Manager — marketing-centric                           */
/* ------------------------------------------------------------------ */

function MarketingManagerDashboard() {
  const leads = useLeads();
  const contacts = useContacts();
  const emails = useEmailCampaigns();
  const posts = useSocialPosts();
  const performance = useCollection(["dashboard", "performance"], analyticsService.performanceSeries);
  const schedule = useCollection(["dashboard", "schedule"], campaignService.todaySchedule);
  const reminders = useCollection(["dashboard", "reminders"], campaignService.reminders);
  const ready = !(leads.isPending || contacts.isPending || performance.isPending);
  useReveal(ready);

  const leadList = leads.data ?? [];
  const qualified = leadList.filter((lead) => ["qualified", "proposal", "won"].includes(lead.status)).length;
  const pipeline = leadList.reduce((sum, lead) => sum + lead.value, 0);
  const emailList = emails.data ?? [];
  const avgOpen = emailList.length
    ? Math.round(emailList.reduce((sum, item) => sum + item.openRate, 0) / emailList.length)
    : 0;
  const socialReach = (posts.data ?? []).reduce((sum, post) => sum + post.reach, 0);

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-5">
        <WelcomeSection />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MiniStat label="Leads" value={leadList.length} icon={UsersIcon} meta="In my pipeline" />
          <MiniStat label="Qualified leads" value={qualified} icon={CheckCircle2} tone="success" meta="Proposal or won" />
          <MiniStat label="Avg. email open rate" value={avgOpen} suffix="%" icon={Megaphone} tone="info" meta={`${emailList.length} campaigns`} />
          <MiniStat label="Social reach" value={socialReach} icon={Circle} tone="warning" meta={`${(posts.data ?? []).length} posts`} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <SectionCard title="Pipeline value">
            <p className="text-2xl font-semibold tracking-tight text-foreground">
              $<AnimatedNumber value={pipeline} />
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {leadList.length} leads · {contacts.data?.length ?? 0} contacts
            </p>
            <Link href="/leads" className="mt-3 flex items-center gap-1 text-xs font-medium text-primary hover:underline">
              Open leads <ArrowRight className="size-3" />
            </Link>
          </SectionCard>
          <SectionCard title="Email performance">
            {emails.isPending ? (
              <ListSkeleton rows={3} />
            ) : (
              <ul className="space-y-2">
                {emailList.slice(0, 3).map((email) => (
                  <li key={email.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate text-foreground">{email.name}</span>
                    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                      {email.openRate}% open
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
          <SectionCard title="Social performance">
            {posts.isPending ? (
              <ListSkeleton rows={3} />
            ) : (
              <ul className="space-y-2">
                {(posts.data ?? []).slice(0, 3).map((post) => (
                  <li key={post.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate text-foreground">{post.platform}</span>
                    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                      {post.reach.toLocaleString()} reach
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>

        <QuickActions />

        <div className="grid gap-4 lg:grid-cols-3">
          <CampaignPerformance query={performance} className="lg:col-span-2" />
          <NotificationsCard />
        </div>
      </div>

      <RightDashboardPanel schedule={schedule} reminders={reminders} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Team Member — assigned work only                                */
/* ------------------------------------------------------------------ */

function TeamMemberDashboard() {
  const tasks = useTasks();
  const campaigns = useCampaigns();
  const ready = !(tasks.isPending || campaigns.isPending);
  useReveal(ready);

  const taskList = tasks.data ?? [];
  const openTasks = taskList.filter((task) => task.status !== "completed");
  const campaignList = campaigns.data ?? [];
  const upcoming = [...taskList]
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <WelcomeSection />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MiniStat label="My tasks" value={taskList.length} icon={ListTodo} meta="Assigned to you" />
        <MiniStat label="Open tasks" value={openTasks.length} icon={Clock3} tone="warning" meta="Still to do" />
        <MiniStat label="My campaigns" value={campaignList.length} icon={Megaphone} tone="info" meta="Assigned campaigns" />
        <MiniStat
          label="Completed"
          value={taskList.filter((task) => task.status === "completed").length}
          icon={CheckCircle2}
          tone="success"
          meta="Tasks finished"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard
          title="My tasks"
          action={
            <Link href="/tasks" className="flex items-center gap-1 text-xs font-medium text-primary hover:underline">
              Open board <ArrowRight className="size-3" />
            </Link>
          }
        >
          {tasks.isPending ? (
            <ListSkeleton rows={4} />
          ) : taskList.length === 0 ? (
            <EmptyState
              icon={ListTodo}
              title="No tasks assigned to you yet."
              description="Tasks your manager assigns to you will show up here."
              className="border-0 py-8"
            />
          ) : (
            <ul className="divide-y divide-border/70">
              {openTasks.slice(0, 5).map((task) => (
                <li key={task.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{task.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{task.campaign}</p>
                  </div>
                  <StatusBadge value={task.status} />
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="My campaigns"
          action={
            <Link href="/campaigns" className="flex items-center gap-1 text-xs font-medium text-primary hover:underline">
              All mine <ArrowRight className="size-3" />
            </Link>
          }
        >
          {campaigns.isPending ? (
            <ListSkeleton rows={4} />
          ) : campaignList.length === 0 ? (
            <EmptyState
              icon={Megaphone}
              title="No campaigns have been assigned to you yet."
              description="Once a campaign manager assigns you to a campaign, it will appear here."
              className="border-0 py-8"
            />
          ) : (
            <div className="space-y-3">
              {campaignList.slice(0, 4).map((campaign) => (
                <Link
                  key={campaign.id}
                  href={`/campaigns/${campaign.id}`}
                  className="block rounded-lg border bg-background/60 p-3 transition-colors hover:border-primary/35"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate text-sm font-medium text-foreground">{campaign.name}</span>
                    <StatusBadge value={campaign.status} />
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <span
                        className="block h-full rounded-full bg-primary transition-all duration-500"
                        style={{ width: `${campaign.progress}%` }}
                      />
                    </span>
                    <span className="text-xs tabular-nums text-muted-foreground">{campaign.progress}%</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Upcoming deadlines">
          {tasks.isPending ? (
            <ListSkeleton rows={3} />
          ) : upcoming.length === 0 ? (
            <EmptyState
              icon={Clock3}
              title="Nothing due soon."
              description="Enjoy the quiet — new deadlines will appear here."
              className="border-0 py-8"
            />
          ) : (
            <ul className="divide-y divide-border/70">
              {upcoming.map((task) => (
                <li key={task.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="truncate text-sm text-foreground">{task.title}</span>
                  <span className="shrink-0 text-xs whitespace-nowrap text-muted-foreground">
                    {new Date(task.dueDate).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <NotificationsCard />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Viewer — read-only overview                                      */
/* ------------------------------------------------------------------ */

function ViewerDashboard() {
  const stats = useCollection(["dashboard", "stats"], analyticsService.dashboardStats);
  const completion = useCollection(["dashboard", "completion"], analyticsService.completion);
  const performance = useCollection(["dashboard", "performance"], analyticsService.performanceSeries);
  const activities = useCollection(["dashboard", "activities"], campaignService.upcomingActivities);
  const schedule = useCollection(["dashboard", "schedule"], campaignService.todaySchedule);
  const reminders = useCollection(["dashboard", "reminders"], campaignService.reminders);
  const content = useContent();
  const ready = !(stats.isPending || performance.isPending || content.isPending);
  useReveal(ready);

  const approved = (content.data ?? []).filter((item) => item.status === "approved");

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-5">
        <WelcomeSection />

        <StatsGrid query={stats} />

        <div className="grid gap-4 lg:grid-cols-3">
          <UpcomingActivities query={activities} />
          <CampaignCompletion query={completion} />
          <SectionCard title="Approved content">
            {content.isPending ? (
              <ListSkeleton rows={3} />
            ) : approved.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No approved content available yet.
              </p>
            ) : (
              <ul className="divide-y divide-border/70">
                {approved.slice(0, 4).map((item) => (
                  <li key={item.id} className="py-2.5">
                    <p className="truncate text-sm font-medium text-foreground">{item.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{item.campaign}</p>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <CampaignPerformance query={performance} className="lg:col-span-2" />
          <SectionCard title="Reports">
            <p className="text-sm text-muted-foreground">
              Authorized reports are available in the Reports module.
            </p>
            <Link
              href="/reports"
              className="mt-3 flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Open reports <ArrowRight className="size-3" />
            </Link>
          </SectionCard>
        </div>
      </div>

      <RightDashboardPanel schedule={schedule} reminders={reminders} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Registry                                                            */
/* ------------------------------------------------------------------ */

const DASHBOARDS: Record<RoleKey, ComponentType> = {
  "super-admin": SuperAdminDashboard,
  admin: AdminDashboard,
  "campaign-manager": CampaignManagerDashboard,
  "marketing-manager": MarketingManagerDashboard,
  "team-member": TeamMemberDashboard,
  viewer: ViewerDashboard,
};

/**
 * Picks the dashboard for the authenticated user's role — six genuinely
 * different dashboards, not one universal layout with swapped titles.
 * Falls back to the read-only Viewer dashboard while auth resolves.
 */
export function RoleDashboard() {
  const { user } = useAuth();
  const Dashboard = DASHBOARDS[user?.role ?? "viewer"] ?? ViewerDashboard;
  return <Dashboard />;
}
