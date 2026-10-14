import { apiFetch, isMockMode, mockDelay } from "@/lib/api/client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import { APPROVALS, NOTIFICATIONS, TEAM_MEMBERS } from "@/mocks";
import type { Approval, ApprovalStatus, AppNotification, TeamMember } from "@/types";
import { recordAudit, requireAnyPermission, requirePermission, scopeToUser } from "./guards";

export const teamService = {
  async list(): Promise<TeamMember[]> {
    const user = requirePermission("team.view");
    if (isMockMode) {
      await mockDelay();
      return scopeToUser(user, TEAM_MEMBERS, (member) => member);
    }
    const res = await apiFetch<{ data: TeamMember[] }>(ENDPOINTS.team.list);
    return res.data;
  },
};

export const approvalService = {
  async list(): Promise<Approval[]> {
    requirePermission("approvals.view");
    if (isMockMode) {
      await mockDelay();
      return APPROVALS;
    }
    const res = await apiFetch<{ data: Approval[] }>(ENDPOINTS.approvals.list);
    return res.data;
  },

  async decide(id: string, status: ApprovalStatus): Promise<Approval> {
    requireAnyPermission(["approvals.manage", "approve"]);
    if (isMockMode) {
      await mockDelay(450);
      const index = APPROVALS.findIndex((item) => item.id === id);
      if (index === -1) throw new Error("Approval not found");
      // Immutable update so react-query's structural sharing sees the change.
      const approval = { ...APPROVALS[index], status };
      APPROVALS[index] = approval;
      recordAudit({
        action: `Approval ${status}`,
        module: "Approvals",
        record: approval.title,
        status: status === "rejected" ? "warning" : "success",
      });
      return approval;
    }
    const res = await apiFetch<{ data: Approval }>(
      `${ENDPOINTS.approvals.list}/${id}`,
      { method: "PATCH", body: JSON.stringify({ status }) },
    );
    return res.data;
  },
};

export const notificationService = {
  async list(): Promise<AppNotification[]> {
    requirePermission("notifications.view");
    if (isMockMode) {
      await mockDelay(240);
      return NOTIFICATIONS;
    }
    const res = await apiFetch<{ data: AppNotification[] }>(
      ENDPOINTS.notifications.list,
    );
    return res.data;
  },

  async markRead(id: string): Promise<void> {
    requirePermission("notifications.view");
    if (isMockMode) {
      await mockDelay(150);
      const index = NOTIFICATIONS.findIndex((entry) => entry.id === id);
      if (index > -1) {
        // Immutable update so react-query's structural sharing sees the change.
        NOTIFICATIONS[index] = { ...NOTIFICATIONS[index], read: true };
      }
      return;
    }
    await apiFetch(`${ENDPOINTS.notifications.list}/${id}/read`, { method: "POST" });
  },

  async markAllRead(): Promise<void> {
    requirePermission("notifications.view");
    if (isMockMode) {
      await mockDelay(300);
      // Immutable update so react-query's structural sharing sees the change.
      for (let i = 0; i < NOTIFICATIONS.length; i += 1) {
        if (!NOTIFICATIONS[i].read) {
          NOTIFICATIONS[i] = { ...NOTIFICATIONS[i], read: true };
        }
      }
      return;
    }
    await apiFetch(`${ENDPOINTS.notifications.list}/read-all`, { method: "POST" });
  },
};
