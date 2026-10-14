"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ShieldCheck } from "lucide-react";
import { cn } from "cn";
import { CampaignXIcon } from "@/components/branding/campaignx-logo";
import { MAIN_NAV } from "@/constants/nav";
import {
  ROLE_DESCRIPTIONS,
  ROLE_LABELS,
  ROLE_PERMISSIONS,
  ALL_PERMISSIONS,
} from "@/constants/permissions";
import { ROLE_ORDER } from "@/lib/permissions";
import type { RoleKey } from "@/types";
import { Reveal, Section, SectionHeading } from "./primitives";

/**
 * Role-Based ERP — the sidebar preview is computed from the same
 * MAIN_NAV + ROLE_PERMISSIONS the signed-in app uses, so what you see here
 * is genuinely what each role gets.
 */
export function RoleBasedSection() {
  const [activeRole, setActiveRole] = useState<RoleKey>("super-admin");

  // Filter the real navigation by the role's permissions.
  const groups = useMemo(() => {
    const granted = new Set(ROLE_PERMISSIONS[activeRole]);
    return MAIN_NAV.map((group) => ({
      ...group,
      items: group.items.filter((item) => granted.has(item.permission)),
    })).filter((group) => group.items.length > 0);
  }, [activeRole]);

  const permissionCount = ROLE_PERMISSIONS[activeRole].length;

  return (
    <Section id="roles" tone="muted" ariaLabel="Role-based access">
      <SectionHeading
        tag="Role-Based ERP"
        title={
          <>
            One platform. Every role.{" "}
            <span className="text-primary">The right access.</span>
          </>
        }
        description="Give every team the tools they need — without giving them access they don't need. Each role opens a workspace shaped around its job."
      />

      <div className="mt-12 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        {/* Role selector */}
        <Reveal>
          <div
            role="tablist"
            aria-label="Select a role"
            className="flex flex-col gap-1.5"
          >
            {ROLE_ORDER.map((role) => {
              const selected = role === activeRole;
              return (
                <button
                  key={role}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="role-preview"
                  onClick={() => setActiveRole(role)}
                  className={cn(
                    "relative flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm transition-all duration-200",
                    "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                    selected
                      ? "border-primary/40 bg-card font-semibold text-foreground shadow-card-hover"
                      : "border-border bg-card/60 text-muted-foreground hover:border-primary/25 hover:text-foreground",
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <ShieldCheck
                      className={cn(
                        "size-4 shrink-0 transition-colors",
                        selected ? "text-primary" : "text-muted-foreground",
                      )}
                      aria-hidden
                    />
                    {ROLE_LABELS[role]}
                  </span>
                  {selected ? (
                    <motion.span
                      layoutId="role-selected-dot"
                      className="size-2 rounded-full bg-gradient-to-br from-blue-600 to-violet-600"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          <p className="mt-4 rounded-xl border bg-card p-4 text-xs leading-relaxed text-muted-foreground shadow-card">
            {ROLE_DESCRIPTIONS[activeRole]}
          </p>
        </Reveal>

        {/* Preview: sidebar + role-scoped dashboard */}
        <Reveal delay={0.08}>
          <div
            id="role-preview"
            role="tabpanel"
            aria-label={`${ROLE_LABELS[activeRole]} workspace preview`}
            className="overflow-hidden rounded-2xl border bg-card shadow-card"
          >
            <div className="flex items-center justify-between gap-3 border-b bg-muted/40 px-4 py-2.5">
              <span className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <CampaignXIcon className="size-4" />
                CampaignX
              </span>
              <span className="rounded-full border bg-background px-2.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">
                {ROLE_LABELS[activeRole]} workspace
              </span>
            </div>

            <div className="grid sm:grid-cols-[190px_minmax(0,1fr)]">
              {/* Sidebar — real, permission-filtered nav */}
              <nav
                aria-label={`${ROLE_LABELS[activeRole]} navigation preview`}
                className="border-b bg-background/50 p-3 sm:border-r sm:border-b-0"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeRole}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-3"
                  >
                    {groups.map((group, groupIndex) => (
                      <div key={group.label ?? `group-${groupIndex}`}>
                        {group.label ? (
                          <p className="px-2 pb-1 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                            {group.label}
                          </p>
                        ) : null}
                        <ul className="space-y-0.5">
                          {group.items.map((item) => {
                            const Icon = item.icon;
                            return (
                              <li
                                key={item.href}
                                className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[12.5px] text-muted-foreground"
                              >
                                <Icon className="size-3.5" aria-hidden />
                                <span className="truncate">{item.label}</span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </nav>

              {/* Right: role summary */}
              <div className="p-4 sm:p-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeRole}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.22 }}
                  >
                    <p className="text-sm font-semibold text-foreground">
                      {ROLE_LABELS[activeRole]} sees…
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {groups.reduce((sum, group) => sum + group.items.length, 0)} navigation
                      items · {permissionCount} permissions
                    </p>

                    <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                      {groups
                        .flatMap((group) => group.items)
                        .slice(0, 8)
                        .map((item) => (
                          <li
                            key={item.href}
                            className="flex items-center gap-2 rounded-lg border bg-background/60 px-2.5 py-2 text-xs text-foreground"
                          >
                            <Check className="size-3.5 shrink-0 text-success" aria-hidden />
                            <span className="truncate">{item.label}</span>
                          </li>
                        ))}
                    </ul>

                    {/* Permission meter */}
                    <div className="mt-5 rounded-xl border bg-background/60 p-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-foreground">
                          Workspace access
                        </span>
                        <span className="font-semibold text-primary">
                          {permissionCount} permissions
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                        <motion.span
                          className="block h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600"
                          initial={false}
                          animate={{
                            width: `${Math.round(
                              (permissionCount / ALL_PERMISSIONS.length) * 100,
                            )}%`,
                          }}
                          transition={{ duration: 0.5, ease: "easeOut" }}
                        />
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
