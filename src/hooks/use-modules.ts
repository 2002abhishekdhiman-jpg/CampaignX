import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useCollection } from "./use-collection";
import { analyticsService, type DateRangeKey } from "@/services/analytics.service";
import {
  contactService,
  organizationService,
} from "@/services/contact.service";
import { leadService } from "@/services/lead.service";
import { taskService, calendarService } from "@/services/task.service";
import { contentService, assetService } from "@/services/content.service";
import { emailCampaignService, socialPostService } from "@/services/channel.service";
import { reportService } from "@/services/report.service";
import { teamService, approvalService, notificationService } from "@/services/team.service";
import { userService, roleService, auditService } from "@/services/user.service";

/* ---------------- CRM ---------------- */
export const useLeads = () => useCollection(["leads"], leadService.list);
export const useContacts = () => useCollection(["contacts"], contactService.list);
export const useOrganizations = () =>
  useCollection(["organizations"], organizationService.list);

/* ---------------- Work ---------------- */
export const useTasks = () => useCollection(["tasks"], taskService.list);
export const useCalendarEvents = () =>
  useCollection(["calendar", "events"], calendarService.events);

export function useUpdateTaskStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Parameters<typeof taskService.updateStatus>[1] }) =>
      taskService.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Changes saved.");
    },
    onError: () => toast.error("Something went wrong."),
  });
}

/* ---------------- Creative ---------------- */
export const useContent = () => useCollection(["content"], contentService.list);
export const useAssets = () => useCollection(["assets"], assetService.list);
export const useEmailCampaigns = () =>
  useCollection(["email-campaigns"], emailCampaignService.list);
export const useSocialPosts = () =>
  useCollection(["social-posts"], socialPostService.list);

/* ---------------- Insights ---------------- */
export function useAnalyticsOverview(range: DateRangeKey) {
  return useCollection(["analytics", range], () => analyticsService.overview(range));
}
export const useReports = () => useCollection(["reports"], reportService.list);

/* ---------------- Collaboration ---------------- */
export const useTeam = () => useCollection(["team"], teamService.list);
export const useApprovals = () => useCollection(["approvals"], approvalService.list);
export const useNotifications = () =>
  useCollection(["notifications"], notificationService.list);

export function useMarkNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => notificationService.markAllRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.success("All notifications marked as read.");
    },
  });
}

export function useDecideApproval() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: Parameters<typeof approvalService.decide>[1];
    }) => approvalService.decide(id, status),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["approvals"] });
      const messages = {
        approved: "Approved successfully.",
        rejected: "Request rejected.",
        changes: "Changes requested.",
        pending: "Moved back to pending.",
      } as const;
      toast.success(messages[variables.status]);
    },
    onError: () => toast.error("Something went wrong."),
  });
}

/* ---------------- Administration ---------------- */
export const useUsers = () => useCollection(["users"], userService.list);
export const useRoles = () => useCollection(["roles"], roleService.list);
export const useAuditLogs = () => useCollection(["audit-logs"], auditService.list);
