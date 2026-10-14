"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Mail, Megaphone, Target, TrendingUp } from "lucide-react";
import { StatusBadge } from "@/components/common/status-badge";
import { FUNNEL_DATA, LEADS, LEAD_SOURCES } from "@/mocks";
import { Reveal, RevealItem, Section, SectionHeading } from "./primitives";

const MARKETING_CHANNELS = [
  {
    icon: Mail,
    title: "Email campaigns",
    description: "Sequence launches, newsletters and re-engagement from the same workspace.",
  },
  {
    icon: Megaphone,
    title: "Paid & social",
    description: "Keep channel activity tied to the campaigns and leads they produce.",
  },
  {
    icon: Target,
    title: "Lead routing",
    description: "Every lead has a source, an owner, a score and a next action.",
  },
  {
    icon: TrendingUp,
    title: "Conversion tracking",
    description: "Follow leads from first touch through qualified, proposal and won.",
  },
];

/* ------------------------------------------------------------------ */
/* Funnel — animated bars narrowing stage by stage                     */
/* ------------------------------------------------------------------ */

function LeadFunnel() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const max = FUNNEL_DATA[0].value;

  return (
    <div ref={ref} className="rounded-2xl border bg-card p-5 shadow-card sm:p-6">
      <p className="text-sm font-semibold text-foreground">Conversion funnel</p>
      <p className="mt-0.5 text-xs text-muted-foreground">
        From first impression to customer — one tracked pipeline.
      </p>
      <ul className="mt-4 space-y-2.5">
        {FUNNEL_DATA.map((stage, index) => (
          <li key={stage.stage}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="text-foreground">{stage.stage}</span>
              <span className="font-medium tabular-nums text-muted-foreground">
                {stage.value.toLocaleString()}
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-muted">
              <motion.span
                className="block h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600"
                initial={{ width: 0 }}
                animate={inView ? { width: `${(stage.value / max) * 100}%` } : {}}
                transition={{ duration: 0.7, delay: index * 0.09, ease: "easeOut" }}
              />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 rounded-lg bg-muted/60 p-2.5 text-[11px] leading-relaxed text-muted-foreground">
        Illustrative sample data — figures demonstrate how the pipeline is visualized.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Lead sources — donut-style share bars                               */
/* ------------------------------------------------------------------ */

function LeadSources() {
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-card sm:p-6">
      <p className="text-sm font-semibold text-foreground">Leads by source</p>
      <ul className="mt-4 space-y-3">
        {LEAD_SOURCES.map((source) => (
          <li key={source.name} className="flex items-center gap-3">
            <span className="w-24 shrink-0 truncate text-xs text-foreground">
              {source.name}
            </span>
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
              <motion.span
                className="block h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-600"
                initial={{ width: 0 }}
                whileInView={{ width: `${source.value * 2.5}%` }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.7, ease: "easeOut" }}
              />
            </span>
            <span className="w-9 text-right text-xs font-medium tabular-nums text-muted-foreground">
              {source.value}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

/**
 * Leads & marketing — a real lead table (from the shared mock dataset),
 * the conversion funnel, source mix and the marketing capabilities that
 * feed the pipeline.
 */
export function LeadManagement() {
  const leads = LEADS.slice(0, 6);

  return (
    <Section id="leads" ariaLabel="Lead management and marketing">
      <SectionHeading
        tag="Leads & Marketing"
        title={
          <>
            Turn attention into <span className="text-primary">qualified pipeline.</span>
          </>
        }
        description="Capture leads from every channel, qualify them with shared context and move them through a pipeline the whole team can see."
      />

      <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        {/* Lead table */}
        <Reveal className="overflow-hidden rounded-2xl border bg-card shadow-card">
          <div className="flex items-center justify-between gap-3 border-b bg-muted/40 px-5 py-3.5">
            <p className="text-sm font-semibold text-foreground">Lead pipeline</p>
            <span className="rounded-full border bg-background px-2.5 py-0.5 text-[11px] text-muted-foreground">
              {LEADS.length} leads tracked
            </span>
          </div>

          <div className="overflow-x-auto cx-scrollbar">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b text-[11px] tracking-wide text-muted-foreground uppercase">
                  <th scope="col" className="px-5 py-2.5 font-medium">Lead</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Source</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Status</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-medium">Value</th>
                  <th scope="col" className="px-5 py-2.5 font-medium">Owner</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr
                    key={lead.id}
                    className="border-b border-border/60 transition-colors last:border-0 hover:bg-muted/40"
                  >
                    <td className="px-5 py-3">
                      <p className="font-medium text-foreground">{lead.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {lead.organization}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-xs text-muted-foreground">{lead.source}</td>
                    <td className="px-3 py-3">
                      <StatusBadge value={lead.status} className="px-1.5 py-px text-[11px]" />
                    </td>
                    <td className="px-3 py-3 text-right text-xs font-medium tabular-nums text-foreground">
                      ${lead.value.toLocaleString()}
                    </td>
                    <td className="px-5 py-3">
                      <span className="flex items-center gap-2">
                        <span
                          className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${lead.owner.color}`}
                          aria-hidden
                        >
                          {lead.owner.initials}
                        </span>
                        <span className="truncate text-xs text-muted-foreground">
                          {lead.owner.name}
                        </span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>

        {/* Funnel + sources stack */}
        <div className="flex flex-col gap-4">
          <Reveal>
            <LeadFunnel />
          </Reveal>
          <Reveal delay={0.08}>
            <LeadSources />
          </Reveal>
        </div>
      </div>

      {/* Marketing capabilities */}
      <Reveal stagger className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {MARKETING_CHANNELS.map((channel) => {
          const Icon = channel.icon;
          return (
            <RevealItem
              key={channel.title}
              className="rounded-xl border bg-card p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-card-hover"
            >
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-4.5" aria-hidden />
              </span>
              <p className="mt-3 text-sm font-semibold text-foreground">{channel.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {channel.description}
              </p>
            </RevealItem>
          );
        })}
      </Reveal>
    </Section>
  );
}
