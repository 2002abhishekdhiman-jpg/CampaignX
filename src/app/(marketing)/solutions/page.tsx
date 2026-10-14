import type { Metadata } from "next";
import { MarketingPageHero } from "@/components/landing/marketing-page-hero";
import { CampaignShowcase } from "@/components/landing/campaign-showcase";
import { RoleBasedSection } from "@/components/landing/role-based-section";
import { LeadManagement } from "@/components/landing/lead-management";
import { FinalCta } from "@/components/landing/final-cta";

export const metadata: Metadata = {
  title: "Solutions",
  description:
    "Campaign management, role-based workspaces and lead pipelines — the solutions CampaignX gives marketing and campaign teams.",
};

/** /solutions — campaign workflow, role-based access and the lead pipeline. */
export default function SolutionsPage() {
  return (
    <>
      <MarketingPageHero
        tag="Solutions"
        title="Built for how campaign teams"
        highlight="actually work."
        description="From the first campaign brief to the converted lead — one clear workflow, the right access for every role, and a pipeline nobody has to chase."
      />
      <CampaignShowcase />
      <RoleBasedSection />
      <LeadManagement />
      <FinalCta />
    </>
  );
}
