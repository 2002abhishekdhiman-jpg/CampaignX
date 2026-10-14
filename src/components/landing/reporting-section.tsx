"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import {
  CalendarClock,
  Download,
  FileBarChart,
  Filter,
  PieChart,
  Share2,
} from "lucide-react";
import { StatusBadge } from "@/components/common/status-badge";
import { REPORTS } from "@/mocks";
import { Reveal, RevealItem, Section, SectionHeading } from "./primitives";

const REPORT_CAPABILITIES = [
  {
    icon: FileBarChart,
    title: "Report builder",
    description: "Compose performance, ROI, lead and budget reports from live data.",
  },
  {
    icon: CalendarClock,
    title: "Scheduling",
    description: "Run reports on a cadence so reviews never start from scratch.",
  },
  {
    icon: Download,
    title: "Export formats",
    description: "PDF, XLSX and CSV exports for finance, leadership and partners.",
  },
  {
    icon: Filter,
    title: "Filters & scope",
    description: "Slice by campaign, channel, owner, date range or role.",
  },
  {
    icon: PieChart,
    title: "Visual summaries",
    description: "Charts and totals that read at a glance in any review.",
  },
  {
    icon: Share2,
    title: "Shared access",
    description: "Role-based visibility keeps every report within permission.",
  },
];

/**
 * Reporting — the real report catalogue (name, status, format) plus the
 * capabilities of the Reports module.
 */
export function ReportingSection() {
  const ref = useRef<HTMLUListElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <Section id="reports" tone="muted" ariaLabel="Reporting">
      <SectionHeading
        tag="Reporting"
        title={
          <>
            Reports that are <span className="text-primary">already built</span> when
            the meeting starts.
          </>
        }
        description="Performance, ROI, lead and budget reports are generated from the same records your team works in — scheduled, exportable and permission-aware."
      />

      <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        {/* Report catalogue */}
        <Reveal className="overflow-hidden rounded-2xl border bg-card shadow-card">
          <div className="flex items-center justify-between gap-3 border-b bg-muted/40 px-5 py-3.5">
            <p className="text-sm font-semibold text-foreground">Report library</p>
            <span className="rounded-full border bg-background px-2.5 py-0.5 text-[11px] text-muted-foreground">
              {REPORTS.length} reports
            </span>
          </div>

          <ul ref={ref} className="divide-y divide-border/60">
            {REPORTS.map((report, index) => (
              <motion.li
                key={report.id}
                initial={{ opacity: 0, x: -12 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{ duration: 0.4, delay: index * 0.06, ease: "easeOut" }}
                className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-5 py-3.5 transition-colors hover:bg-muted/40"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <FileBarChart className="size-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{report.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {report.generatedAt} · {report.format}
                    {report.size !== "—" ? ` · ${report.size}` : ""}
                  </p>
                </div>
                <StatusBadge value={report.status} className="px-1.5 py-px text-[11px]" />
              </motion.li>
            ))}
          </ul>
        </Reveal>

        {/* Capabilities grid */}
        <Reveal stagger className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          {REPORT_CAPABILITIES.map((capability) => {
            const Icon = capability.icon;
            return (
              <RevealItem
                key={capability.title}
                className="flex gap-3 rounded-xl border bg-card p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-card-hover"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-4.5" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground">{capability.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {capability.description}
                  </p>
                </div>
              </RevealItem>
            );
          })}
        </Reveal>
      </div>
    </Section>
  );
}
