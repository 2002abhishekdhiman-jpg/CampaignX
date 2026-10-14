"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, CalendarDays, LineChart, ListChecks, Rocket } from "lucide-react";
import { cn } from "cn";
import Link from "next/link";
import { motion } from "framer-motion";
import { HOW_IT_WORKS } from "@/lib/landing/content";
import { gsap, prefersReducedMotion, useGsapContext } from "@/lib/gsap";
import { Reveal, Section, SectionHeading } from "./primitives";
import { DashboardPreview } from "./dashboard-preview";

/* ------------------------------------------------------------------ */
/* How it works — 4 steps with a scroll/interaction-driven active step  */
/* ------------------------------------------------------------------ */

const STEP_ICONS = [Rocket, CalendarDays, ListChecks, LineChart];

export function HowItWorks() {
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);

  // Auto-advance the highlighted step when the section is in view (paused
  // entirely for reduced-motion users).
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const root = rootRef.current;
    if (!root) return;

    let timer: ReturnType<typeof setInterval> | null = null;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && timer === null) {
          timer = setInterval(() => setActive((step) => (step + 1) % HOW_IT_WORKS.length), 2600);
        } else if (!entry.isIntersecting && timer !== null) {
          clearInterval(timer);
          timer = null;
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(root);

    return () => {
      observer.disconnect();
      if (timer !== null) clearInterval(timer);
    };
  }, []);

  return (
    <Section id="how-it-works" tone="muted" ariaLabel="How it works">
      <SectionHeading
        tag="How it works"
        title={
          <>
            From idea to insight in <span className="text-primary">four steps.</span>
          </>
        }
        description="CampaignX follows the way campaign teams already work — it just keeps everything connected while they do it."
      />

      <div ref={rootRef} className="mt-12">
        {/* Step rail */}
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS.map((step, index) => {
            const Icon = STEP_ICONS[index] ?? Rocket;
            const isActive = index === active;
            return (
              <li key={step.step}>
                <button
                  type="button"
                  onClick={() => setActive(index)}
                  aria-current={isActive ? "step" : undefined}
                  className={cn(
                    "group w-full rounded-2xl border p-5 text-left transition-all duration-300",
                    "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                    isActive
                      ? "-translate-y-1 border-primary/40 bg-card shadow-card-hover"
                      : "border-border bg-card/70 shadow-card hover:-translate-y-0.5 hover:border-primary/25",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "text-3xl font-semibold tracking-tight tabular-nums transition-colors",
                        isActive
                          ? "bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent"
                          : "text-muted-foreground/50",
                      )}
                    >
                      {step.step}
                    </span>
                    <span
                      className={cn(
                        "flex size-9 items-center justify-center rounded-lg transition-colors",
                        isActive ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                      )}
                    >
                      <Icon className="size-4.5" aria-hidden />
                    </span>
                  </div>
                  <p className="mt-3 text-base font-semibold text-foreground">{step.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>

                  {/* Progress bar for the active step */}
                  <span className="mt-4 block h-1 overflow-hidden rounded-full bg-muted">
                    <motion.span
                      className="block h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600"
                      initial={false}
                      animate={{ width: isActive ? "100%" : "0%" }}
                      transition={{ duration: isActive ? 2.4 : 0.3, ease: "linear" }}
                    />
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Connecting line (desktop) */}
        <div
          aria-hidden
          className="mt-6 hidden items-center justify-center gap-3 lg:flex"
        >
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-border" />
          <Link
            href="/login"
            className="group inline-flex items-center gap-2 rounded-full border bg-card px-5 py-2.5 text-sm font-semibold text-foreground shadow-card transition-all duration-200 hover:border-primary/40 hover:shadow-card-hover"
          >
            Start with step one
            <ArrowRight className="size-4 text-primary transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
          </Link>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent via-border to-border" />
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Dashboard showcase — large framed product tour                      */
/* ------------------------------------------------------------------ */

const SHOWCASE_HIGHLIGHTS = [
  {
    title: "One source of truth",
    description: "Stats, campaigns, tasks and activity read from the same records.",
  },
  {
    title: "Live as work happens",
    description: "Progress and spend update as your team completes work.",
  },
  {
    title: "Shaped by role",
    description: "Each user's dashboard reflects the permissions their role holds.",
  },
];

export function DashboardShowcase() {
  const wrapRef = useRef<HTMLDivElement>(null);

  // Gentle scale-in for the showcase frame.
  useGsapContext(() => {
    const el = wrapRef.current;
    if (!el) return;
    gsap.fromTo(
      el,
      { scale: 0.97, opacity: 0.6 },
      {
        scale: 1,
        opacity: 1,
        duration: 0.9,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      },
    );
  }, []);

  return (
    <Section id="dashboard" ariaLabel="Dashboard showcase">
      <SectionHeading
        tag="Product Tour"
        title={
          <>
            The dashboard your team <span className="text-primary">starts every day on.</span>
          </>
        }
        description="Stats, performance, campaigns, tasks and team activity — the full operational picture on a single screen."
      />

      <div ref={wrapRef} className="cx-hero-dash mt-12">
        <DashboardPreview className="mx-auto max-w-5xl" />
      </div>

      <Reveal stagger className="mx-auto mt-8 grid max-w-4xl gap-4 sm:grid-cols-3">
        {SHOWCASE_HIGHLIGHTS.map((highlight) => (
          <div
            key={highlight.title}
            className="rounded-xl border bg-card p-4 text-center shadow-card"
          >
            <p className="text-sm font-semibold text-foreground">{highlight.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {highlight.description}
            </p>
          </div>
        ))}
      </Reveal>

      <Reveal delay={0.1} className="mt-10 text-center">
        <p className="text-xs text-muted-foreground">
          Illustrative sample data — the preview mirrors the product&apos;s real layout.
        </p>
      </Reveal>
    </Section>
  );
}
