import { apiFetch, isMockMode, mockDelay } from "@/lib/api/client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import { REPORTS } from "@/mocks";
import type { Report } from "@/types";
import { requirePermission } from "./guards";

export const reportService = {
  async list(): Promise<Report[]> {
    requirePermission("reports.view");
    if (isMockMode) {
      await mockDelay();
      return REPORTS;
    }
    const res = await apiFetch<{ data: Report[] }>(ENDPOINTS.reports.list);
    return res.data;
  },

  /** Simulates generating a new report on the backend. */
  async generate(type: Report["type"], name: string): Promise<Report> {
    requirePermission("reports.export");
    if (isMockMode) {
      await mockDelay(900);
      const report: Report = {
        id: `rep-${Date.now()}`,
        name,
        type,
        status: "ready",
        generatedAt: "Just now",
        format: "PDF",
        size: "1.1 MB",
      };
      REPORTS.unshift(report);
      return report;
    }
    const res = await apiFetch<{ data: Report }>(ENDPOINTS.reports.list, {
      method: "POST",
      body: JSON.stringify({ type, name }),
    });
    return res.data;
  },
};
