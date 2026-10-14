"use client";

import { useState } from "react";
import Link from "next/link";
import type { UseQueryResult } from "@tanstack/react-query";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ListTodo,
  Megaphone,
  Target,
} from "lucide-react";
import { format, isSameDay, parseISO } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/common/states";
import { useCalendarEvents } from "@/hooks/use-modules";
import type { Reminder, ScheduleItem } from "@/types";
import { cn } from "cn";

/* ------------------------------------------------------------------ */
/* Calendar                                                            */
/* ------------------------------------------------------------------ */

const EVENT_DOT: Record<string, string> = {
  launch: "bg-primary",
  meeting: "bg-info",
  task: "bg-success",
  deadline: "bg-warning",
};

function CalendarCard() {
  const [selected, setSelected] = useState<Date>(new Date());
  const eventsQuery = useCalendarEvents();

  const events = (eventsQuery.data ?? []).filter((event) =>
    isSameDay(parseISO(event.date), selected),
  );

  return (
    <section
      aria-labelledby="calendar-title"
      className="rounded-xl border bg-card p-4 shadow-card"
    >
      <div className="mb-1 flex items-center justify-between">
        <h2 id="calendar-title" className="text-sm font-semibold text-foreground">
          Calendar
        </h2>
        <Link
          href="/calendar"
          className="text-xs font-medium text-primary hover:underline"
        >
          Open
        </Link>
      </div>

      {eventsQuery.isPending ? (
        <Skeleton className="mt-3 h-64 rounded-lg" />
      ) : (
        <Calendar
          mode="single"
          selected={selected}
          onSelect={(date) => date && setSelected(date)}
          showOutsideDays
          className="w-full [--cell-size:--spacing(8)]"
        />
      )}

      <div className="mt-2 flex flex-wrap gap-3 border-t pt-2.5">
        {[
          { key: "launch", label: "Launch" },
          { key: "meeting", label: "Meeting" },
          { key: "task", label: "Task" },
          { key: "deadline", label: "Deadline" },
        ].map((item) => (
          <span key={item.key} className="flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
            <span className={cn("size-1.5 rounded-full", EVENT_DOT[item.key])} />
            {item.label}
          </span>
        ))}
      </div>

      <div className="mt-2.5 space-y-1.5 border-t pt-2.5">
        <p className="text-[11px] font-medium text-muted-foreground">
          {format(selected, "EEEE, MMM d")}
        </p>
        {events.length === 0 ? (
          <p className="text-xs text-muted-foreground">No campaign events scheduled.</p>
        ) : (
          <ul className="space-y-1.5">
            {events.slice(0, 4).map((event) => (
              <li key={event.id} className="flex items-center gap-2">
                <span
                  className={cn(
                    "size-1.5 shrink-0 rounded-full",
                    EVENT_DOT[event.type],
                  )}
                />
                <span className="truncate text-xs text-foreground">{event.label}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Today's schedule                                                    */
/* ------------------------------------------------------------------ */

function ScheduleCard({ query }: { query: UseQueryResult<ScheduleItem[], Error> }) {
  return (
    <section
      aria-labelledby="schedule-title"
      className="rounded-xl border bg-card p-4 shadow-card"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 id="schedule-title" className="text-sm font-semibold text-foreground">
          Today&apos;s Schedule
        </h2>
        <Link
          href="/calendar"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          View All <ArrowRight className="size-3" />
        </Link>
      </div>

      {query.isPending ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex gap-3">
              <Skeleton className="h-3.5 w-16" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : query.isError ? (
        <ErrorState
          description="We couldn't load today's schedule."
          onRetry={() => query.refetch()}
          className="border-0 py-6"
        />
      ) : (
        <ol className="relative space-y-4">
          {query.data.map((item, index) => (
            <li key={item.id} className="flex gap-3">
              <span className="w-16 shrink-0 pt-0.5 text-xs font-medium tabular-nums text-muted-foreground">
                {item.time}
              </span>
              <span className="relative flex flex-col items-center">
                <span
                  className={cn(
                    "mt-1 size-2.5 shrink-0 rounded-full ring-4 ring-background",
                    item.state === "now"
                      ? "bg-primary ring-primary/20 animate-cx-pulse-soft"
                      : item.state === "past"
                        ? "bg-muted-foreground/40"
                        : "bg-border",
                  )}
                />
                {index < query.data.length - 1 ? (
                  <span className="mt-1 w-px flex-1 bg-border" aria-hidden />
                ) : null}
              </span>
              <div className="min-w-0 flex-1 pb-1">
                <p className="flex flex-wrap items-center gap-1.5 text-sm font-medium text-foreground">
                  <span className="truncate">{item.title}</span>
                  {item.state === "now" ? (
                    <span className="rounded-full bg-primary px-1.5 py-px text-[9.5px] font-semibold tracking-wide text-primary-foreground">
                      NOW
                    </span>
                  ) : null}
                </p>
                <p className="truncate text-xs text-muted-foreground">{item.meta}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Smart reminders                                                     */
/* ------------------------------------------------------------------ */

const REMINDER_TONES: Record<Reminder["tone"], string> = {
  info: "border-l-primary",
  warning: "border-l-warning",
  danger: "border-l-danger",
  success: "border-l-success",
};

const REMINDER_ICONS: Record<Reminder["tone"], typeof Megaphone> = {
  info: Megaphone,
  warning: Clock,
  danger: Target,
  success: CheckCircle2,
};

function RemindersCard({ query }: { query: UseQueryResult<Reminder[], Error> }) {
  return (
    <section
      aria-labelledby="reminders-title"
      className="rounded-xl border bg-card p-4 shadow-card"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 id="reminders-title" className="text-sm font-semibold text-foreground">
          Smart Reminders
        </h2>
        <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
          <ListTodo className="size-3.5" /> AI picked
        </span>
      </div>

      {query.isPending ? (
        <div className="space-y-2.5">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-14 rounded-lg" />
          ))}
        </div>
      ) : query.isError ? (
        <ErrorState
          description="We couldn't load reminders."
          onRetry={() => query.refetch()}
          className="border-0 py-6"
        />
      ) : (
        <ul className="space-y-2">
          {query.data.map((reminder) => {
            const Icon = REMINDER_ICONS[reminder.tone];
            return (
              <li key={reminder.id}>
                <Link
                  href={reminder.href}
                  className={cn(
                    "group flex items-center gap-2.5 rounded-lg border border-l-2 bg-muted/40 px-3 py-2.5 transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                    REMINDER_TONES[reminder.tone],
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                      {reminder.label}
                    </span>
                    <span className="block truncate text-xs font-medium text-foreground">
                      {reminder.title}
                    </span>
                  </span>
                  <Icon className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Panel                                                               */
/* ------------------------------------------------------------------ */

interface RightDashboardPanelProps {
  schedule: UseQueryResult<ScheduleItem[], Error>;
  reminders: UseQueryResult<Reminder[], Error>;
}

export function RightDashboardPanel({ schedule, reminders }: RightDashboardPanelProps) {
  return (
    <aside
      data-cx-reveal
      aria-label="Calendar and schedule"
      className="flex flex-col gap-4"
    >
      <CalendarCard />
      <ScheduleCard query={schedule} />
      <RemindersCard query={reminders} />
    </aside>
  );
}
