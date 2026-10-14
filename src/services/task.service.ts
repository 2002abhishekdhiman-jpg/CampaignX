import { apiFetch, isMockMode, mockDelay } from "@/lib/api/client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import { CAMPAIGNS, TASKS, iso } from "@/mocks";
import type { CalendarEvent, Task, TaskStatus } from "@/types";
import { recordAudit, requirePermission, scopeToUser } from "./guards";

export const taskService = {
  async list(): Promise<Task[]> {
    const user = requirePermission("tasks.view");
    if (isMockMode) {
      await mockDelay();
      return scopeToUser(user, TASKS, (task) => task.assignee);
    }
    const res = await apiFetch<{ data: Task[] }>(ENDPOINTS.tasks.list);
    return res.data;
  },

  async create(input: Partial<Task>): Promise<Task> {
    const user = requirePermission("tasks.create");
    if (isMockMode) {
      await mockDelay(600);
      const created: Task = {
        id: `tsk-${Date.now()}`,
        title: input.title ?? "New task",
        description: input.description ?? "",
        assignee: input.assignee ?? {
          name: user.name,
          initials: user.initials,
          color: user.color,
        },
        campaign: input.campaign ?? CAMPAIGNS[0].name,
        priority: input.priority ?? "medium",
        status: "todo",
        dueDate: input.dueDate ?? iso(3),
      };
      TASKS.unshift(created);
      recordAudit({ action: "Created task", module: "Tasks", record: created.title });
      return created;
    }
    const res = await apiFetch<{ data: Task }>(ENDPOINTS.tasks.list, {
      method: "POST",
      body: JSON.stringify(input),
    });
    return res.data;
  },

  async updateStatus(id: string, status: TaskStatus): Promise<Task> {
    requirePermission("tasks.update");
    if (isMockMode) {
      await mockDelay(350);
      const index = TASKS.findIndex((item) => item.id === id);
      if (index === -1) throw new Error("Task not found");
      // Immutable update so react-query's structural sharing sees the change.
      TASKS[index] = { ...TASKS[index], status };
      return TASKS[index];
    }
    const res = await apiFetch<{ data: Task }>(`${ENDPOINTS.tasks.list}/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    return res.data;
  },
};

export const calendarService = {
  /** Campaign events rendered on the month calendar. */
  async events(): Promise<CalendarEvent[]> {
    const user = requirePermission("calendar.view");
    if (isMockMode) {
      await mockDelay(280);
      const events: CalendarEvent[] = [];
      const campaigns = scopeToUser(user, CAMPAIGNS, (campaign) => campaign.owner);
      const tasks = scopeToUser(user, TASKS, (task) => task.assignee);
      campaigns.forEach((campaign, index) => {
        events.push({
          id: `cal-${campaign.id}-start`,
          date: campaign.startDate,
          label: `${campaign.name} starts`,
          type: "launch",
        });
        events.push({
          id: `cal-${campaign.id}-end`,
          date: campaign.endDate,
          label: `${campaign.name} ends`,
          type: "deadline",
        });
        events.push({
          id: `cal-${campaign.id}-review`,
          date: iso(index + 2),
          label: `${campaign.name} review`,
          type: "meeting",
        });
      });
      tasks.forEach((task) => {
        events.push({
          id: `cal-${task.id}`,
          date: task.dueDate,
          label: task.title,
          type: "task",
        });
      });
      return events;
    }
    const res = await apiFetch<{ data: CalendarEvent[] }>("/api/calendar/events");
    return res.data;
  },
};
