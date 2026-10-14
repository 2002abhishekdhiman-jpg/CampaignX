import { CAPABILITIES } from "@/lib/landing/content";
import { Reveal, RevealItem } from "./primitives";

/**
 * Capability strip — replaces fake customer logos/stats with what the
 * product actually does (spec §8).
 */
export function TrustSection() {
  return (
    <section id="trust" aria-labelledby="trust-heading" className="border-y border-border/70 bg-muted/40 px-5 sm:px-8">
      <div className="mx-auto w-full max-w-6xl py-12 sm:py-14">
        <Reveal className="text-center">
          <h2
            id="trust-heading"
            className="text-lg font-medium tracking-tight text-muted-foreground sm:text-xl"
          >
            Everything your team needs to run campaigns efficiently.
          </h2>
        </Reveal>

        <Reveal stagger className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CAPABILITIES.map((capability) => {
            const Icon = capability.icon;
            return (
              <RevealItem
                key={capability.label}
                className="flex flex-col items-center gap-2.5 rounded-xl border bg-card px-3 py-4 text-center shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-card-hover"
              >
                <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform duration-200 group-hover:scale-105">
                  <Icon className="size-4.5" aria-hidden />
                </span>
                <span className="text-xs font-medium leading-snug text-foreground">
                  {capability.label}
                </span>
              </RevealItem>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
