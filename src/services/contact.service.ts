import { apiFetch, isMockMode, mockDelay } from "@/lib/api/client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import { CONTACTS, ORGANIZATIONS } from "@/mocks";
import type { Contact, Organization } from "@/types";
import { recordAudit, requirePermission, scopeToUser } from "./guards";

export const contactService = {
  async list(): Promise<Contact[]> {
    const user = requirePermission("contacts.view");
    if (isMockMode) {
      await mockDelay();
      return scopeToUser(user, CONTACTS, (contact) => contact.owner);
    }
    const res = await apiFetch<{ data: Contact[] }>(ENDPOINTS.contacts.list);
    return res.data;
  },

  async create(input: Partial<Contact>): Promise<Contact> {
    const user = requirePermission("contacts.create");
    if (isMockMode) {
      await mockDelay(600);
      const created: Contact = {
        id: `con-${Date.now()}`,
        name: input.name ?? "New Contact",
        email: input.email ?? "",
        phone: input.phone ?? "—",
        organization: input.organization ?? "—",
        campaign: input.campaign ?? "Unassigned",
        owner: {
          name: user.name,
          initials: user.initials,
          color: user.color,
        },
        status: "active",
        lastActivity: "Just now",
      };
      CONTACTS.unshift(created);
      recordAudit({ action: "Created contact", module: "Contacts", record: created.name });
      return created;
    }
    const res = await apiFetch<{ data: Contact }>(ENDPOINTS.contacts.list, {
      method: "POST",
      body: JSON.stringify(input),
    });
    return res.data;
  },
};

export const organizationService = {
  async list(): Promise<Organization[]> {
    const user = requirePermission("organizations.view");
    if (isMockMode) {
      await mockDelay();
      return scopeToUser(user, ORGANIZATIONS, (organization) => organization.owner);
    }
    const res = await apiFetch<{ data: Organization[] }>(ENDPOINTS.organizations.list);
    return res.data;
  },
};
