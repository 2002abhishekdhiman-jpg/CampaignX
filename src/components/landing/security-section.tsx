"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Minus, ShieldCheck } from "lucide-react";
import { cn } from "cn";
import {
  ALL_PERMISSIONS,
  ROLE_LABELS,
  ROLE_PERMISSIONS,
} from "@/constants/permissions";
import { MATRIX_CAPABILITIES, SECURITY_POINTS } from "@/lib/landing/content";
import { ROLE_ORDER } from "@/lib/permissions";
import type { Permission, RoleKey } from "@/types";
import { Reveal, RevealItem, Section, SectionHeading } from "./primitives";

/**
 * Security & access control — the permission matrix is computed from the
 * real ROLE_PERMISSIONS map the signed-in app enforces, so the ticks are
 * accurate for every role.
 */
export function SecuritySection() {
  const [activeRole, setActiveRole] = useState<RoleKey>("super-admin");
  const granted = new Set(ROLE_PERMISSIONS[activeRole]);

  return (
    <Section id="security" ariaLabel="Security and access control">
      <SectionHeading
        tag="Security"
        title={
          <>
            Access that fits <span className="text-primary">each role exactly.</span>
          </>
        }
        description="Six roles, 56 permissions and an audit trail behind every sensitive action — security is part of how the product works, not an add-on."
      />

      <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        {/* Security points */}
        <Reveal stagger className="grid gap-3 sm:grid-cols-2">
          {SECURITY_POINTS.map((point) => {
            const Icon = point.icon;
            return (
              <RevealItem
                key={point.title}
                className="rounded-xl border bg-card p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-card-hover"
              >
                <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-4.5" aria-hidden />
                </span>
                <p className="mt-3 text-sm font-semibold text-foreground">{point.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {point.description}
                </p>
              </RevealItem>
            );
          })}
        </Reveal>

        {/* Permission matrix */}
        <Reveal>
          <div className="overflow-hidden rounded-2xl border bg-card shadow-card">
            <div className="border-b bg-muted/40 px-5 py-3.5">
              <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <ShieldCheck className="size-4 text-primary" aria-hidden />
                Permission matrix
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Select a role to see what it can do — powered by the real permission map.
              </p>
            </div>

            {/* Role pills */}
            <div
              role="tablist"
              aria-label="Select a role for the permission matrix"
              className="flex flex-wrap gap-1.5 border-b px-4 py-3"
            >
              {ROLE_ORDER.map((role) => {
                const selected = role === activeRole;
                return (
                  <button
                    key={role}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveRole(role)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-[11.5px] font-medium transition-all duration-200",
                      "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                      selected
                        ? "border-primary/40 bg-primary/10 text-primary"
                        : "border-border bg-background/60 text-muted-foreground hover:border-primary/25 hover:text-foreground",
                    )}
                  >
                    {ROLE_LABELS[role]}
                  </button>
                );
              })}
            </div>

            {/* Matrix rows */}
            <div className="px-4 py-3">
              <p className="mb-2 px-1 text-[11px] font-semibold text-muted-foreground">
                {ROLE_LABELS[activeRole]} · {ROLE_PERMISSIONS[activeRole].length} of{" "}
                {ALL_PERMISSIONS.length} permissions
              </p>
              <ul className="space-y-1.5">
                {MATRIX_CAPABILITIES.map((capability) => {
                  const allowed = granted.has(capability.permission as Permission);
                  return (
                    <li
                      key={capability.permission}
                      className="flex items-center justify-between gap-3 rounded-lg border bg-background/60 px-3 py-2"
                    >
                      <span className="text-xs text-foreground">{capability.label}</span>
                      <span className="flex items-center gap-1.5">
                        <code className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                          {capability.permission}
                        </code>
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.span
                            key={`${activeRole}-${capability.permission}`}
                            initial={{ opacity: 0, scale: 0.7 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.7 }}
                            transition={{ duration: 0.18 }}
                            className={cn(
                              "flex size-5 items-center justify-center rounded-full",
                              allowed
                                ? "bg-success/15 text-success"
                                : "bg-muted text-muted-foreground",
                            )}
                            aria-label={allowed ? "Granted" : "Not granted"}
                          >
                            {allowed ? (
                              <Check className="size-3" aria-hidden />
                            ) : (
                              <Minus className="size-3" aria-hidden />
                            )}
                          </motion.span>
                        </AnimatePresence>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <p className="border-t bg-muted/40 px-5 py-3 text-[11px] leading-relaxed text-muted-foreground">
              The signed-in app checks these same permissions in the service layer —
              hiding a control and blocking the action go together.
            </p>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
