import type { Metadata } from "next";
import { EmailCampaignsPage } from "@/components/email-campaigns/email-campaigns-page";

export const metadata: Metadata = {
  title: "Email Campaigns",
};

export default function EmailCampaignsRoute() {
  return <EmailCampaignsPage />;
}
