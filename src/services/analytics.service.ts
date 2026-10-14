import { apiFetch, isMockMode, mockDelay } from "@/lib/api/client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import {
  CHANNEL_PERFORMANCE,
  DASHBOARD_STATS,
  FUNNEL_DATA,
  LEAD_SOURCES,
  PERFORMANCE_SERIES,
  REVENUE_TREND,
  COMPLETION_SLICES,
} from "@/mocks";
import type {
  CampaignMetricPoint,
  CompletionSlice,
  DashboardStat,
} from "@/types";
import { requirePermission } from "./guards";

export type DateRangeKey =
  | "today"
  | "7d"
  | "30d"
  | "3m"
  | "6m"
  | "12m"
  | "custom";

export const analyticsService = {
  async dashboardStats(): Promise<DashboardStat[]> {
    requirePermission("analytics.view");
    if (isMockMode) {
      await mockDelay(300);
      return DASHBOARD_STATS;
    }
    const res = await apiFetch<{ data: DashboardStat[] }>(ENDPOINTS.dashboard.stats);
    return res.data;
  },

  async performanceSeries(): Promise<CampaignMetricPoint[]> {
    requirePermission("analytics.view");
    if (isMockMode) {
      await mockDelay(340);
      return PERFORMANCE_SERIES;
    }
    const res = await apiFetch<{ data: CampaignMetricPoint[] }>(
      ENDPOINTS.dashboard.performance,
    );
    return res.data;
  },

  async completion(): Promise<CompletionSlice[]> {
    requirePermission("analytics.view");
    if (isMockMode) {
      await mockDelay(300);
      return COMPLETION_SLICES;
    }
    const res = await apiFetch<{ data: CompletionSlice[] }>(
      ENDPOINTS.dashboard.performance,
    );
    return res.data;
  },

  /** Channel / funnel / source / revenue data for the analytics module. */
  async overview(range: DateRangeKey = "30d") {
    requirePermission("analytics.view");
    if (isMockMode) {
      await mockDelay(380);
      void range;
      return {
        channels: CHANNEL_PERFORMANCE,
        funnel: FUNNEL_DATA,
        sources: LEAD_SOURCES,
        revenue: REVENUE_TREND,
        totals: {
          reach: 525900,
          leads: 12840,
          conversions: 1763,
          revenue: 1169000,
          roi: 4.82,
        },
      };
    }
    return apiFetch<{
      channels: typeof CHANNEL_PERFORMANCE;
      funnel: typeof FUNNEL_DATA;
      sources: typeof LEAD_SOURCES;
      revenue: typeof REVENUE_TREND;
      totals: { reach: number; leads: number; conversions: number; revenue: number; roi: number };
    }>(`${ENDPOINTS.analytics.overview}?range=${range}`);
  },
};
