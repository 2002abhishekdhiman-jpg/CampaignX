import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { CampaignXLogo } from "@/components/branding/campaignx-logo";
import { Reveal, Section } from "./primitives";

const CTA_POINTS = [
  "All modules included",
  "Role-based access from day one",
  "Illustrative dashboard — explore with your own data",
];

/**
 * Final CTA — conversion block above the footer. There is no signup flow in
 * the product, so both actions route to the existing /login screen.
 */
export function FinalCta() {
  return (
    <Section id="cta" tone="muted" ariaLabel="Get started">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border border-blue-200/60 bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 px-6 py-14 text-center shadow-[0_30px_70px_-30px_rgb(37_99_235/0.6)] sm:px-12 sm:py-16">
          {/* Decorative grid pattern */}
          <div className="cx-grid-pattern pointer-events-none absolute inset-0 opacity-20" aria-hidden />

          {/* Glow orbs */}
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -left-24 size-72 rounded-full bg-white/20 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -bottom-24 size-72 rounded-full bg-violet-300/30 blur-3xl"
          />

          <div className="relative mx-auto max-w-2xl">
            <span className="mx-auto flex w-fit items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur">
              <CampaignXLogo size={26} showTagline={false} onDark />
            </span>

            <h2 className="mt-6 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Ready to run every campaign from one place?
            </h2>
            <p className="mt-4 text-base leading-relaxed text-blue-100 sm:text-lg">
              Sign in to plan, execute and analyze your campaigns with your team —
              roles, permissions and reporting already in place.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/login"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-blue-700 shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl focus-visible:ring-3 focus-visible:ring-white/60 focus-visible:outline-none sm:w-auto"
              >
                Sign in to CampaignX
                <ArrowRight
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
              <Link
                href="/product"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/40 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur transition-all duration-200 hover:border-white/70 hover:bg-white/10 focus-visible:ring-3 focus-visible:ring-white/60 focus-visible:outline-none sm:w-auto"
              >
                Explore the platform
              </Link>
            </div>

            <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              {CTA_POINTS.map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-1.5 text-xs font-medium text-blue-100"
                >
                  <CheckCircle2 className="size-3.5 shrink-0 text-white" aria-hidden />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
