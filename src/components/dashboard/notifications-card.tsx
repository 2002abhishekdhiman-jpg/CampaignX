"use client";

import Link from "next/link";
import { ArrowUpRight, Bell, ClipboardCheck, DollarSign, FileBarChart, ListTodo, Megaphone, UserPlus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/common/states";
import { useNotifications } from "@/hooks/use-modules";
import type { NotificationType } from "@/types";
import { cn } from "cn";

const TYPE_ICONS: Record<NotificationType, { icon: typeof Bell; tone: string }> = {
  lead: { icon: UserPlus, tone: "bg-info/10 text-info" },
  approval: { icon: ClipboardCheck, tone: "bg-success/10 text-success" },
  task: { icon: ListTodo, tone: "bg-primary/10 text-primary" },
  budget: { icon: DollarSign, tone: "bg-warning/15 text-[color-mix(in_oklch,var(--warning),var(--foreground)_30%)]" },
  report: { icon: FileBarChart, tone: "bg-info/10 text-info" },
  campaign: { icon: Megaphone, tone: "bg-primary/10 text-primary" },
};

export function NotificationsCard() {
  const query = useNotifications();

  return (
    <section
      data-cx-reveal
      aria-labelledby="notifications-title"
      className="flex flex-col rounded-xl border bg-card p-4 shadow-card"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 id="notifications-title" className="text-sm font-semibold text-foreground">
          Notifications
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
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3">
              <Skeleton className="size-9 rounded-lg" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-2/3" />
                <Skeleton className="h-3 w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : query.isError ? (
        <ErrorState
          description="We couldn't load notifications."
          onRetry={() => query.refetch()}
          className="border-0 py-8"
        />
      ) : (
        <ul className="space-y-1">
          {query.data.slice(0, 5).map((item) => {
            const config = TYPE_ICONS[item.type];
            const Icon = config.icon;
            return (
              <li key={item.id}>
                <Link
                  href="/notifications"
                  className="group flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-muted/70 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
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
                    <span className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-medium text-foreground">
                        {item.title}
                      </span>
                      {!item.read ? (
                        <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-label="unread" />
                      ) : null}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {item.description}
                    </span>
                  </span>
                  <span className="shrink-0 text-[10.5px] whitespace-nowrap text-muted-foreground">
                    {item.time}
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
