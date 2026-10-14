"use client";

import Link from "next/link";
import type { UseQueryResult } from "@tanstack/react-query";
import { ArrowUpRight, CalendarDays, Megaphone, Target, Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/common/states";
import type { ActivityEvent } from "@/types";
import { cn } from "cn";

const TYPE_ICONS = {
  launch: { Icon: Megaphone, tone: "bg-primary/10 text-primary" },
  social: { Icon: Users, tone: "bg-info/10 text-info" },
  ads: { Icon: Target, tone: "bg-success/10 text-success" },
  meeting: { Icon: CalendarDays, tone: "bg-warning/15 text-[color-mix(in_oklch,var(--warning),var(--foreground)_30%)]" },
} as const;

interface UpcomingActivitiesProps {
  query: UseQueryResult<ActivityEvent[], Error>;
  className?: string;
}

export function UpcomingActivities({ query, className }: UpcomingActivitiesProps) {
  return (
    <section
      data-cx-reveal
      aria-labelledby="upcoming-title"
      className={cn(
        "flex flex-col rounded-xl border bg-card p-4 shadow-card",
        className,
      )}
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 id="upcoming-title" className="text-sm font-semibold text-foreground">
          Upcoming Activities
        </h2>
        <Link
          href="/calendar"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          View All <ArrowUpRight className="size-3.5" />
        </Link>
      </div>

      {query.isPending ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3">
              <Skeleton className="h-10 w-12 rounded-lg" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : query.isError ? (
        <ErrorState
          description="We couldn't load upcoming activities."
          onRetry={() => query.refetch()}
          className="border-0 py-8"
        />
      ) : (
        <ul className="space-y-1.5">
          {query.data.map((activity) => {
            const { Icon, tone } = TYPE_ICONS[activity.type];
            return (
              <li key={activity.id}>
                <Link
                  href="/calendar"
                  className="group flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-muted/70 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <span className="flex size-10 shrink-0 flex-col items-center justify-center rounded-lg border bg-muted/50 leading-none">
                    <span className="text-[9px] font-semibold tracking-wide text-primary">
                      {activity.day.split(" ")[0]}
                    </span>
                    <span className="mt-0.5 text-sm font-semibold text-foreground">
                      {activity.day.split(" ")[1]}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-lg",
                      tone,
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">
                      {activity.title}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {activity.meta}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
