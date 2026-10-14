import type { Metadata } from "next";
import { MarketingPageHero } from "@/components/landing/marketing-page-hero";
import { FeatureGrid } from "@/components/landing/feature-grid";
import { ProductivitySection } from "@/components/landing/productivity-section";
import { SecuritySection } from "@/components/landing/security-section";
import { FinalCta } from "@/components/landing/final-cta";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Every module included with CampaignX — campaigns, leads, tasks, analytics, role-based access, audit logs and more, out of the box.",
};

/** /features — the complete feature checklist plus security & productivity. */
export default function FeaturesPage() {
  return (
    <>
      <MarketingPageHero
        tag="Features"
        title="Everything included,"
        highlight="out of the box."
        description="One subscription covers the modules your team relies on today and the ones they will need next — with security and permissions built in from day one."
      />
      <FeatureGrid />
      <ProductivitySection />
      <SecuritySection />
      <FinalCta />
    </>
  );
}
