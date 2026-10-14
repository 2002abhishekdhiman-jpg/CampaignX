import { apiFetch, isMockMode, mockDelay } from "@/lib/api/client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import {
  CAMPAIGN_ALERTS,
  CAMPAIGNS,
  SMART_REMINDERS,
  TODAY_SCHEDULE,
  UPCOMING_ACTIVITIES,
} from "@/mocks";
import type {
  ActivityEvent,
  Campaign,
  CampaignAlert,
  Reminder,
  ScheduleItem,
} from "@/types";
import {
  ApiError,
  recordAudit,
  requirePermission,
  scopeToUser,
} from "./guards";

export interface CampaignInput {
  name: string;
  description: string;
  budget: number;
  startDate: string;
  endDate: string;
  channels: Campaign["channels"];
}

export const campaignService = {
  async list(): Promise<Campaign[]> {
    const user = requirePermission("campaigns.view");
    if (isMockMode) {
      await mockDelay();
      return scopeToUser(user, CAMPAIGNS, (campaign) => campaign.owner);
    }
    const res = await apiFetch<{ data: Campaign[] }>(ENDPOINTS.campaigns.list);
    return res.data;
  },

  async getById(id: string): Promise<Campaign> {
    const user = requirePermission("campaigns.view");
    if (isMockMode) {
      await mockDelay(240);
      const found = CAMPAIGNS.find((campaign) => campaign.id === id);
      if (!found) throw new Error("Campaign not found");
      if (scopeToUser(user, [found], (campaign) => campaign.owner).length === 0) {
        throw new ApiError("You are not assigned to this campaign.", 403);
      }
      return found;
    }
    const res = await apiFetch<{ data: Campaign }>(ENDPOINTS.campaigns.byId(id));
    return res.data;
  },

  async create(input: CampaignInput): Promise<Campaign> {
    const user = requirePermission("campaigns.create");
    if (isMockMode) {
      await mockDelay(700);
      const created: Campaign = {
        id: `cmp-${Date.now()}`,
        ...input,
        status: "draft",
        owner: {
          name: user.name,
          initials: user.initials,
          color: user.color,
        },
        spend: 0,
        leads: 0,
        conversion: 0,
        roi: 0,
        revenue: 0,
        progress: 0,
      };
      CAMPAIGNS.unshift(created);
      recordAudit({ action: "Created campaign", module: "Campaigns", record: created.name });
      return created;
    }
    const res = await apiFetch<{ data: Campaign }>(ENDPOINTS.campaigns.list, {
      method: "POST",
      body: JSON.stringify(input),
    });
    return res.data;
  },

  async update(id: string, patch: Partial<Campaign>): Promise<Campaign> {
    requirePermission("campaigns.update");
    if (isMockMode) {
      await mockDelay(500);
      const index = CAMPAIGNS.findIndex((campaign) => campaign.id === id);
      if (index === -1) throw new Error("Campaign not found");
      CAMPAIGNS[index] = { ...CAMPAIGNS[index], ...patch };
      recordAudit({ action: "Updated campaign", module: "Campaigns", record: CAMPAIGNS[index].name });
      return CAMPAIGNS[index];
    }
    const res = await apiFetch<{ data: Campaign }>(ENDPOINTS.campaigns.byId(id), {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
    return res.data;
  },

  async remove(id: string): Promise<void> {
    requirePermission("campaigns.delete");
    if (isMockMode) {
      await mockDelay(450);
      const index = CAMPAIGNS.findIndex((campaign) => campaign.id === id);
      if (index > -1) {
        const [removed] = CAMPAIGNS.splice(index, 1);
        recordAudit({
          action: "Deleted campaign",
          module: "Campaigns",
          record: removed?.name ?? id,
          status: "warning",
        });
      }
      return;
    }
    await apiFetch(ENDPOINTS.campaigns.byId(id), { method: "DELETE" });
  },

  /* ---- dashboard side panels ---- */
  async upcomingActivities(): Promise<ActivityEvent[]> {
    requirePermission("campaigns.view");
    if (isMockMode) {
      await mockDelay(260);
      return UPCOMING_ACTIVITIES;
    }
    const res = await apiFetch<{ data: ActivityEvent[] }>(ENDPOINTS.dashboard.activities);
    return res.data;
  },

  async todaySchedule(): Promise<ScheduleItem[]> {
    requirePermission("campaigns.view");
    if (isMockMode) {
      await mockDelay(260);
      return TODAY_SCHEDULE;
    }
    const res = await apiFetch<{ data: ScheduleItem[] }>(ENDPOINTS.dashboard.activities);
    return res.data;
  },

  async reminders(): Promise<Reminder[]> {
    requirePermission("campaigns.view");
    if (isMockMode) {
      await mockDelay(260);
      return SMART_REMINDERS;
    }
    const res = await apiFetch<{ data: Reminder[] }>(ENDPOINTS.dashboard.activities);
    return res.data;
  },

  async alerts(): Promise<CampaignAlert[]> {
    requirePermission("campaigns.view");
    if (isMockMode) {
      await mockDelay(260);
      return CAMPAIGN_ALERTS;
    }
    const res = await apiFetch<{ data: CampaignAlert[] }>(ENDPOINTS.dashboard.activities);
    return res.data;
  },
};
