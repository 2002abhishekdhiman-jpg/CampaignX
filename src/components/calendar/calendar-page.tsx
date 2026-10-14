"use client";

import { useMemo, useState } from "react";
import {
  addDays,
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
} from "date-fns";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Megaphone,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/common/page-header";
import { ErrorState } from "@/components/common/states";
import { useCalendarEvents } from "@/hooks/use-modules";
import { cn } from "cn";
import type { CalendarEvent } from "@/types";

const TYPE_META: Record<CalendarEvent["type"], { label: string; className: string; icon: typeof Megaphone }> = {
  launch: { label: "Launch", className: "bg-primary text-primary-foreground", icon: Megaphone },
  meeting: { label: "Meeting", className: "bg-info text-info-foreground", icon: Users },
  task: { label: "Task", className: "bg-success text-success-foreground", icon: CheckCircle2 },
  deadline: { label: "Deadline", className: "bg-warning text-warning-foreground", icon: CalendarDays },
};

export function CalendarPage() {
  const query = useCalendarEvents();
  const [month, setMonth] = useState(new Date());
  const [selected, setSelected] = useState<Date>(new Date());

  const days = useMemo(
    () =>
      eachDayOfInterval({
        start: startOfMonth(month),
        end: endOfMonth(month),
      }),
    [month],
  );

  const selectedEvents = useMemo(
    () =>
      (query.data ?? []).filter((event) => isSameDay(parseISO(event.date), selected)),
    [query.data, selected],
  );

  const eventsOn = (day: Date) =>
    (query.data ?? []).filter((event) => isSameDay(parseISO(event.date), day));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Calendar"
        description="Campaign launches, meetings, deadlines and tasks — one schedule."
        actions={
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setMonth(new Date());
                setSelected(new Date());
              }}
            >
              Today
            </Button>
            <div className="flex rounded-lg border">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => setMonth((value) => addDays(startOfMonth(value), -1))}
                className="flex size-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => setMonth((value) => addDays(endOfMonth(value), 1))}
                className="flex size-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        {/* Month grid */}
        <div className="rounded-xl border bg-card p-4 shadow-card">
          <h2 className="mb-3 text-sm font-semibold">{format(month, "MMMM yyyy")}</h2>

          {query.isPending ? (
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: 35 }).map((_, index) => (
                <Skeleton key={index} className="h-24 rounded-lg" />
              ))}
            </div>
          ) : query.isError ? (
            <ErrorState
              description="We couldn't load calendar events."
              onRetry={() => query.refetch()}
            />
          ) : (
            <>
              <div className="grid grid-cols-7 gap-1.5 pb-1 text-center text-[11px] font-semibold text-muted-foreground">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                  <div key={day} className="py-1">
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {days.map((day) => {
                  const dayEvents = eventsOn(day);
                  const isSelected = isSameDay(day, selected);
                  return (
                    <button
                      key={day.toISOString()}
                      type="button"
                      onClick={() => setSelected(day)}
                      className={cn(
                        "flex min-h-24 flex-col rounded-lg border p-1.5 text-left transition-all duration-150 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                        isSelected
                          ? "border-primary/60 bg-primary/5 shadow-sm"
                          : "bg-background hover:border-primary/30",
                        !isSameMonth(day, month) && "opacity-50",
                      )}
                    >
                      <span
                        className={cn(
                          "mb-1 flex size-6 items-center justify-center rounded-full text-[11px] font-medium",
                          isToday(day)
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground",
                        )}
                      >
                        {format(day, "d")}
                      </span>
                      <div className="space-y-1">
                        {dayEvents.slice(0, 2).map((event) => (
                          <span
                            key={event.id}
                            className={cn(
                              "block truncate rounded px-1 py-0.5 text-[10px] font-medium text-white",
                              TYPE_META[event.type].className,
                            )}
                            title={event.label}
                          >
                            {event.label}
                          </span>
                        ))}
                        {dayEvents.length > 2 ? (
                          <span className="block px-1 text-[10px] text-muted-foreground">
                            +{dayEvents.length - 2} more
                          </span>
                        ) : null}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex flex-wrap gap-3 border-t pt-3">
                {(Object.keys(TYPE_META) as CalendarEvent["type"][]).map((type) => (
                  <span key={type} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span className={cn("size-2 rounded-full", TYPE_META[type].className)} />
                    {TYPE_META[type].label}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Agenda */}
        <aside className="flex flex-col gap-4">
          <div className="rounded-xl border bg-card p-4 shadow-card">
            <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              {isToday(selected) ? "Today" : format(selected, "EEEE")}
            </p>
            <h2 className="mt-0.5 text-sm font-semibold">{format(selected, "MMMM d, yyyy")}</h2>

            <div className="mt-3 space-y-2">
              {query.isPending ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <Skeleton key={index} className="h-14 rounded-lg" />
                ))
              ) : selectedEvents.length === 0 ? (
                <p className="rounded-lg border border-dashed px-3 py-6 text-center text-xs text-muted-foreground">
                  Nothing scheduled for this day.
                </p>
              ) : (
                selectedEvents.map((event) => {
                  const meta = TYPE_META[event.type];
                  return (
                    <div key={event.id} className="flex items-start gap-2.5 rounded-lg border p-2.5">
                      <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-md", meta.className)}>
                        <meta.icon className="size-3.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{event.label}</p>
                        <p className="text-[11px] text-muted-foreground">{meta.label}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="rounded-xl border bg-card p-4 shadow-card">
            <h3 className="text-sm font-semibold">Upcoming this month</h3>
            <ul className="mt-3 space-y-2.5">
              {(query.data ?? [])
                .filter((event) => parseISO(event.date) >= new Date())
                .sort((a, b) => a.date.localeCompare(b.date))
                .slice(0, 5)
                .map((event) => (
                  <li key={event.id} className="flex items-center gap-2.5">
                    <span className={cn("size-2 shrink-0 rounded-full", TYPE_META[event.type].className)} />
                    <span className="min-w-0 flex-1 truncate text-xs font-medium">
                      {event.label}
                    </span>
                    <span className="text-[10.5px] whitespace-nowrap text-muted-foreground">
                      {format(parseISO(event.date), "MMM d")}
                    </span>
                  </li>
                ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
