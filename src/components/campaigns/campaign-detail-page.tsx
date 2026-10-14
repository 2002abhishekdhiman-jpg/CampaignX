"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Save } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/common/status-badge";
import { UserChip } from "@/components/common/user-chip";
import { ErrorState } from "@/components/common/states";
import { CreateCampaignDialog } from "./create-campaign-dialog";
import { useCampaign } from "@/hooks/use-campaigns";
import { useContent, useTasks, useTeam } from "@/hooks/use-modules";
import {
  formatCurrency,
  formatDate,
  formatNumber,
  formatPercent,
  APP_LOADED_AT,
} from "@/lib/format";
import type { TaskStatus } from "@/types";

const SERIES = [
  { key: "reach", label: "Reach", color: "#2563eb" },
  { key: "leads", label: "Leads", color: "#16a34a" },
] as const;

const TIMELINE_TONES: Record<string, string> = {
  success: "bg-success",
  info: "bg-info",
  warning: "bg-warning",
  primary: "bg-primary",
  neutral: "bg-muted-foreground",
};

const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  todo: "To Do",
  "in-progress": "In Progress",
  review: "Review",
  completed: "Completed",
};

interface CampaignDetailPageProps {
  id: string;
  timeline: { id: string; title: string; meta: string; time: string; tone: string }[];
}

function OverviewStat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border bg-card p-3.5 shadow-card">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-lg font-semibold tracking-tight text-foreground">{value}</p>
      {sub ? <p className="mt-0.5 text-[11px] text-muted-foreground">{sub}</p> : null}
    </div>
  );
}

