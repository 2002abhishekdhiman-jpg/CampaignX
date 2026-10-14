"use client";

import { type ReactNode } from "react";
import { motion, type Variants } from "framer-motion";
import { cn } from "cn";

const EASE = [0.21, 0.47, 0.32, 0.98] as const;

/* ------------------------------------------------------------------ */
/* Reveal — scroll-triggered fade/slide (framer-motion)                 */
/* ------------------------------------------------------------------ */

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Seconds before the reveal starts once in view. */
  delay?: number;
  /** Distance travelled — keep small to avoid a "cinematic" feel. */
  y?: number;
  /** Stagger direct children (pair with <RevealItem /> wrappers). */
  stagger?: boolean;
}

/**
 * Scroll-triggered reveal. Framer Motion's `MotionConfig reducedMotion="user"`
 * (set at the app root) already collapses transforms for reduced-motion users.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 30,
  stagger = false,
}: RevealProps) {
  if (stagger) {
    return (
      <motion.div
        className={className}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.07, delayChildren: delay } },
        }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Child of a staggering <Reveal stagger> — animates with the group. */
export function RevealItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      variants={itemVariants}
      transition={{ duration: 0.5, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Section shell                                                        */
/* ------------------------------------------------------------------ */

interface SectionProps {
  id?: string;
  children: ReactNode;
  className?: string;
  /** Alternating very-light-gray background. */
  tone?: "default" | "muted";
  ariaLabel?: string;
}

export function Section({
  id,
  children,
  className,
  tone = "default",
  ariaLabel,
}: SectionProps) {
  return (
    <section
      id={id}
      aria-label={ariaLabel}
      className={cn(
        "scroll-mt-24 px-5 sm:px-8",
        tone === "muted" && "border-y border-border/70 bg-muted/40",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-6xl py-16 sm:py-20 lg:py-24">
        {children}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Section heading                                                      */
/* ------------------------------------------------------------------ */

interface SectionHeadingProps {
  /** Small uppercase eyebrow, e.g. "Campaign Management". */
  tag?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "center" | "left";
  className?: string;
}

export function SectionHeading({
  tag,
  title,
  description,
  align = "center",
  className,
}: SectionHeadingProps) {
  return (
    <Reveal
      className={cn(
        "max-w-3xl",
        align === "center" ? "mx-auto text-center" : "text-left",
        className,
      )}
    >
      {tag ? (
        <p className="mb-3 text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          {tag}
        </p>
      ) : null}
      <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        {title}
      </h2>
      {description ? (
        <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
          {description}
        </p>
      ) : null}
    </Reveal>
  );
}

/** Blue → violet highlight for a key phrase inside a heading. */
export function GradientText({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent",
        className,
      )}
    >
      {children}
    </span>
  );
}
