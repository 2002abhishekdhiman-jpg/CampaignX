"use client";

import { Fragment } from "react";
import { Check, Info, X } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { TableSkeleton } from "@/components/common/skeletons";
import { ErrorState } from "@/components/common/states";
import { PERMISSION_GROUPS } from "@/constants/permissions";
import { ROLE_LABELS } from "@/constants/permissions";
import { useRoles } from "@/hooks/use-modules";
import type { RoleKey } from "@/types";
import { cn } from "cn";

const ROLE_ORDER: RoleKey[] = [
  "super-admin",
  "admin",
  "campaign-manager",
  "marketing-manager",
  "team-member",
  "viewer",
];

export function PermissionsPage() {
  const query = useRoles();

  if (query.isPending) return <TableSkeleton rows={10} />;

  if (query.isError) {
    return (
      <div className="space-y-5">
        <PageHeader title="Permissions" description="How roles map to granular permissions." />
        <ErrorState description="We couldn't load permissions." onRetry={() => query.refetch()} />
      </div>
    );
  }

  const byKey = Object.fromEntries(query.data.map((role) => [role.key, role]));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Permissions"
        description="Every permission in CampaignX and which roles hold it. Edit via Roles."
      />

      <div className="flex items-start gap-2 rounded-xl border bg-muted/50 px-3.5 py-2.5 text-xs text-muted-foreground">
        <Info className="mt-0.5 size-3.5 shrink-0" />
        Sidebar items and page actions hide automatically when a role lacks the matching
        permission — sign in with a different demo role to see it in action.
      </div>

      <div className="cx-scrollbar overflow-x-auto rounded-xl border bg-card shadow-card">
        <table className="w-full min-w-[880px] text-sm">
          <thead>
            <tr className="bg-muted/60 text-left">
              <th className="sticky left-0 z-10 bg-muted px-4 py-3 text-xs font-semibold text-muted-foreground">
                Permission
              </th>
              {ROLE_ORDER.map((key) => (
                <th
                  key={key}
                  className="px-3 py-3 text-center text-[11px] font-semibold text-muted-foreground"
                >
                  {ROLE_LABELS[key]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(PERMISSION_GROUPS).map(([group, permissions]) => (
              <Fragment key={group}>
                <tr className="bg-muted/30">
                  <td
                    className="sticky left-0 z-10 bg-muted/80 px-4 py-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase"
                    colSpan={ROLE_ORDER.length + 1}
                  >
                    {group}
                  </td>
                </tr>
                {permissions.map((permission) => (
                  <tr key={permission} className="border-t transition-colors hover:bg-muted/40">
                    <td className="sticky left-0 z-10 bg-card px-4 py-2 font-mono text-xs whitespace-nowrap">
                      {permission}
                    </td>
                    {ROLE_ORDER.map((key) => {
                      const granted = byKey[key]?.permissions.includes(permission) ?? false;
                      return (
                        <td key={key} className="px-3 py-2 text-center">
                          {granted ? (
                            <span
                              className="inline-flex size-5 items-center justify-center rounded-full bg-success/15 text-success"
                              aria-label={`${ROLE_LABELS[key]} has ${permission}`}
                            >
                              <Check className="size-3" />
                            </span>
                          ) : (
                            <span
                              className="inline-flex size-5 items-center justify-center rounded-full bg-muted text-muted-foreground/60"
                              aria-label={`${ROLE_LABELS[key]} lacks ${permission}`}
                            >
                              <X className="size-3" />
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-muted-foreground">
        Total permissions in CampaignX:{" "}
        <span className={cn("font-medium text-foreground")}>
          {Object.values(PERMISSION_GROUPS).flat().length}
        </span>{" "}
        across {Object.keys(PERMISSION_GROUPS).length} groups.
      </p>
    </div>
  );
}
