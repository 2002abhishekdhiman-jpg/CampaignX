import type { Metadata } from "next";
import { MarketingPageHero } from "@/components/landing/marketing-page-hero";
import { ProductOverview } from "@/components/landing/product-overview";
import { DashboardShowcase } from "@/components/landing/how-it-works";
import { FinalCta } from "@/components/landing/final-cta";

export const metadata: Metadata = {
  title: "Product",
  description:
    "Explore the CampaignX platform — twelve connected ERP modules and a role-shaped dashboard your whole team starts the day on.",
};

/** /product — the platform modules plus the dashboard product tour. */
export default function ProductPage() {
  return (
    <>
      <MarketingPageHero
        tag="Product"
        title="One platform that runs your"
        highlight="whole operation."
        description="Campaigns, leads, contacts, tasks, content, assets, analytics and reporting — connected in one workspace so nothing lives in a spreadsheet again."
      />
      <ProductOverview />
      <DashboardShowcase />
      <FinalCta />
    </>
  );
}
