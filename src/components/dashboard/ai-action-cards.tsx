"use client";

import Link from "next/link";
import { ArrowRight, Sparkles, WandSparkles } from "lucide-react";

interface AiCard {
  title: string;
  description: string;
  cta: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: string;
}

const CARDS: AiCard[] = [
  {
    title: "AI Campaign Planner",
    description: "Create campaign strategies in seconds with AI.",
    cta: "Create Campaign",
    href: "/campaigns",
    icon: Sparkles,
    tone: "from-blue-500 to-indigo-500 shadow-blue-500/30",
  },
  {
    title: "AI Content Generator",
    description: "Generate campaign copy, ideas and content instantly.",
    cta: "Generate Content",
    href: "/content",
    icon: WandSparkles,
    tone: "from-sky-500 to-blue-500 shadow-sky-500/30",
  },
];

export function AIActionCards() {
  return (
    <div className="flex h-full flex-col gap-4">
      {CARDS.map((card) => (
        <Link
          key={card.title}
          href={card.href}
          data-cx-reveal
          className="group flex flex-1 flex-col justify-between gap-3 rounded-xl border bg-card p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-card-hover focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <div className="flex items-start gap-3">
            <span
              className={`flex size-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white shadow-md ${card.tone}`}
            >
              <card.icon className="size-4.5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">{card.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                {card.description}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
            {card.cta}
            <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </span>
        </Link>
      ))}
    </div>
  );
}
