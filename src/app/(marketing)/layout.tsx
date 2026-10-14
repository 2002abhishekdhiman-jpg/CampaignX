import { LandingNavbar } from "@/components/landing/landing-navbar";
import { LandingFooter } from "@/components/landing/landing-footer";

/**
 * Marketing route group — the public landing experience: `/` plus the
 * dedicated navbar routes (/product, /solutions, /features, /resources).
 * The navbar and footer are shared here so every page stays consistent.
 */
export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <LandingNavbar />
      <main>{children}</main>
      <LandingFooter />
    </>
  );
}
