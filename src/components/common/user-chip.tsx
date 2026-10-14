import { cn } from "cn";

interface UserChipProps {
  user: { name: string; initials: string; color: string };
  sub?: string;
  size?: "sm" | "md";
  className?: string;
}

/** Initials avatar + name (and optional secondary line). */
export function UserChip({ user, sub, size = "sm", className }: UserChipProps) {
  return (
    <div className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full font-medium",
          user.color,
          size === "sm" ? "size-7 text-[11px]" : "size-9 text-xs",
        )}
        aria-hidden
      >
        {user.initials}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium text-foreground">
          {user.name}
        </span>
        {sub ? (
          <span className="block truncate text-xs text-muted-foreground">{sub}</span>
        ) : null}
      </span>
    </div>
  );
}