export function CampaignDetailPage({ id, timeline }: CampaignDetailPageProps) {
  const query = useCampaign(id);
  const tasks = useTasks();
  const content = useContent();
  const team = useTeam();
  const [editOpen, setEditOpen] = useState(false);
  const [notes, setNotes] = useState(
    "Keep an eye on the Google Ads CPA — shift budget to email if it crosses $42.",
  );

  const campaign = query.data;

  const campaignTasks = useMemo(
    () => (tasks.data ?? []).filter((task) => task.campaign === campaign?.name),
    [tasks.data, campaign?.name],
  );

  const campaignContent = useMemo(
    () => (content.data ?? []).filter((item) => item.campaign === campaign?.name),
    [content.data, campaign?.name],
  );

  const assignedTeam = useMemo(() => {
    const members = team.data ?? [];
    if (!campaign) return members.slice(0, 4);
    const seed = campaign.id.charCodeAt(campaign.id.length - 1);
    return members.filter((_, index) => (index + seed) % 2 === 0).slice(0, 5);
  }, [team.data, campaign]);

  if (query.isPending) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-24 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-80 rounded-xl lg:col-span-2" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  if (query.isError || !campaign) {
    return (
      <ErrorState
        title="Campaign not found."
        description="This campaign may have been deleted, or the link is incorrect."
        onRetry={() => query.refetch()}
      />
    );
  }

  const spendPercent = campaign.budget > 0 ? Math.round((campaign.spend / campaign.budget) * 100) : 0;
  const chartData = [
    { month: "Jun", reach: 41, leads: 18 },
    { month: "Jul", reach: 52, leads: 24 },
    { month: "Aug", reach: 48, leads: 27 },
    { month: "Sep", reach: 66, leads: 33 },
    { month: "Oct", reach: 78, leads: 42 },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3">
        <Link
          href="/campaigns"
          className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Back to Campaigns
        </Link>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
                {campaign.name}
              </h1>
              <StatusBadge value={campaign.status} />
            </div>
            <p className="max-w-2xl text-sm text-muted-foreground">
              {campaign.description}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <UserChip user={campaign.owner} sub="Owner" />
              <span className="text-xs text-muted-foreground">
                {formatDate(campaign.startDate)} → {formatDate(campaign.endDate)}
              </span>
              <span className="flex flex-wrap gap-1">
                {campaign.channels.map((channel) => (
                  <Badge key={channel} variant="secondary" className="font-normal">
                    {channel}
                  </Badge>
                ))}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              Edit campaign
            </Button>
            <Button size="sm" asChild>
              <Link href="/tasks">
                View tasks <ExternalLink className="size-3.5" data-slot="icon" />
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Overview stats */}
      <section aria-label="Campaign overview" className="grid gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <OverviewStat label="Budget" value={formatCurrency(campaign.budget, true)} />
        <OverviewStat
          label="Spend"
          value={formatCurrency(campaign.spend, true)}
          sub={`${spendPercent}% utilized`}
        />
        <OverviewStat label="Leads" value={formatNumber(campaign.leads)} />
        <OverviewStat label="Conversion" value={formatPercent(campaign.conversion)} />
        <OverviewStat label="ROI" value={`${campaign.roi.toFixed(1)}x`} />
        <OverviewStat label="Revenue" value={formatCurrency(campaign.revenue, true)} />
      </section>

      {/* Progress */}
      <Card>
        <CardContent className="space-y-2.5 pt-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Campaign progress</span>
            <span className="text-muted-foreground">{campaign.progress}% complete</span>
          </div>
          <Progress value={campaign.progress} aria-label="Campaign progress" />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Budget used: {formatCurrency(campaign.spend)} of {formatCurrency(campaign.budget)}</span>
            <span>
              {Math.max(
                0,
                Math.round(
                  (new Date(campaign.endDate).getTime() - APP_LOADED_AT) / 86_400_000,
                ),
              )}{" "}
              days remaining
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="performance" className="space-y-4">
        <TabsList className="h-auto flex-wrap">
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="tasks">Tasks ({campaignTasks.length})</TabsTrigger>
          <TabsTrigger value="content">Content ({campaignContent.length})</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
        </TabsList>

        {/* Performance */}
        <TabsContent value="performance" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Reach &amp; leads</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-2 flex gap-4">
                  {SERIES.map((series) => (
                    <span key={series.key} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <span className="size-2 rounded-full" style={{ backgroundColor: series.color }} />
                      {series.label}
                    </span>
                  ))}
                </div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: -18 }}>
                      <defs>
                        <linearGradient id="cx-reach" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#2563eb" stopOpacity={0.25} />
                          <stop offset="100%" stopColor="#2563eb" stopOpacity={0.02} />
                        </linearGradient>
                        <linearGradient id="cx-leads" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#16a34a" stopOpacity={0.25} />
                          <stop offset="100%" stopColor="#16a34a" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                      <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                      <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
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
                      <Area type="monotone" dataKey="reach" stroke="#2563eb" strokeWidth={2} fill="url(#cx-reach)" animationDuration={800} />
                      <Area type="monotone" dataKey="leads" stroke="#16a34a" strokeWidth={2} fill="url(#cx-leads)" animationDuration={800} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Health</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Budget utilized</span>
                    <span className="font-medium">{spendPercent}%</span>
                  </div>
                  <Progress value={spendPercent} />
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Goal completion</span>
                    <span className="font-medium">{campaign.progress}%</span>
                  </div>
                  <Progress value={campaign.progress} />
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Lead target</span>
                    <span className="font-medium">
                      {Math.min(100, Math.round((campaign.leads / 4000) * 100))}%
                    </span>
                  </div>
                  <Progress value={Math.min(100, Math.round((campaign.leads / 4000) * 100))} />
                </div>
                <p className="rounded-lg bg-muted/60 p-3 text-xs leading-relaxed text-muted-foreground">
                  <span className="font-medium text-foreground">AI insight: </span>
                  ROI is trending above the workspace average of 4.8x. Consider scaling
                  the best-performing channel next week.
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tasks */}
        <TabsContent value="tasks">
          <Card>
            <CardHeader>
              <CardTitle>Campaign tasks</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {tasks.isPending ? (
                <div className="space-y-2">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <Skeleton key={index} className="h-12 rounded-lg" />
                  ))}
                </div>
              ) : campaignTasks.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  No tasks linked to this campaign yet.
                </p>
              ) : (
                <ul className="divide-y">
                  {campaignTasks.map((task) => (
                    <li key={task.id} className="flex items-center gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{task.title}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {task.description}
                        </p>
                      </div>
                      <StatusBadge value={task.priority} />
                      <Badge variant="outline" className="text-xs font-normal">
                        {TASK_STATUS_LABEL[task.status]}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Content */}
        <TabsContent value="content">
          <Card>
            <CardHeader>
              <CardTitle>Campaign content</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {content.isPending ? (
                <div className="space-y-2">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <Skeleton key={index} className="h-12 rounded-lg" />
                  ))}
                </div>
              ) : campaignContent.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  No content items yet — create some in the Content module.
                </p>
              ) : (
                <ul className="divide-y">
                  {campaignContent.map((item) => (
                    <li key={item.id} className="flex items-center gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{item.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.channel} · {formatNumber(item.words)} words
                        </p>
                      </div>
                      <StatusBadge value={item.status} />
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Team */}
        <TabsContent value="team">
          <Card>
            <CardHeader>
              <CardTitle>Assigned team</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {team.isPending ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <Skeleton key={index} className="h-16 rounded-lg" />
                  ))}
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {assignedTeam.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center gap-3 rounded-lg border p-3"
                    >
                      <UserChip user={member} sub={member.title ?? member.role} size="md" />
                      <div className="ml-auto text-right">
                        <p className="text-sm font-medium">{member.performance}%</p>
                        <p className="text-[11px] text-muted-foreground">performance</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Activity */}
        <TabsContent value="activity">
          <Card>
            <CardHeader>
              <CardTitle>Activity timeline</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <ol className="relative space-y-5 border-l pl-5">
                {timeline.map((entry) => (
                  <li key={entry.id} className="relative">
                    <span
                      className={`absolute top-1 -left-[26px] size-2.5 rounded-full ring-4 ring-background ${TIMELINE_TONES[entry.tone] ?? "bg-muted-foreground"}`}
                      aria-hidden
                    />
                    <p className="text-sm font-medium">{entry.title}</p>
                    <p className="text-xs text-muted-foreground">{entry.meta}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{entry.time}</p>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notes */}
        <TabsContent value="notes">
          <Card>
            <CardHeader>
              <CardTitle>Internal notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-4">
              <Textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={5}
                placeholder="Share context, decisions and follow-ups with your team..."
                aria-label="Internal notes"
              />
              <div className="flex justify-end">
                <Button
                  size="sm"
                  onClick={() => toast.success("Changes saved.")}
                  disabled={!notes.trim()}
                >
                  <Save className="size-4" data-slot="icon" />
                  Save notes
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <CreateCampaignDialog
        campaign={campaign}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
    </div>
  );
}
