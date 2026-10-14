import { apiFetch, isMockMode, mockDelay } from "@/lib/api/client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import { ASSETS, CONTENT_ITEMS } from "@/mocks";
import type { Asset, ContentItem, ContentStatus } from "@/types";
import { recordAudit, requirePermission, scopeToUser } from "./guards";

export const contentService = {
  async list(): Promise<ContentItem[]> {
    const user = requirePermission("content.view");
    if (isMockMode) {
      await mockDelay();
      return scopeToUser(user, CONTENT_ITEMS, (item) => item.owner);
    }
    const res = await apiFetch<{ data: ContentItem[] }>(ENDPOINTS.content.list);
    return res.data;
  },

  async updateStatus(id: string, status: ContentStatus): Promise<ContentItem> {
    requirePermission("content.update");
    if (status === "published") requirePermission("publish");
    if (status === "approved") requirePermission("approve");
    if (isMockMode) {
      await mockDelay(400);
      const index = CONTENT_ITEMS.findIndex((entry) => entry.id === id);
      if (index === -1) throw new Error("Content not found");
      // Immutable update so react-query's structural sharing sees the change.
      const item = { ...CONTENT_ITEMS[index], status };
      CONTENT_ITEMS[index] = item;
      recordAudit({
        action: `Content ${status}`,
        module: "Content",
        record: item.title,
      });
      return item;
    }
    const res = await apiFetch<{ data: ContentItem }>(
      `${ENDPOINTS.content.list}/${id}`,
      { method: "PATCH", body: JSON.stringify({ status }) },
    );
    return res.data;
  },
};

export const assetService = {
  async list(): Promise<Asset[]> {
    const user = requirePermission("assets.view");
    if (isMockMode) {
      await mockDelay();
      return scopeToUser(user, ASSETS, (asset) => asset.owner);
    }
    const res = await apiFetch<{ data: Asset[] }>(ENDPOINTS.assets.list);
    return res.data;
  },

  async create(input: Partial<Asset>): Promise<Asset> {
    const user = requirePermission("assets.create");
    if (isMockMode) {
      await mockDelay(700);
      const created: Asset = {
        id: `ast-${Date.now()}`,
        name: input.name ?? "upload.png",
        type: input.type ?? "image",
        folder: input.folder ?? "Unsorted",
        size: input.size ?? "1.0 MB",
        owner: input.owner ?? {
          name: user.name,
          initials: user.initials,
          color: user.color,
        },
        updatedAt: new Date().toISOString(),
        gradient: input.gradient ?? "from-blue-500 to-indigo-500",
      };
      ASSETS.unshift(created);
      recordAudit({ action: "Uploaded asset", module: "Assets", record: created.name });
      return created;
    }
    const res = await apiFetch<{ data: Asset }>(ENDPOINTS.assets.list, {
      method: "POST",
      body: JSON.stringify(input),
    });
    return res.data;
  },

  async remove(id: string): Promise<void> {
    requirePermission("assets.delete");
    if (isMockMode) {
      await mockDelay(400);
      const index = ASSETS.findIndex((asset) => asset.id === id);
      if (index > -1) {
        const [removed] = ASSETS.splice(index, 1);
        recordAudit({
          action: "Deleted asset",
          module: "Assets",
          record: removed?.name ?? id,
          status: "warning",
        });
      }
      return;
    }
    await apiFetch(`${ENDPOINTS.assets.list}/${id}`, { method: "DELETE" });
  },
};
