"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGsapContext, gsap } from "@/lib/gsap";
import { useRef, useSyncExternalStore } from "react";
import { useAuth } from "@/providers/auth-provider";

const subscribeNoop = () => () => {};

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

/** Decorative campaign-growth illustration built from primitives. */
function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 260 170"
      className="h-auto w-full max-w-[280px]"
      role="img"
      aria-label="Campaign performance illustration"
    >
      <defs>
        <linearGradient id="cx-hero-bar" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#93c5fd" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
        <linearGradient id="cx-hero-card" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#eef4ff" />
        </linearGradient>
      </defs>

      {/* main analytics card */}
      <rect x="34" y="26" width="192" height="118" rx="14" fill="url(#cx-hero-card)" />
      <rect x="34" y="26" width="192" height="118" rx="14" fill="none" stroke="#dbe7ff" />

      {/* bars */}
      <rect x="56" y="96" width="16" height="30" rx="5" fill="url(#cx-hero-bar)" opacity="0.55" />
      <rect x="82" y="82" width="16" height="44" rx="5" fill="url(#cx-hero-bar)" opacity="0.7" />
      <rect x="108" y="90" width="16" height="36" rx="5" fill="url(#cx-hero-bar)" opacity="0.6" />
      <rect x="134" y="66" width="16" height="60" rx="5" fill="url(#cx-hero-bar)" opacity="0.85" />
      <rect x="160" y="54" width="16" height="72" rx="5" fill="url(#cx-hero-bar)" />

      {/* trend line */}
      <path
        d="M60 104 L90 86 L116 92 L142 70 L178 46"
        fill="none"
        stroke="#16a34a"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="178" cy="46" r="5.5" fill="#16a34a" stroke="#ffffff" strokeWidth="2.5" />

      {/* header row inside card */}
      <rect x="52" y="40" width="58" height="8" rx="4" fill="#c7d7fe" />
      <rect x="170" y="40" width="38" height="8" rx="4" fill="#bbf7d0" />

      {/* floating stat chip */}
      <g>
        <rect x="8" y="86" width="86" height="34" rx="10" fill="#ffffff" stroke="#dbe7ff" />
        <circle cx="26" cy="103" r="9" fill="#eff6ff" />
        <path d="M22 105 l3 -4 l3 3 l4 -6" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="42" y="95" width="40" height="6" rx="3" fill="#e2e8f0" />
        <rect x="42" y="106" width="28" height="6" rx="3" fill="#bfdbfe" />
      </g>

      {/* floating megaphone chip */}
      <g>
        <rect x="176" y="6" width="74" height="30" rx="10" fill="#ffffff" stroke="#dbe7ff" />
        <path d="M188 21 l12 -6 v12 z" fill="#2563eb" />
        <rect x="206" y="14" width="34" height="5" rx="2.5" fill="#e2e8f0" />
        <rect x="206" y="23" width="24" height="5" rx="2.5" fill="#c7d7fe" />
      </g>
    </svg>
  );
}

export function WelcomeSection() {
  const { user } = useAuth();
  const firstName = user?.name.split(" ")[0] ?? "there";
  const ref = useRef<HTMLElement>(null);
  // Time-aware greeting: stable server snapshot avoids hydration mismatches.
  const salutation = useSyncExternalStore(subscribeNoop, greeting, () => "Hello");

  // GSAP hero entrance — subtle stagger for copy + illustration.
  useGsapContext(() => {
    const root = ref.current;
    if (!root) return;
    const targets = root.querySelectorAll("[data-hero-part]");
    gsap.from(targets, {
      y: 14,
      autoAlpha: 0,
      duration: 0.5,
      stagger: 0.08,
      ease: "power2.out",
    });
  }, []);

  return (
    <section
      ref={ref}
      data-cx-reveal
      className="relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 via-background to-indigo-50 p-5 sm:p-6 dark:border-blue-900/50 dark:from-blue-950/40 dark:via-background dark:to-indigo-950/40"
    >
      {/* decorative elements */}
      <div className="cx-grid-pattern pointer-events-none absolute inset-0 opacity-60" aria-hidden />
      <div
        className="pointer-events-none absolute -top-14 -right-14 size-52 rounded-full bg-blue-300/25 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-16 -left-10 size-44 rounded-full bg-indigo-300/20 blur-3xl"
        aria-hidden
      />

      <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-lg space-y-2">
          <h1
            data-hero-part
            className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
          >
            {salutation}, {firstName}! <span className="align-middle">👋</span>
          </h1>
          <p data-hero-part className="text-sm font-medium text-primary">
            Plan smarter. Execute faster. Grow better.
          </p>
          <p data-hero-part className="text-sm text-muted-foreground">
            You have{" "}
            <span className="font-medium text-foreground">8 active campaigns</span> and{" "}
            <span className="font-medium text-foreground">24 tasks</span> requiring your
            attention.
          </p>
          <Button asChild className="mt-1 bg-blue-600 text-white hover:bg-blue-700">
            <Link href="/campaigns" data-hero-part>
              View Campaigns
              <ArrowRight className="size-4" data-slot="icon" />
            </Link>
          </Button>
        </div>

        <div className="mx-auto sm:mx-0 sm:shrink-0" data-hero-part>
          <HeroIllustration />
        </div>
      </div>
    </section>
  );
}
