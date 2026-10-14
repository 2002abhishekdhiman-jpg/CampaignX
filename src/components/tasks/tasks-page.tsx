"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { addDays, eachDayOfInterval, endOfMonth, format, startOfMonth, formatDistanceToNowStrict, parseISO } from "date-fns";
import { CalendarDays, Kanban, List, Loader2, Plus } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Can } from "@/components/common/can";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { UserChip } from "@/components/common/user-chip";
import { TableSkeleton } from "@/components/common/skeletons";
import { EmptyState, ErrorState } from "@/components/common/states";
import { DataTable } from "@/components/tables/data-table";
import { createAppColumnHelper } from "@/components/tables/table-factory";
import { TEAM_MEMBERS } from "@/mocks";
import { useTasks, useUpdateTaskStatus } from "@/hooks/use-modules";
import { taskService } from "@/services/task.service";
import { formatDate } from "@/lib/format";
import { useAuth } from "@/providers/auth-provider";
import type { Task, TaskStatus } from "@/types";

const helper = createAppColumnHelper<Task>();

const COLUMNS: { key: TaskStatus; label: string; tone: string }[] = [
  { key: "todo", label: "To Do", tone: "bg-muted-foreground" },
  { key: "in-progress", label: "In Progress", tone: "bg-info" },
  { key: "review", label: "Review", tone: "bg-warning" },
  { key: "completed", label: "Completed", tone: "bg-success" },
];

const taskSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters."),
  description: z.string().max(300, "Keep the description short."),
  campaign: z.string().min(1, "Pick a campaign."),
  assignee: z.string().min(1, "Pick an assignee."),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  dueDate: z.string().min(1, "Due date is required."),
});

type TaskFormValues = z.infer<typeof taskSchema>;

/* ------------------------------------------------------------------ */
/* Create task dialog                                                  */
/* ------------------------------------------------------------------ */

function CreateTaskDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: "",
      description: "",
      campaign: "Summer Product Launch",
      assignee: TEAM_MEMBERS[0].name,
      priority: "medium",
      dueDate: format(addDays(new Date(), 3), "yyyy-MM-dd"),
    },
  });

  const priority = useWatch({ control, name: "priority" });

  const onSubmit = async (values: TaskFormValues) => {
    try {
      const assignee = TEAM_MEMBERS.find((member) => member.name === values.assignee);
      await taskService.create({
        title: values.title,
        description: values.description,
        campaign: values.campaign,
        priority: values.priority,
        dueDate: parseISO(values.dueDate).toISOString(),
        assignee: assignee
          ? { name: assignee.name, initials: assignee.initials, color: assignee.color }
          : {
              name: "Abhishek Rao",
              initials: "AR",
              color: "bg-blue-100 text-blue-700",
            },
      });
      await queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task created successfully.");
      reset();
      onOpenChange(false);
    } catch {
      toast.error("Something went wrong.");
    }
  };

  const fieldError = (name: keyof TaskFormValues) =>
    errors[name] ? (
      <p role="alert" className="text-xs text-destructive">
        {errors[name]?.message}
      </p>
    ) : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Create task</DialogTitle>
          <DialogDescription>Assign clear work to your team.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="task-title">Title</Label>
            <Input id="task-title" placeholder="Finalize email launch sequence" {...register("title")} />
            {fieldError("title")}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="task-description">Description</Label>
            <Textarea id="task-description" rows={2} {...register("description")} />
            {fieldError("description")}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Campaign</Label>
              <Select defaultValue="Summer Product Launch" onValueChange={(value) => setValue("campaign", value, { shouldValidate: true })}>
                <SelectTrigger className="w-full" aria-label="Campaign">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["Summer Product Launch", "Q3 Brand Awareness Push", "Enterprise Lead Generation", "Webinar: Scale Your Growth", "Customer Story Series"].map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldError("campaign")}
            </div>
            <div className="space-y-1.5">
              <Label>Assignee</Label>
              <Select defaultValue={TEAM_MEMBERS[0].name} onValueChange={(value) => setValue("assignee", value, { shouldValidate: true })}>
                <SelectTrigger className="w-full" aria-label="Assignee">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TEAM_MEMBERS.map((member) => (
                    <SelectItem key={member.id} value={member.name}>
                      {member.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldError("assignee")}
            </div>
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={(value) => setValue("priority", value as TaskFormValues["priority"], { shouldValidate: true })}>
                <SelectTrigger className="w-full" aria-label="Priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(["low", "medium", "high", "urgent"] as const).map((option) => (
                    <SelectItem key={option} value={option}>
                      {option.charAt(0).toUpperCase() + option.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldError("priority")}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="task-due">Due date</Label>
              <Input id="task-due" type="date" {...register("dueDate")} />
              {fieldError("dueDate")}
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="size-4 animate-spin" data-slot="icon" /> : null}
              Create task
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Kanban board                                                        */
/* ------------------------------------------------------------------ */

function KanbanBoard({ tasks }: { tasks: Task[] }) {
  const updateStatus = useUpdateTaskStatus();

  return (
    <div className="cx-scrollbar -mx-1 flex gap-4 overflow-x-auto px-1 pb-2">
      {COLUMNS.map((column) => {
        const items = tasks.filter((task) => task.status === column.key);
        return (
          <div
            key={column.key}
            className="flex w-72 shrink-0 flex-col rounded-xl border bg-muted/40 p-3"
          >
            <div className="mb-3 flex items-center gap-2">
              <span className={`size-2 rounded-full ${column.tone}`} />
              <h3 className="text-sm font-semibold">{column.label}</h3>
              <span className="ml-auto rounded-full bg-background px-1.5 text-[11px] font-medium tabular-nums text-muted-foreground">
                {items.length}
              </span>
            </div>
            <div className="flex flex-1 flex-col gap-2.5">
              <AnimatePresence initial={false}>
                {items.map((task) => (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.2 }}
                    className="rounded-lg border bg-card p-3 shadow-card"
                  >
                    <p className="text-sm font-medium leading-snug">{task.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {task.description}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <StatusBadge value={task.priority} />
                      <span
                        title={formatDate(task.dueDate)}
                        className="text-[11px] text-muted-foreground"
                      >
                        {formatDistanceToNowStrict(parseISO(task.dueDate), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between border-t pt-2.5">
                      <UserChip user={task.assignee} />
                      <Select
                        value={task.status}
                        onValueChange={(value) =>
                          updateStatus.mutate({
                            id: task.id,
                            status: value as TaskStatus,
                          })
                        }
                      >
                        <SelectTrigger
                          size="sm"
                          className="h-6 w-24 border-none bg-transparent text-[11px]"
                          aria-label="Move task"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {COLUMNS.map((option) => (
                            <SelectItem key={option.key} value={option.key}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {items.length === 0 ? (
                <p className="rounded-lg border border-dashed p-4 text-center text-xs text-muted-foreground">
                  No tasks
                </p>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Calendar view                                                       */
/* ------------------------------------------------------------------ */

function TaskCalendarView({ tasks }: { tasks: Task[] }) {
  const [month, setMonth] = useState(new Date());
  const days = eachDayOfInterval({
    start: startOfMonth(month),
    end: endOfMonth(month),
  });

  return (
    <div className="rounded-xl border bg-card p-4 shadow-card">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold">{format(month, "MMMM yyyy")}</h3>
        <div className="flex gap-1.5">
          <Button
            variant="outline"
            size="xs"
            onClick={() => setMonth((value) => addDays(startOfMonth(value), -1))}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="xs"
            onClick={() => setMonth((value) => addDays(endOfMonth(value), 1))}
          >
            Next
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-muted-foreground">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day} className="py-1">
            {day}
          </div>
        ))}
        {days.map((day) => {
          const dayTasks = tasks.filter(
            (task) => format(parseISO(task.dueDate), "yyyy-MM-dd") === format(day, "yyyy-MM-dd"),
          );
          return (
            <div
              key={day.toISOString()}
              className={`min-h-24 rounded-lg border p-1.5 text-left ${
                format(day, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd")
                  ? "border-primary/50 bg-primary/5"
                  : "bg-background"
              }`}
            >
              <span className="text-[11px] font-medium text-muted-foreground">
                {format(day, "d")}
              </span>
              <div className="mt-1 space-y-1">
                {dayTasks.slice(0, 3).map((task) => (
                  <Link
                    key={task.id}
                    href="/tasks"
                    className={`block truncate rounded px-1.5 py-0.5 text-[10.5px] font-medium text-white ${
                      task.status === "completed"
                        ? "bg-success"
                        : task.priority === "urgent" || task.priority === "high"
                          ? "bg-danger"
                          : "bg-primary"
                    }`}
                    title={task.title}
                  >
                    {task.title}
                  </Link>
                ))}
                {dayTasks.length > 3 ? (
                  <p className="px-1.5 text-[10px] text-muted-foreground">
                    +{dayTasks.length - 3} more
                  </p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function TasksPage() {
  const query = useTasks();
  const { can } = useAuth();
  const [view, setView] = useState("list");
  const [statusFilter, setStatusFilter] = useState("all");
  const [createOpen, setCreateOpen] = useState(false);

  const rows = useMemo(() => {
    const result = query.data ?? [];
    return statusFilter === "all"
      ? result
      : result.filter((task) => task.status === statusFilter);
  }, [query.data, statusFilter]);

  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor("title", {
          header: "Task",
          cell: ({ row }) => (
            <div className="max-w-[300px]">
              <p className="truncate font-medium text-foreground">{row.original.title}</p>
              <p className="truncate text-xs text-muted-foreground">{row.original.description}</p>
            </div>
          ),
        }),
        helper.accessor("campaign", {
          header: "Campaign",
          cell: ({ getValue }) => (
            <span className="block max-w-[180px] truncate text-sm text-muted-foreground">
              {getValue()}
            </span>
          ),
        }),
        helper.accessor("assignee", {
          header: "Assignee",
          cell: ({ getValue }) => <UserChip user={getValue()} />,
        }),
        helper.accessor("priority", {
          header: "Priority",
          cell: ({ getValue }) => <StatusBadge value={getValue()} />,
        }),
        helper.accessor("status", {
          header: "Status",
          cell: ({ getValue }) => <StatusBadge value={getValue()} />,
        }),
        helper.accessor("dueDate", {
          header: "Due date",
          cell: ({ getValue }) => (
            <span className="text-xs whitespace-nowrap text-muted-foreground">
              {formatDate(getValue())}
            </span>
          ),
        }),
      ]),
    [],
  );

  if (query.isPending) return <TableSkeleton rows={10} />;

  if (query.isError) {
    return (
      <div className="space-y-5">
        <PageHeader title="Tasks" description="Plan, assign and ship campaign work." />
        <ErrorState description="We couldn't load tasks." onRetry={() => query.refetch()} />
      </div>
    );
  }

  const createButton = (
    <Can permission="tasks.create">
      <Button onClick={() => setCreateOpen(true)}>
        <Plus className="size-4" data-slot="icon" /> Create Task
      </Button>
    </Can>
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Tasks"
        description="Plan, assign and ship campaign work."
        actions={createButton}
      />

      <div className="flex flex-wrap items-center gap-2">
        <Tabs value={view} onValueChange={setView}>
          <TabsList>
            <TabsTrigger value="list">
              <List className="size-3.5" data-slot="icon" /> List
            </TabsTrigger>
            <TabsTrigger value="kanban">
              <Kanban className="size-3.5" data-slot="icon" /> Kanban
            </TabsTrigger>
            <TabsTrigger value="calendar">
              <CalendarDays className="size-3.5" data-slot="icon" /> Calendar
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger size="sm" className="ml-auto h-8 w-40" aria-label="Filter by status">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent align="end">
            <SelectItem value="all">All statuses</SelectItem>
            {COLUMNS.map((column) => (
              <SelectItem key={column.key} value={column.key}>
                {column.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {view === "list" ? (
        rows.length === 0 ? (
          <EmptyState
            title="No tasks found."
            description="Create your first task to get the team moving."
            action={
              can("tasks.create") ? (
                <Button size="sm" onClick={() => setCreateOpen(true)}>
                  <Plus className="size-4" data-slot="icon" /> Create Task
                </Button>
              ) : null
            }
          />
        ) : (
          <DataTable
            columns={columns}
            data={rows}
            selectable
            exportName="campaignx-tasks"
            searchPlaceholder="Search tasks, campaigns, people..."
            emptyTitle="No tasks found."
            emptyDescription="Adjust filters or create a new task."
          />
        )
      ) : view === "kanban" ? (
        <KanbanBoard tasks={rows} />
      ) : (
        <TaskCalendarView tasks={rows} />
      )}

      <CreateTaskDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
