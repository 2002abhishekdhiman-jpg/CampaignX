"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, X } from "lucide-react";
import { cn } from "cn";
import {
  PROBLEMS,
  SOLUTION_PILLARS,
  TRANSFORMATIONS,
} from "@/lib/landing/content";
import { Reveal, Section, SectionHeading } from "./primitives";

/**
 * Problem → Solution. The left column lists the operational problems, the
 * right shows CampaignX as the centralized answer. A Before/After toggle
 * animates the disconnected → connected transformation.
 */
export function ProblemSolution() {
  const [showAfter, setShowAfter] = useState(false);

  return (
    <Section id="problem" ariaLabel="The problem CampaignX solves">
      <SectionHeading
        title={
          <>
            Your operations shouldn&apos;t live across{" "}
            <span className="text-primary">dozens of tools.</span>
          </>
        }
        description="Campaign data, tasks, teams and reporting usually sit in different places. CampaignX replaces that patchwork with one workspace."
      />

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        {/* Problems */}
        <Reveal className="rounded-2xl border bg-card p-6 shadow-card sm:p-7">
          <p className="text-xs font-semibold tracking-[0.16em] text-destructive uppercase">
            The problem
          </p>
          <ul className="mt-5 space-y-4">
            {PROBLEMS.map((problem) => (
              <li key={problem.title} className="flex gap-3">
                <span
                  className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive"
                  aria-hidden
                >
                  <X className="size-3.5" />
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">{problem.title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                    {problem.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>

        {/* Solution */}
        <Reveal delay={0.1} className="rounded-2xl border border-blue-200/60 bg-gradient-to-b from-blue-50/70 to-white p-6 shadow-card sm:p-7 dark:from-blue-950/30 dark:to-card">
          <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
            The solution
          </p>
          <p className="mt-3 text-xl font-semibold tracking-tight text-foreground">
            One centralized workspace for your entire operation.
          </p>
          <ul className="mt-5 space-y-4">
            {SOLUTION_PILLARS.map((pillar) => (
              <li key={pillar.title} className="flex gap-3">
                <span
                  className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-success/10 text-success"
                  aria-hidden
                >
                  <Check className="size-3.5" />
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">{pillar.title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                    {pillar.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      {/* Transformation toggle */}
      <Reveal className="mt-10">
        <div className="rounded-2xl border bg-card p-6 shadow-card sm:p-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div>
              <p className="text-sm font-semibold text-foreground">
                See the difference
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Toggle to move your operation from disconnected to connected.
              </p>
            </div>

            {/* Segmented before/after toggle */}
            <div
              role="group"
              aria-label="Compare operations with and without CampaignX"
              className="inline-flex shrink-0 rounded-full border bg-muted p-1"
            >
              <button
                type="button"
                aria-pressed={!showAfter}
                onClick={() => setShowAfter(false)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                  "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                  !showAfter
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                Without CampaignX
              </button>
              <button
                type="button"
                aria-pressed={showAfter}
                onClick={() => setShowAfter(true)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                  "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                  showAfter
                    ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                With CampaignX
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TRANSFORMATIONS.map((pair) => (
              <div
                key={pair.from}
                className="flex items-center justify-between gap-2 rounded-xl border bg-background/70 px-4 py-3.5"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={showAfter ? pair.to : pair.from}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className={cn(
                      "text-sm font-semibold",
                      showAfter ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {showAfter ? pair.to : pair.from}
                  </motion.span>
                </AnimatePresence>
                <ArrowRight
                  className={cn(
                    "size-4 shrink-0 transition-colors",
                    showAfter ? "text-primary" : "text-muted-foreground/50",
                  )}
                  aria-hidden
                />
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
