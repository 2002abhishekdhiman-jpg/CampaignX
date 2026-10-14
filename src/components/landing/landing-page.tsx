"use client";

import { HeroSection } from "./hero-section";
import { TrustSection } from "./trust-section";
import { ProblemSolution } from "./problem-solution";
import { ProductOverview } from "./product-overview";
import { CampaignShowcase } from "./campaign-showcase";
import { RoleBasedSection } from "./role-based-section";
import { AnalyticsShowcase } from "./analytics-showcase";
import { TeamSection } from "./team-section";
import { LeadManagement } from "./lead-management";
import { ReportingSection } from "./reporting-section";
import { SecuritySection } from "./security-section";
import { ProductivitySection } from "./productivity-section";
import { FeatureGrid } from "./feature-grid";
import { DashboardShowcase, HowItWorks } from "./how-it-works";
import { FinalCta } from "./final-cta";

/**
 * The public landing page shown at `/`.
 *
 * Available to everyone, including signed-in users — the navbar's primary
 * action becomes "Dashboard" for them. The navbar and footer live in the
 * (marketing) route-group layout.
 */
export function LandingPage() {
  return (
    <>
      <HeroSection />
      <TrustSection />
      <ProblemSolution />
      <ProductOverview />
      <CampaignShowcase />
      <RoleBasedSection />
      <AnalyticsShowcase />
      <TeamSection />
      <LeadManagement />
      <ReportingSection />
      <SecuritySection />
      <ProductivitySection />
      <FeatureGrid />
      <DashboardShowcase />
      <HowItWorks />
      <FinalCta />
    </>
  );
}
