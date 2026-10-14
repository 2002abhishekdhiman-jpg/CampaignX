import type { Metadata } from "next";
import { CampaignDetailPage } from "@/components/campaigns/campaign-detail-page";
import { CAMPAIGN_TIMELINE } from "@/mocks";

export const metadata: Metadata = {
  title: "Campaign details",
};

export default async function CampaignDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CampaignDetailPage id={id} timeline={CAMPAIGN_TIMELINE} />;
}
