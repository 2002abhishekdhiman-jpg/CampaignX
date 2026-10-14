import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/landing-page";

export const metadata: Metadata = {
  title: "CampaignX — Plan. Execute. Grow. All in One Powerful ERP.",
  description:
    "CampaignX is an enterprise campaign management ERP: campaigns, teams, leads, marketing operations, analytics and reporting in one role-based platform.",
  keywords: [
    "campaign management",
    "ERP",
    "marketing operations",
    "lead management",
    "analytics",
    "role-based access",
  ],
  openGraph: {
    title: "CampaignX — Plan. Execute. Grow. All in One Powerful ERP.",
    description:
      "Campaigns, teams, leads, marketing operations, analytics and reporting in one role-based platform.",
    type: "website",
    siteName: "CampaignX",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "CampaignX — Plan. Execute. Grow. All in One Powerful ERP.",
    description:
      "Campaigns, teams, leads, marketing operations, analytics and reporting in one role-based platform.",
  },
};

/**
 * Root route — the public landing page, visible to everyone (including
 * signed-in users, who get a "Dashboard" shortcut in the navbar). The
 * navbar and footer come from the (marketing) layout.
 */
export default function HomePage() {
  return <LandingPage />;
}
