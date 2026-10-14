"use client";

import { motion } from "framer-motion";
import { GradientText } from "./primitives";

const EASE = [0.21, 0.47, 0.32, 0.98] as const;

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

interface MarketingPageHeroProps {
  /** Uppercase eyebrow, e.g. "Product". */
  tag: string;
  /** Lead part of the heading. */
  title: string;
  /** Trailing phrase rendered with the blue → violet gradient. */
  highlight: string;
  description: string;
}

/**
 * Hero header shared by the dedicated navbar routes — same visual language
 * as the landing hero (grid wash + gradient glow) at a compact height.
 */
export function MarketingPageHero({
  tag,
  title,
  highlight,
  description,
}: MarketingPageHeroProps) {
  return (
    <section
      aria-label={`${tag} overview`}
      className="relative overflow-hidden px-5 pt-28 pb-12 sm:px-8 sm:pt-32 sm:pb-14"
    >
      {/* Subtle decorative grid + gradient wash (same as the landing hero) */}
      <div
        className="cx-grid-pattern pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[46rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-blue-600/15 to-violet-600/15 blur-3xl"
        aria-hidden
      />

      <motion.div
        className="relative mx-auto max-w-3xl text-center"
        variants={container}
        initial="hidden"
        animate="visible"
      >
        <motion.span
          variants={item}
          className="mx-auto mb-5 inline-flex items-center rounded-full border border-blue-200/70 bg-blue-50/80 px-3.5 py-1.5 text-xs font-semibold tracking-[0.16em] text-blue-700 uppercase dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300"
        >
          {tag}
        </motion.span>

        <motion.h1
          variants={item}
          className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:leading-[1.08]"
        >
          {title} <GradientText>{highlight}</GradientText>
        </motion.h1>

        <motion.p
          variants={item}
          className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg"
        >
          {description}
        </motion.p>
      </motion.div>
    </section>
  );
}
