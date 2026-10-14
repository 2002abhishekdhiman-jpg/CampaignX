import { useCollection } from "./use-collection";
import { analyticsService } from "@/services/analytics.service";
import { campaignService } from "@/services/campaign.service";

/** All dashboard queries — cached under stable keys so revisits are instant. */
export function useDashboardData() {
  const stats = useCollection(["dashboard", "stats"], analyticsService.dashboardStats);
  const performance = useCollection(
    ["dashboard", "performance"],
    analyticsService.performanceSeries,
  );
  const completion = useCollection(
    ["dashboard", "completion"],
    analyticsService.completion,
  );
  const activities = useCollection(
    ["dashboard", "activities"],
    campaignService.upcomingActivities,
  );
  const schedule = useCollection(
    ["dashboard", "schedule"],
    campaignService.todaySchedule,
  );
  const reminders = useCollection(
    ["dashboard", "reminders"],
    campaignService.reminders,
  );
  const alerts = useCollection(["dashboard", "alerts"], campaignService.alerts);

  return { stats, performance, completion, activities, schedule, reminders, alerts };
}

export function useCampaignAlerts() {
  return useCollection(["dashboard", "alerts"], campaignService.alerts);
}
