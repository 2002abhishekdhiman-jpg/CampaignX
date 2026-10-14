"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import {
  ClipboardCheck,
  Megaphone,
  TrendingDown,
  TrendingUp,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/common/states";
import { Sparkline } from "@/components/charts/sparkline";
import { AnimatedNumber } from "@/components/animations/animated-number";
import { useGsapContext, gsap } from "@/lib/gsap";
import { useRef } from "react";
import type { DashboardStat } from "@/types";
import { cn } from "cn";

const ICONS: Record<string, LucideIcon> = {
  megaphone: Megaphone,
  "user-plus": UserPlus,
  "trending-up": TrendingUp,
  "clipboard-check": ClipboardCheck,
};

const TONES = {
  primary: "bg-primary/10 text-primary",
  info: "bg-info/10 text-info",
  success: "bg-success/10 text-success",
  warning: "bg-warning/15 text-[color-mix(in_oklch,var(--warning),var(--foreground)_30%)]",
} as const;

function parseValue(value: string): { number: number; decimals: number; suffix: string } {
  const match = value.match(/^([\d,]+(?:\.\d+)?)(.*)$/);
  if (!match) return { number: 0, decimals: 0, suffix: value };
  const numeric = parseFloat(match[1].replace(/,/g, ""));
  const decimals = match[1].includes(".") ? match[1].split(".")[1].length : 0;
  return { number: numeric, decimals, suffix: match[2] };
}

function StatCard({ stat }: { stat: DashboardStat }) {
  const ref = useRef<HTMLDivElement>(null);
  const Icon = ICONS[stat.icon] ?? Megaphone;
  const { number, decimals, suffix } = parseValue(stat.value);
  const trendClass =
    stat.trend === "up"
      ? "text-success"
      : stat.trend === "down"
        ? "text-danger"
        : "text-[color-mix(in_oklch,var(--warning),var(--foreground)_30%)]";
  const TrendIcon = stat.trend === "down" ? TrendingDown : TrendingUp;

  // subtle GSAP entrance per card
  useGsapContext((ctx) => {
    if (!ref.current) return;
    ctx.add(() => {
      gsap.from(ref.current, {
        y: 14,
        autoAlpha: 0,
        duration: 0.4,
        ease: "power2.out",
        delay: 0.05,
      });
    });
  }, []);

  return (
    <div
      ref={ref}
      className="group overflow-hidden rounded-xl border bg-card p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[13px] font-medium text-muted-foreground">{stat.label}</p>
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-105",
            TONES[stat.tone],
          )}
        >
          <Icon className="size-4" />
        </span>
      </div>

      <p className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground">
        <AnimatedNumber
          value={number}
          decimals={decimals}
          suffix={suffix}
        />
      </p>

      <p className={cn("mt-1 flex items-center gap-1 text-xs font-medium", trendClass)}>
        <TrendIcon className="size-3.5" />
        {stat.delta}
        <span className="font-normal text-muted-foreground">{stat.deltaLabel}</span>
      </p>

      <div className="mt-2 -mx-1 h-10" aria-hidden>
        <Sparkline data={stat.series} tone={stat.tone} />
      </div>
    </div>
  );
}

export function StatsGrid({
  query,
}: {
  query: UseQueryResult<DashboardStat[], Error>;
}) {
  if (query.isPending) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-36 rounded-xl" />
        ))}
      </div>
    );
  }

  if (query.isError) {
    return (
      <ErrorState
        description="We couldn't load campaign statistics."
        onRetry={() => query.refetch()}
      />
    );
  }

  return (
    <section
      aria-label="Key statistics"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {query.data.map((stat) => (
        <StatCard key={stat.key} stat={stat} />
      ))}
    </section>
  );
}
