"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CampaignXIcon } from "@/components/branding/campaignx-logo";
import { gsap, useGsapContext } from "@/lib/gsap";
import { GradientText } from "./primitives";
import { DashboardPreview } from "./dashboard-preview";

const EASE = [0.21, 0.47, 0.32, 0.98] as const;

/** Staggered entrance for the hero copy (framer-motion). */
const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};
const item = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

/**
 * Hero — framer-motion handles the copy entrance, GSAP handles the
 * dashboard scale-in, subtle float and scroll parallax (ScrollTrigger).
 * `useGsapContext` skips all of it when prefers-reduced-motion is set.
 */
export function HeroSection() {
  const dashboardRef = useRef<HTMLDivElement>(null);

  useGsapContext(() => {
    const el = dashboardRef.current;
    if (!el) return;

    // Dashboard entrance: opacity 0 → 1, scale 0.96 → 1.
    // The initial hidden state comes from CSS (.cx-hero-dash) so there is no
    // pre-hydration flash — and reduced-motion users never see it hidden.
    gsap.fromTo(
      el,
      { scale: 0.96, autoAlpha: 0, y: 24 },
      { scale: 1, autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out", delay: 0.3 },
    );

    // Gentle continuous float (runs on its own `y` channel after the entrance).
    gsap.to(el, {
      y: "-=8",
      duration: 3.2,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
      delay: 1.1,
    });

    // Scroll parallax — the dashboard drifts up slightly as you scroll.
    gsap.to(el, {
      yPercent: -6,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top 65%", end: "bottom top", scrub: 0.6 },
    });
  }, []);

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden px-5 pt-28 pb-16 sm:px-8 sm:pt-32 sm:pb-20"
    >
      {/* Subtle decorative grid + gradient wash (kept restrained) */}
      <div className="cx-grid-pattern pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)]" aria-hidden />
      <div
        className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[46rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-blue-600/15 to-violet-600/15 blur-3xl"
        aria-hidden
      />

      <div className="relative mx-auto w-full max-w-6xl">
        <motion.div
          className="mx-auto max-w-3xl text-center"
          variants={container}
          initial="hidden"
          animate="visible"
        >
          {/* Badge */}
          <motion.span
            variants={item}
            className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200/70 bg-blue-50/80 px-3.5 py-1.5 text-xs font-semibold tracking-[0.16em] text-blue-700 uppercase"
          >
            <CampaignXIcon className="size-4" />
            CampaignX ERP
          </motion.span>

          {/* Heading */}
          <motion.h1
            id="hero-heading"
            variants={item}
            className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl lg:leading-[1.08]"
          >
            Plan. Execute. Grow.{" "}
            <span className="block">
              <GradientText>All in One Powerful ERP.</GradientText>
            </span>
          </motion.h1>

          {/* Sub-copy */}
          <motion.p
            variants={item}
            className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            CampaignX brings campaigns, teams, marketing operations, leads and analytics
            together in one intelligent platform — so every role works from the same
            source of truth.
          </motion.p>

          {/* CTAs */}
          <motion.div
            variants={item}
            className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <Button size="lg" className="px-6" asChild>
              <Link href="/login">Get Started</Link>
            </Button>
            <Button size="lg" variant="outline" className="px-6" asChild>
              <a href="#product">Explore Platform</a>
            </Button>
          </motion.div>

          {/* Scroll cue */}
          <motion.a
            variants={item}
            href="#trust"
            className="mt-10 inline-flex flex-col items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <motion.span
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            >
              <ArrowDown className="size-4" />
            </motion.span>
            Scroll to explore
          </motion.a>
        </motion.div>

        {/* Dashboard preview */}
        <div className="relative mx-auto mt-12 w-full max-w-5xl">
          <div ref={dashboardRef} className="cx-hero-dash will-change-transform">
            <DashboardPreview delay={0.45} />
          </div>
        </div>
      </div>
    </section>
  );
}
