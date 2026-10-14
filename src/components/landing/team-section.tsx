"use client";

import { motion } from "framer-motion";
import { CheckCircle2, MessageSquare, UsersRound } from "lucide-react";
import { cn } from "cn";
import { MESSAGES, TEAM_MEMBERS } from "@/mocks";
import { ROLE_LABELS } from "@/constants/permissions";
import { Reveal, RevealItem, Section, SectionHeading } from "./primitives";

const HIGHLIGHTS = [
  {
    icon: UsersRound,
    title: "Shared ownership",
    description: "Every campaign, task and asset has a visible owner and role.",
  },
  {
    icon: MessageSquare,
    title: "Context in one place",
    description: "Messages, notifications and approvals live beside the work.",
  },
  {
    icon: CheckCircle2,
    title: "Clear handoffs",
    description: "Status changes and assignments keep the next person ready.",
  },
];

/**
 * Team collaboration — real team member records with roles and workload,
 * plus the message/notification feeds the signed-in header uses.
 */
export function TeamSection() {
  // Show a representative slice of the team across different roles.
  const members = TEAM_MEMBERS.slice(0, 6);

  return (
    <Section id="team" tone="muted" ariaLabel="Team collaboration">
      <SectionHeading
        tag="Collaboration"
        title={
          <>
            Campaigns move faster when{" "}
            <span className="text-primary">everyone moves together.</span>
          </>
        }
        description="Campaign managers, marketers and contributors work from the same records — with roles that make ownership obvious."
      />

      <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        {/* Team roster */}
        <Reveal stagger>
          <div className="rounded-2xl border bg-card p-5 shadow-card sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-foreground">Your team</p>
              <span className="rounded-full border bg-muted/60 px-2.5 py-0.5 text-[11px] text-muted-foreground">
                {TEAM_MEMBERS.length} members · 6 roles
              </span>
            </div>

            <ul className="grid gap-3 sm:grid-cols-2">
              {members.map((member) => (
                <li key={member.id}>
                  <RevealItem
                    className="h-full rounded-xl border bg-background/60 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-card-hover"
                  >
                  <div className="flex items-start gap-3">
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                        member.color,
                      )}
                      aria-hidden
                    >
                      {member.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {member.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">{member.title}</p>
                    </div>
                    <span className="ml-auto shrink-0 rounded-full border bg-muted/60 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                      {ROLE_LABELS[member.role]}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-muted/50 px-1 py-1.5">
                      <p className="text-[13px] font-semibold text-foreground tabular-nums">
                        {member.activeCampaigns}
                      </p>
                      <p className="text-[10px] text-muted-foreground">Campaigns</p>
                    </div>
                    <div className="rounded-lg bg-muted/50 px-1 py-1.5">
                      <p className="text-[13px] font-semibold text-foreground tabular-nums">
                        {member.tasks}
                      </p>
                      <p className="text-[10px] text-muted-foreground">Tasks</p>
                    </div>
                    <div className="rounded-lg bg-muted/50 px-1 py-1.5">
                      <p className="text-[13px] font-semibold text-foreground tabular-nums">
                        {member.performance}%
                      </p>
                      <p className="text-[10px] text-muted-foreground">Perf.</p>
                    </div>
                    </div>
                  </RevealItem>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        {/* Messages + collaboration highlights */}
        <div className="flex flex-col gap-4">
          <Reveal className="rounded-2xl border bg-card p-5 shadow-card sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-foreground">Team messages</p>
              <span className="flex items-center gap-1.5 text-[11px] text-primary">
                <MessageSquare className="size-3.5" aria-hidden />
                Live
              </span>
            </div>
            <ul className="space-y-3">
              {MESSAGES.map((message) => (
                <li
                  key={message.id}
                  className="flex items-start gap-3 rounded-xl border bg-background/60 p-3"
                >
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                      message.from.color,
                    )}
                    aria-hidden
                  >
                    {message.from.initials}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-xs font-semibold text-foreground">
                        {message.from.name}
                      </p>
                      <span className="shrink-0 text-[10px] text-muted-foreground">
                        {message.time}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                      {message.preview}
                    </p>
                  </div>
                  {message.unread ? (
                    <span
                      className="mt-1 size-2 shrink-0 rounded-full bg-primary"
                      aria-label="Unread"
                    />
                  ) : null}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal stagger className="grid gap-3">
            {HIGHLIGHTS.map((highlight) => {
              const Icon = highlight.icon;
              return (
                <RevealItem
                  key={highlight.title}
                  className="flex gap-3 rounded-xl border bg-card p-4 shadow-card"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-4.5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{highlight.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                      {highlight.description}
                    </p>
                  </div>
                </RevealItem>
              );
            })}
          </Reveal>
        </div>
      </div>

      {/* Micro note on how movement stays visible */}
      <Reveal delay={0.1}>
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mx-auto mt-8 max-w-2xl text-center text-sm leading-relaxed text-muted-foreground"
        >
          Assignments, status changes and approvals update the same records — so the
          whole team sees progress without chasing updates.
        </motion.p>
      </Reveal>
    </Section>
  );
}
