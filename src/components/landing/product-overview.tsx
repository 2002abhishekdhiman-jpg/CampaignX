"use client";

import { motion } from "framer-motion";
import { MODULES } from "@/lib/landing/content";
import { Reveal, Section, SectionHeading } from "./primitives";

/**
 * "Everything in one place" — the twelve ERP modules as hoverable cards.
 */
export function ProductOverview() {
  return (
    <Section id="product" tone="muted" ariaLabel="Everything in one place">
      <SectionHeading
        tag="Platform"
        title={
          <>
            Everything in one place —{" "}
            <span className="text-primary">one workspace</span> for your whole team.
          </>
        }
        description="CampaignX consolidates the modules your operation depends on, so work moves between them without leaving the platform."
      />

      <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {MODULES.map((module, index) => {
          const Icon = module.icon;
          return (
            <Reveal key={module.title} delay={Math.min(index * 0.04, 0.32)}>
              <motion.article
                whileHover={{ y: -3 }}
                transition={{ type: "spring", stiffness: 300, damping: 22 }}
                className="group relative h-full overflow-hidden rounded-xl border bg-card p-4 shadow-card transition-colors duration-200 hover:border-primary/35 hover:shadow-card-hover sm:p-5"
              >
                {/* Small gradient glow on hover */}
                <span
                  className="pointer-events-none absolute -top-10 -right-10 size-24 rounded-full bg-gradient-to-br from-blue-500/0 to-violet-500/0 opacity-0 blur-2xl transition-all duration-300 group-hover:from-blue-500/20 group-hover:to-violet-500/20 group-hover:opacity-100"
                  aria-hidden
                />
                <span className="relative flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform duration-200 group-hover:scale-110">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="relative mt-3.5 text-sm font-semibold text-foreground">
                  {module.title}
                </h3>
                <p className="relative mt-1 text-xs leading-relaxed text-muted-foreground">
                  {module.description}
                </p>
              </motion.article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
