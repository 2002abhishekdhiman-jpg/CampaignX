"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  BarChart3,
  CalendarPlus,
  ListTodo,
  Plus,
  Settings2,
  Upload,
  UserPlus,
  FileBarChart,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/providers/auth-provider";
import type { Permission } from "@/types";

interface QuickAction {
  key: string;
  label: string;
  href: string;
  icon: LucideIcon;
  tone: string;
  /** Hidden unless the current user holds this permission. */
  permission: Permission;
}

const ACTIONS: QuickAction[] = [
  { key: "create-campaign", label: "Create Campaign", href: "/campaigns", icon: Plus, tone: "bg-primary/10 text-primary", permission: "campaigns.create" },
  { key: "add-lead", label: "Add Lead", href: "/leads", icon: UserPlus, tone: "bg-info/10 text-info", permission: "leads.create" },
  { key: "create-task", label: "Create Task", href: "/tasks", icon: ListTodo, tone: "bg-warning/15 text-[color-mix(in_oklch,var(--warning),var(--foreground)_30%)]", permission: "tasks.create" },
  { key: "upload-asset", label: "Upload Asset", href: "/assets", icon: Upload, tone: "bg-success/10 text-success", permission: "assets.create" },
  { key: "view-analytics", label: "View Analytics", href: "/analytics", icon: BarChart3, tone: "bg-primary/10 text-primary", permission: "analytics.view" },
  { key: "schedule-campaign", label: "Schedule Campaign", href: "/calendar", icon: CalendarPlus, tone: "bg-info/10 text-info", permission: "calendar.view" },
  { key: "generate-report", label: "Generate Report", href: "/reports", icon: FileBarChart, tone: "bg-success/10 text-success", permission: "reports.view" },
];

export function QuickActions() {
  const router = useRouter();
  const { can } = useAuth();
  const [hidden, setHidden] = useState<string[]>([]);

  // Only actions the current user is actually authorized to run.
  const allowed = ACTIONS.filter((action) => can(action.permission));
  const visible = allowed.filter((action) => !hidden.includes(action.key));

  if (allowed.length === 0) return null;

  return (
    <section
      data-cx-reveal
      aria-labelledby="quick-actions-title"
      className="rounded-xl border bg-card p-4 shadow-card"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 id="quick-actions-title" className="text-sm font-semibold text-foreground">
          Quick Actions
        </h2>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground">
              <Settings2 className="size-3.5" />
              Customize
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-64">
            <p className="mb-3 text-sm font-medium">Visible quick actions</p>
            <div className="space-y-2.5">
              {allowed.map((action) => (
                <div key={action.key} className="flex items-center gap-2.5">
                  <Checkbox
                    id={`qa-${action.key}`}
                    checked={!hidden.includes(action.key)}
                    onCheckedChange={(checked) =>
                      setHidden((current) =>
                        checked
                          ? current.filter((key) => key !== action.key)
                          : [...current, action.key],
                      )
                    }
                  />
                  <Label htmlFor={`qa-${action.key}`} className="text-sm font-normal">
                    {action.label}
                  </Label>
                </div>
              ))}
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
        {visible.map((action) => (
          <button
            key={action.key}
            type="button"
            onClick={() => router.push(action.href)}
            className="group flex flex-col items-start gap-2 rounded-xl border bg-background p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-card-hover focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <span
              className={`flex size-8 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-105 ${action.tone}`}
            >
              <action.icon className="size-4" />
            </span>
            <span className="text-xs leading-tight font-medium text-foreground">
              {action.label}
            </span>
          </button>
        ))}
        {visible.length === 0 ? (
          <p className="col-span-full py-4 text-center text-sm text-muted-foreground">
            All actions hidden — re-enable them from Customize.
            <Button
              variant="link"
              size="sm"
              onClick={() => {
                setHidden([]);
                toast.success("Quick actions restored.");
              }}
            >
              Restore defaults
            </Button>
          </p>
        ) : null}
      </div>
    </section>
  );
}
