"use client";

import { useMemo, useState } from "react";
import {
  Bell,
  ClipboardCheck,
  DollarSign,
  FileBarChart,
  ListTodo,
  Megaphone,
  UserPlus,
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/common/page-header";
import { TableSkeleton } from "@/components/common/skeletons";
import { EmptyState, ErrorState } from "@/components/common/states";
import { useNotifications } from "@/hooks/use-modules";
import { notificationService } from "@/services/team.service";
import type { AppNotification, NotificationType } from "@/types";
import { cn } from "cn";

const TYPE_ICONS: Record<NotificationType, { icon: typeof Bell; tone: string }> = {
  lead: { icon: UserPlus, tone: "bg-info/10 text-info" },
  approval: { icon: ClipboardCheck, tone: "bg-success/10 text-success" },
  task: { icon: ListTodo, tone: "bg-primary/10 text-primary" },
  budget: {
    icon: DollarSign,
    tone: "bg-warning/15 text-[color-mix(in_oklch,var(--warning),var(--foreground)_30%)]",
  },
  report: { icon: FileBarChart, tone: "bg-info/10 text-info" },
  campaign: { icon: Megaphone, tone: "bg-primary/10 text-primary" },
};

function useMarkRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationService.markRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

export function NotificationsPage() {
  const queryClient = useQueryClient();
  const query = useNotifications();
  const [tab, setTab] = useState<"all" | "unread">("all");
  const markRead = useMarkRead();
  const markAllRead = useMutation({
    mutationFn: () => notificationService.markAllRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.success("All notifications marked as read.");
    },
  });

  const rows = useMemo(() => {
    const result = query.data ?? [];
    return tab === "unread" ? result.filter((item) => !item.read) : result;
  }, [query.data, tab]);

  const unread = (query.data ?? []).filter((item) => !item.read).length;

  if (query.isPending) return <TableSkeleton rows={8} />;

  if (query.isError) {
    return (
      <div className="space-y-5">
        <PageHeader title="Notifications" description="Everything that happened across your workspace." />
        <ErrorState description="We couldn't load notifications." onRetry={() => query.refetch()} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Notifications"
        description="Everything that happened across your workspace, newest first."
        actions={
          unread > 0 ? (
            <Button
              variant="outline"
              size="sm"
              disabled={markAllRead.isPending}
              onClick={() => markAllRead.mutate()}
            >
              Mark all read ({unread})
            </Button>
          ) : null
        }
      />

      <Tabs value={tab} onValueChange={(value) => setTab(value as typeof tab)}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="unread">
            Unread{unread > 0 ? ` (${unread})` : ""}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {rows.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="All caught up."
          description={tab === "unread" ? "You have no unread notifications." : "No notifications yet."}
        />
      ) : (
        <ul className="divide-y overflow-hidden rounded-xl border bg-card shadow-card">
          {rows.map((item: AppNotification) => {
            const config = TYPE_ICONS[item.type];
            const Icon = config.icon;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => !item.read && markRead.mutate(item.id)}
                  className="flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", config.tone)}>
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span
                        className={cn(
                          "truncate text-sm",
                          item.read ? "font-normal text-foreground" : "font-semibold text-foreground",
                        )}
                      >
                        {item.title}
                      </span>
                      {!item.read ? (
                        <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-label="unread" />
                      ) : null}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {item.description}
                    </span>
                  </span>
                  <span className="shrink-0 text-[11px] whitespace-nowrap text-muted-foreground">
                    {item.time}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
