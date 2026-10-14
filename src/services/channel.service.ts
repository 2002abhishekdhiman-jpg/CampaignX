import { apiFetch, isMockMode, mockDelay } from "@/lib/api/client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import { EMAIL_CAMPAIGNS, SOCIAL_POSTS } from "@/mocks";
import type { EmailCampaign, SocialPost } from "@/types";
import { requirePermission } from "./guards";

export const emailCampaignService = {
  async list(): Promise<EmailCampaign[]> {
    requirePermission("email.view");
    if (isMockMode) {
      await mockDelay();
      return EMAIL_CAMPAIGNS;
    }
    const res = await apiFetch<{ data: EmailCampaign[] }>(ENDPOINTS.emailCampaigns.list);
    return res.data;
  },
};

export const socialPostService = {
  async list(): Promise<SocialPost[]> {
    requirePermission("social.view");
    if (isMockMode) {
      await mockDelay();
      return SOCIAL_POSTS;
    }
    const res = await apiFetch<{ data: SocialPost[] }>(ENDPOINTS.socialPosts.list);
    return res.data;
  },
};
