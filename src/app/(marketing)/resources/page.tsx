import type { Metadata } from "next";
import { MarketingPageHero } from "@/components/landing/marketing-page-hero";
import { AnalyticsShowcase } from "@/components/landing/analytics-showcase";
import { ReportingSection } from "@/components/landing/reporting-section";
import { FinalCta } from "@/components/landing/final-cta";

export const metadata: Metadata = {
  title: "Resources",
  description:
    "CampaignX analytics and reporting — live performance insight, scheduled reports and exportable results for every review.",
};

/** /resources — analytics insight and the reporting library. */
export default function ResourcesPage() {
  return (
    <>
      <MarketingPageHero
        tag="Resources"
        title="Turn campaign data into"
        highlight="better decisions."
        description="Live analytics, scheduled reports and exportable results — every number drawn from the same records your team works in."
      />
      <AnalyticsShowcase />
      <ReportingSection />
      <FinalCta />
    </>
  );
}
