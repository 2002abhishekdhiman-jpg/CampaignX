import { FEATURES } from "@/lib/landing/content";
import { Reveal, RevealItem, Section, SectionHeading } from "./primitives";

/**
 * Feature grid — the complete module/capability checklist (14 features).
 */
export function FeatureGrid() {
  return (
    <Section id="features" ariaLabel="Features">
      <SectionHeading
        tag="Features"
        title={
          <>
            Everything included — <span className="text-primary">out of the box.</span>
          </>
        }
        description="One subscription covers the modules your team relies on today and the ones they will need next."
      />

      <Reveal stagger className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <RevealItem
              key={feature.title}
              className="group relative overflow-hidden rounded-2xl border bg-card p-5 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-primary/30 hover:shadow-card-hover"
            >
              {/* Hover glow */}
              <span
                aria-hidden
                className="pointer-events-none absolute -top-16 -right-16 size-32 rounded-full bg-gradient-to-br from-blue-500/10 to-violet-500/10 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
              />
              <span className="relative flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600/10 to-violet-600/10 text-primary transition-transform duration-200 group-hover:scale-105">
                <Icon className="size-5" aria-hidden />
              </span>
              <p className="relative mt-3.5 text-sm font-semibold text-foreground">
                {feature.title}
              </p>
              <p className="relative mt-1 text-xs leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </RevealItem>
          );
        })}
      </Reveal>
    </Section>
  );
}
