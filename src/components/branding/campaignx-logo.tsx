import { useId } from "react";
import { cn } from "cn";

/**
 * CampaignX brand components — the single source of truth for the CX mark
 * in the UI. Masters also live at /public/brand/campaignx-{logo,icon}.svg.
 *
 * <CampaignXIcon />              — CX symbol only (favicon / compact marks)
 * <CampaignXLogo showTagline />  — CX + CampaignX wordmark (+ tagline)
 */

interface IconProps {
  className?: string;
  /**
   * `gradient` = brand blue→purple (default).
   * `white` = solid white variant for dark/brand-colored surfaces
   * (the mark itself is never redesigned — only recolored).
   */
  tone?: "gradient" | "white";
  /** Accessible label. Omit when the icon is decorative (aria-hidden). */
  label?: string;
}

export function CampaignXIcon({ className, tone = "gradient", label }: IconProps) {
  const id = useId();
  const stroke = tone === "white" ? "#ffffff" : `url(#${id})`;
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={cn("shrink-0", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {tone === "gradient" ? (
        <defs>
          <linearGradient id={id} x1="4" y1="6" x2="60" y2="58" gradientUnits="userSpaceOnUse">
            <stop stopColor="#2563EB" />
            <stop offset="1" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
      ) : null}
      <g stroke={stroke} strokeWidth="8.5" strokeLinecap="round" fill="none">
        <path d="M36.3 20.7 A16 16 0 1 0 36.3 43.3" />
        <path d="M37.5 19 L54.5 45" />
        <path d="M54.5 19 L37.5 45" />
      </g>
    </svg>
  );
}

interface LogoProps {
  className?: string;
  /** Icon size in pixels (default 36). */
  size?: number;
  /** Render the "ERP · PLAN · EXECUTE · GROW" tagline under the wordmark. */
  showTagline?: boolean;
  /** White wordmark for dark/brand-colored surfaces. */
  onDark?: boolean;
  /** Accessible label for the whole logo (defaults to "CampaignX"). */
  label?: string;
}

/** Full logo: CX symbol + CampaignX wordmark (+ optional ERP tagline). */
export function CampaignXLogo({
  className,
  size = 36,
  showTagline = false,
  onDark = false,
  label = "CampaignX",
}: LogoProps) {
  return (
    <span
      className={cn("flex min-w-0 items-center gap-2.5", className)}
      role="img"
      aria-label={showTagline ? `${label} — ERP, Plan, Execute, Grow` : label}
    >
      <span className="shrink-0" style={{ width: size, height: size }} aria-hidden>
        <CampaignXIcon className="h-full w-full" tone={onDark ? "white" : "gradient"} />
      </span>
      <span className="flex min-w-0 flex-col">
        <span
          className={cn(
            "truncate font-semibold tracking-tight",
            onDark ? "text-white" : "text-foreground",
          )}
          style={{ fontSize: Math.round(size * 0.42), lineHeight: 1.15 }}
          aria-hidden
        >
          {label}
        </span>
        {showTagline ? (
          <span
            className={cn(
              "truncate font-semibold tracking-[0.18em] uppercase",
              onDark ? "text-blue-100/80" : "text-muted-foreground",
            )}
            style={{ fontSize: Math.max(8, Math.round(size * 0.25)) }}
            aria-hidden
          >
            ERP · Plan · Execute · Grow
          </span>
        ) : null}
      </span>
    </span>
  );
}
