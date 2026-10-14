import Link from "next/link";
import { BarChart3, Sparkles, Target } from "lucide-react";
import { CampaignXLogo } from "@/components/branding/campaignx-logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-linear-to-br from-blue-700 via-blue-600 to-indigo-700 p-10 text-white lg:flex lg:flex-col">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.18) 1px, transparent 1px)",
            backgroundSize: "30px 30px",
          }}
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-white/10 blur-3xl"
          aria-hidden
        />

        <Link href="/login" className="relative flex items-center gap-3">
          <CampaignXLogo size={40} showTagline onDark />
        </Link>

        <div className="relative mt-auto max-w-md space-y-6">
          <h2 className="text-2xl leading-snug font-semibold">
            Plan smarter. Execute faster. Grow better.
          </h2>
          <ul className="space-y-4 text-sm text-blue-50/90">
            <li className="flex items-start gap-3">
              <span className="mt-0.5 flex size-7 items-center justify-center rounded-lg bg-white/15">
                <Target className="size-4" />
              </span>
              Run multi-channel campaigns with clear ownership and budgets.
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 flex size-7 items-center justify-center rounded-lg bg-white/15">
                <BarChart3 className="size-4" />
              </span>
              Track leads, conversions and ROI in one live dashboard.
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 flex size-7 items-center justify-center rounded-lg bg-white/15">
                <Sparkles className="size-4" />
              </span>
              Let CampaignX AI recommend the next best action.
            </li>
          </ul>
          <p className="text-xs text-blue-100/70">
            © {new Date().getFullYear()} CampaignX · Trusted by 4,200+ marketing teams
          </p>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
