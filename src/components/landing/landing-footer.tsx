import Link from "next/link";
import { AtSign, Globe, MessageCircle } from "lucide-react";
import { CampaignXLogo } from "@/components/branding/campaignx-logo";
import { FOOTER_COLUMNS } from "@/lib/landing/content";

const SOCIALS = [
  { label: "CampaignX website", href: "/", icon: Globe },
  { label: "CampaignX on X", href: "#cta", icon: AtSign },
  { label: "CampaignX community", href: "#cta", icon: MessageCircle },
];

/**
 * Landing footer — brand block, link columns (real product routes where
 * they exist, in-page anchors elsewhere) and legal line.
 */
export function LandingFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t bg-card/50 px-5 sm:px-8">
      <div className="mx-auto w-full max-w-6xl py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,3fr)]">
          {/* Brand */}
          <div>
            <Link href="/" aria-label="CampaignX home" className="inline-block">
              <CampaignXLogo size={36} showTagline />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              An enterprise campaign management ERP — plan, execute, collaborate and
              analyze in one role-based workspace.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {SOCIALS.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    className="flex size-9 items-center justify-center rounded-lg border bg-card text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    <Icon className="size-4" aria-hidden />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Link columns */}
          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5"
          >
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title}>
                <p className="text-xs font-semibold tracking-[0.14em] text-foreground uppercase">
                  {column.title}
                </p>
                <ul className="mt-3.5 space-y-2.5">
                  {column.links.map((link) => {
                    const internal = link.href.startsWith("/");
                    const body = (
                      <span className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                        {link.label}
                      </span>
                    );
                    return (
                      <li key={link.label}>
                        {internal ? (
                          <Link href={link.href} className="inline-block focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
                            {body}
                          </Link>
                        ) : (
                          <a href={link.href} className="inline-block focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
                            {body}
                          </a>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t pt-6 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            © {year} CampaignX. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">
            Dashboards shown on this page use illustrative sample data.
          </p>
        </div>
      </div>
    </footer>
  );
}
