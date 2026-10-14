import { apiFetch, isMockMode, mockDelay } from "@/lib/api/client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import { LEADS } from "@/mocks";
import type { Lead, LeadStatus } from "@/types";
import { recordAudit, requirePermission, scopeToUser } from "./guards";

export const leadService = {
  async list(): Promise<Lead[]> {
    const user = requirePermission("leads.view");
    if (isMockMode) {
      await mockDelay();
      return scopeToUser(user, LEADS, (lead) => lead.owner);
    }
    const res = await apiFetch<{ data: Lead[] }>(ENDPOINTS.leads.list);
    return res.data;
  },

  async create(input: Partial<Lead>): Promise<Lead> {
    const user = requirePermission("leads.create");
    if (isMockMode) {
      await mockDelay(650);
      const created: Lead = {
        id: `lead-${Date.now()}`,
        name: input.name ?? "New Lead",
        email: input.email ?? "",
        phone: input.phone ?? "—",
        organization: input.organization ?? "—",
        source: input.source ?? "Website",
        status: "new",
        score: 50,
        value: input.value ?? 0,
        owner: {
          name: user.name,
          initials: user.initials,
          color: user.color,
        },
        campaign: input.campaign ?? "Unassigned",
        lastActivity: "Just now",
      };
      LEADS.unshift(created);
      recordAudit({ action: "Created lead", module: "Leads", record: created.name });
      return created;
    }
    const res = await apiFetch<{ data: Lead }>(ENDPOINTS.leads.list, {
      method: "POST",
      body: JSON.stringify(input),
    });
    return res.data;
  },

  async updateStatus(id: string, status: LeadStatus): Promise<Lead> {
    requirePermission("leads.update");
    if (isMockMode) {
      await mockDelay(400);
      const index = LEADS.findIndex((item) => item.id === id);
      if (index === -1) throw new Error("Lead not found");
      // Immutable update so react-query's structural sharing sees the change.
      LEADS[index] = { ...LEADS[index], status };
      return LEADS[index];
    }
    const res = await apiFetch<{ data: Lead }>(`${ENDPOINTS.leads.list}/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    return res.data;
  },
};
