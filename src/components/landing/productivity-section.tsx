"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Sparkles, X } from "lucide-react";
import { cn } from "cn";
import { AFTER_ITEMS, BEFORE_ITEMS } from "@/lib/landing/content";
import { Reveal, Section, SectionHeading } from "./primitives";

/**
 * Productivity — a side-by-side before/after of daily work with and without
 * a centralized ERP. The toggle animates the transition between the two.
 */
export function ProductivitySection() {
  const [showAfter, setShowAfter] = useState(true);

  return (
    <Section id="productivity" tone="muted" ariaLabel="Productivity">
      <SectionHeading
        tag="Productivity"
        title={
          <>
            Less chasing. More <span className="text-primary">shipping.</span>
          </>
        }
        description="The day-to-day changes when campaigns, tasks, approvals and reports share one system of record."
      />

      <Reveal className="mt-10">
        <div className="rounded-2xl border bg-card p-6 shadow-card sm:p-8">
          {/* Toggle */}
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Sparkles className="size-4.5" aria-hidden />
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">A day in the life</p>
                <p className="text-xs text-muted-foreground">
                  Switch between work with scattered tools and work inside CampaignX.
                </p>
              </div>
            </div>

            <div
              role="group"
              aria-label="Compare a workday with and without CampaignX"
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

          {/* Item list */}
          <ul className="mt-6 space-y-2.5" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              {(showAfter ? AFTER_ITEMS : BEFORE_ITEMS).map((item, index) => (
                <motion.li
                  key={`${showAfter ? "after" : "before"}-${index}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, delay: index * 0.04 }}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border px-4 py-3.5",
                    showAfter
                      ? "border-blue-200/60 bg-blue-50/40 dark:border-blue-900/40 dark:bg-blue-950/20"
                      : "border-border bg-background/60",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-6 shrink-0 items-center justify-center rounded-full",
                      showAfter ? "bg-success/15 text-success" : "bg-destructive/10 text-destructive",
                    )}
                    aria-hidden
                  >
                    {showAfter ? <Check className="size-3.5" /> : <X className="size-3.5" />}
                  </span>
                  <span className="text-sm leading-snug text-foreground">{item}</span>
                  <ArrowRight
                    className="ml-auto size-4 shrink-0 text-muted-foreground/60"
                    aria-hidden
                  />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      </Reveal>
    </Section>
  );
}
