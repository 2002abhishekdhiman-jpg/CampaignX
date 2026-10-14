"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarClock, Eye, Heart, Share2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { TableSkeleton } from "@/components/common/skeletons";
import { EmptyState, ErrorState } from "@/components/common/states";
import { useSocialPosts } from "@/hooks/use-modules";
import { formatDate, formatNumber } from "@/lib/format";
import { cn } from "cn";
import type { SocialPost, SocialStatus } from "@/types";

const PLATFORM_BADGE: Record<SocialPost["platform"], { label: string; className: string }> = {
  Instagram: { label: "IG", className: "bg-rose-100 text-rose-700" },
  LinkedIn: { label: "in", className: "bg-blue-100 text-blue-700" },
  Facebook: { label: "FB", className: "bg-sky-100 text-sky-700" },
  YouTube: { label: "YT", className: "bg-red-100 text-red-700" },
  X: { label: "X", className: "bg-slate-200 text-slate-700" },
};

const PLATFORMS = Object.keys(PLATFORM_BADGE) as SocialPost["platform"][];

export function SocialMediaPage() {
  const query = useSocialPosts();
  const [statusFilter, setStatusFilter] = useState<"all" | SocialStatus>("all");
  const [platformFilter, setPlatformFilter] = useState<"all" | SocialPost["platform"]>("all");

  const posts = useMemo(() => {
    let result = query.data ?? [];
    if (statusFilter !== "all") result = result.filter((post) => post.status === statusFilter);
    if (platformFilter !== "all") result = result.filter((post) => post.platform === platformFilter);
    return result;
  }, [query.data, statusFilter, platformFilter]);

  const totals = useMemo(() => {
    const data = query.data ?? [];
    return {
      reach: data.reduce((sum, post) => sum + post.reach, 0),
      engagement: data.reduce((sum, post) => sum + post.engagement, 0),
      scheduled: data.filter((post) => post.status === "scheduled").length,
      published: data.filter((post) => post.status === "published").length,
    };
  }, [query.data]);

  if (query.isPending) return <TableSkeleton rows={6} />;

  if (query.isError) {
    return (
      <div className="space-y-5">
        <PageHeader title="Social Media" description="Plan, schedule and measure social content." />
        <ErrorState description="We couldn't load social posts." onRetry={() => query.refetch()} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Social Media"
        description="Plan, schedule and measure social content across every channel."
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link href="/content">Open content library</Link>
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total reach", value: formatNumber(totals.reach), tone: "bg-primary/10 text-primary" },
          { label: "Engagement", value: formatNumber(totals.engagement), tone: "bg-info/10 text-info" },
          { label: "Scheduled posts", value: formatNumber(totals.scheduled), tone: "bg-warning/15 text-[color-mix(in_oklch,var(--warning),var(--foreground)_30%)]" },
          { label: "Published", value: formatNumber(totals.published), tone: "bg-success/10 text-success" },
        ].map((tile) => (
          <div key={tile.label} className="rounded-xl border bg-card p-4 shadow-card">
            <div className="flex items-center gap-2">
              <span className={cn("size-2 rounded-full", tile.tone.split(" ")[0])} />
              <p className="text-xs text-muted-foreground">{tile.label}</p>
            </div>
            <p className="mt-1.5 text-xl font-semibold tabular-nums">{tile.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Tabs
          value={statusFilter}
          onValueChange={(value) => setStatusFilter(value as typeof statusFilter)}
        >
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
            <TabsTrigger value="published">Published</TabsTrigger>
            <TabsTrigger value="draft">Drafts</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="ml-auto flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setPlatformFilter("all")}
            className={cn(
              "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
              platformFilter === "all"
                ? "border-primary/40 bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted",
            )}
          >
            All platforms
          </button>
          {PLATFORMS.map((platform) => (
            <button
              key={platform}
              type="button"
              onClick={() => setPlatformFilter(platform)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                platformFilter === platform
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted",
              )}
            >
              {platform}
            </button>
          ))}
        </div>
      </div>

      {posts.length === 0 ? (
        <EmptyState
          title="No posts found."
          description="Adjust your filters, or schedule a post from the Content module."
          action={
            <Button variant="outline" size="sm" onClick={() => { setStatusFilter("all"); setPlatformFilter("all"); }}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {posts.map((post) => {
            const badge = PLATFORM_BADGE[post.platform];
            return (
              <article
                key={post.id}
                className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold",
                      badge.className,
                    )}
                  >
                    {badge.label}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{post.platform}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {formatDate(post.date)} · {post.campaign}
                    </p>
                  </div>
                  <StatusBadge value={post.status} />
                </div>

                <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                  “{post.content}”
                </p>

                <div className="mt-auto flex items-center justify-between border-t pt-3">
                  {post.status === "published" ? (
                    <div className="flex gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Heart className="size-3.5" /> {formatNumber(post.engagement)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Eye className="size-3.5" /> {formatNumber(post.reach)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Share2 className="size-3.5" /> {formatNumber(Math.round(post.engagement / 8))}
                      </span>
                    </div>
                  ) : (
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CalendarClock className="size-3.5" />
                      {post.status === "scheduled"
                        ? `Scheduled for ${formatDate(post.date)}`
                        : "Draft"}
                    </span>
                  )}
                  <Badge variant="secondary" className="font-normal">
                    {post.campaign.split(" ").slice(0, 2).join(" ")}
                  </Badge>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
