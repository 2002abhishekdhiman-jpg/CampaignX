"use client";

import { motion } from "framer-motion";
import { ArrowDown, CalendarDays, CheckCircle2, CircleDollarSign, UsersRound } from "lucide-react";
import { StatusBadge } from "@/components/common/status-badge";
import { CAMPAIGNS } from "@/mocks";
import { CAMPAIGN_WORKFLOW } from "@/lib/landing/content";
import { Reveal, Section, SectionHeading } from "./primitives";

const featured = CAMPAIGNS[0];

/* ------------------------------------------------------------------ */
/* Workflow rail — PLAN → ASSIGN → EXECUTE → TRACK → ANALYZE           */
/* ------------------------------------------------------------------ */

function WorkflowRail() {
  return (
    <Reveal stagger className="flex flex-col gap-2 lg:flex-row lg:items-stretch lg:gap-0">
      {CAMPAIGN_WORKFLOW.map((step, index) => (
        <motion.div
          key={step.step}
          variants={{
            hidden: { opacity: 0, y: 24 },
            visible: { opacity: 1, y: 0 },
          }}
          transition={{ duration: 0.5 }}
          className="group relative flex-1"
        >
          <div className="h-full rounded-xl border bg-card p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-card-hover lg:rounded-none lg:border-0 lg:border-r lg:p-5 lg:shadow-none lg:last:rounded-r-xl lg:last:border-r-0 lg:first:rounded-l-xl">
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-violet-600 text-[10px] font-bold text-white">
                {index + 1}
              </span>
              <span className="text-[11px] font-bold tracking-[0.14em] text-primary">
                {step.step}
              </span>
            </div>
            <p className="mt-3 text-sm font-semibold text-foreground">{step.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {step.description}
            </p>
          </div>

          {/* Connector arrow (vertical on mobile, horizontal on desktop) */}
          {index < CAMPAIGN_WORKFLOW.length - 1 ? (
            <ArrowDown
              className="mx-auto mt-2 size-4 text-muted-foreground/60 lg:hidden"
              aria-hidden
            />
          ) : null}
        </motion.div>
      ))}
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/* Campaign board visual                                               */
/* ------------------------------------------------------------------ */

function CampaignBoard() {
  const tasks = [
    { title: "Finalize audience segments", owner: "PS", status: "completed" },
    { title: "Approve creative set v2", owner: "MC", status: "in-progress" },
    { title: "Launch retargeting ads", owner: "AK", status: "todo" },
    { title: "Weekly performance review", owner: "SA", status: "todo" },
  ];

  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-card">
      {/* Board header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/40 px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold text-foreground">
              {featured.name}
            </p>
            <StatusBadge value={featured.status} />
          </div>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {featured.channels.join(" · ")}
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <UsersRound className="size-3.5" aria-hidden /> 6 members
          </span>
          <span className="flex items-center gap-1.5">
            <CalendarDays className="size-3.5" aria-hidden /> May – Jul
          </span>
        </div>
      </div>

      <div className="grid gap-4 p-4 lg:grid-cols-[1.4fr_1fr]">
        {/* Left: progress + budget */}
        <div className="space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-foreground">Campaign progress</span>
              <span className="font-semibold tabular-nums text-primary">
                {featured.progress}%
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <motion.span
                className="block h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600"
                initial={{ width: 0 }}
                whileInView={{ width: `${featured.progress}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: "easeOut" }}
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium text-foreground">
                <CircleDollarSign className="size-3.5 text-muted-foreground" aria-hidden />
                Budget used
              </span>
              <span className="font-semibold tabular-nums text-foreground">
                ${featured.spend.toLocaleString()} / ${featured.budget.toLocaleString()}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <motion.span
                className="block h-full rounded-full bg-success"
                initial={{ width: 0 }}
                whileInView={{
                  width: `${Math.round((featured.spend / featured.budget) * 100)}%`,
                }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: "easeOut", delay: 0.12 }}
              />
            </div>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Leads", value: featured.leads.toLocaleString() },
              { label: "Conversion", value: `${featured.conversion}%` },
              { label: "ROI", value: `${featured.roi}x` },
            ].map((metric) => (
              <div
                key={metric.label}
                className="rounded-lg border bg-background/60 px-2 py-2.5 text-center"
              >
                <p className="text-sm font-semibold tabular-nums text-foreground">
                  {metric.value}
                </p>
                <p className="mt-0.5 text-[10.5px] text-muted-foreground">{metric.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: assigned tasks */}
        <div className="rounded-xl border bg-background/60 p-3">
          <p className="mb-2 text-xs font-semibold text-foreground">Assigned tasks</p>
          <ul className="space-y-2">
            {tasks.map((task) => (
              <li key={task.title} className="flex items-center gap-2.5">
                <CheckCircle2
                  className={`size-4 shrink-0 ${
                    task.status === "completed"
                      ? "text-success"
                      : task.status === "in-progress"
                        ? "text-primary"
                        : "text-muted-foreground/50"
                  }`}
                  aria-hidden
                />
                <span
                  className={`min-w-0 flex-1 truncate text-xs ${
                    task.status === "completed"
                      ? "text-muted-foreground line-through"
                      : "text-foreground"
                  }`}
                >
                  {task.title}
                </span>
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[9px] font-semibold text-indigo-700">
                  {task.owner}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-3 border-t pt-3">
            <p className="text-[10.5px] font-medium tracking-wide text-muted-foreground uppercase">
              Timeline
            </p>
            <div className="mt-2 flex items-center gap-1.5">
              {["Plan", "Build", "Launch", "Optimize", "Report"].map((phase, i) => (
                <span
                  key={phase}
                  className={`h-1.5 flex-1 rounded-full ${
                    i < 3 ? "bg-primary" : i === 3 ? "bg-primary/40" : "bg-muted"
                  }`}
                  title={phase}
                />
              ))}
            </div>
            <div className="mt-1.5 flex justify-between text-[10px] text-muted-foreground">
              <span>Plan</span>
              <span>Report</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Campaign Management — the PLAN → ANALYZE workflow plus a realistic
 * campaign record showing status, progress, budget, tasks and timeline.
 */
export function CampaignShowcase() {
  return (
    <Section id="campaigns" ariaLabel="Campaign management">
      <SectionHeading
        tag="Campaign Management"
        title={
          <>
            From campaign idea to <span className="text-primary">measurable results.</span>
          </>
        }
        description="Every campaign moves through the same clear workflow — planned, assigned, executed, tracked and analyzed inside one record."
      />

      <div className="mt-12">
        <WorkflowRail />
      </div>

      <Reveal className="mt-10">
        <CampaignBoard />
      </Reveal>
    </Section>
  );
}
