"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Check,
  ChevronsUpDown,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
} from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { CampaignXIcon, CampaignXLogo } from "@/components/branding/campaignx-logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { MAIN_NAV } from "@/constants/nav";
import { isScopedRole } from "@/lib/permissions";
import { useAuth } from "@/providers/auth-provider";

const WORKSPACES = ["CampaignX Workspace", "CampaignX Enterprise", "Personal Workspace"];

/** Scoped roles (Team Member) only ever see their own records → relabel. */
const SCOPED_LABELS: Record<string, string> = {
  Campaigns: "My Campaigns",
  Leads: "My Leads",
  Contacts: "My Contacts",
  Tasks: "My Tasks",
  Assets: "My Assets",
};

function isActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") return pathname === "/dashboard" || pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

interface SidebarContentProps {
  collapsed: boolean;
  onNavigate?: () => void;
  onToggleCollapse?: () => void;
  showCollapseToggle?: boolean;
}

export function SidebarContent({
  collapsed,
  onNavigate,
  onToggleCollapse,
  showCollapseToggle = true,
}: SidebarContentProps) {
  const pathname = usePathname();
  const { user, can } = useAuth();
  const scoped = user ? isScopedRole(user.role) : false;
  const [workspace, setWorkspace] = useState(WORKSPACES[0]);

  const groups = MAIN_NAV.map((group) => ({
    ...group,
    items: group.items.filter((item) => can(item.permission)),
  })).filter((group) => group.items.length > 0);

  return (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-4 pt-4 pb-3">
        {collapsed ? (
          /* Collapsed rail: CX symbol only — never the wordmark. */
          <span className="mx-auto">
            <CampaignXIcon className="size-9" label="CampaignX" />
          </span>
        ) : (
          <CampaignXLogo size={36} showTagline className="min-w-0" />
        )}
      </div>

      {/* Workspace selector */}
      {!collapsed && (
        <div className="px-3 pb-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex w-full items-center gap-2.5 rounded-lg border bg-muted/50 px-2.5 py-2 text-left transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <Layers className="size-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-medium text-foreground">
                    {workspace}
                  </span>
                  <span className="block text-[10.5px] text-muted-foreground">2026</span>
                </span>
                <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              <DropdownMenuLabel>Switch workspace</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {WORKSPACES.map((name) => (
                <DropdownMenuItem key={name} onClick={() => setWorkspace(name)}>
                  {name}
                  {name === workspace ? <Check className="ml-auto size-4" /> : null}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      {/* Navigation */}
      <nav
        aria-label="Main"
        className={cn(
          "flex-1 overflow-y-auto px-3 pt-1",
          collapsed ? "cx-no-scrollbar pb-2" : "cx-scrollbar pb-4",
        )}
      >
        {groups.map((group) => (
          <div key={group.label ?? "root"} className={collapsed ? "mb-0.5" : "mb-1"}>
            {group.label && !collapsed ? (
              <p className="px-3 pt-4 pb-1.5 text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase">
                {group.label}
              </p>
            ) : (
              <div className={collapsed ? "pt-1" : "pt-3"} />
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href);
                const Icon = item.icon;
                const label =
                  scoped && SCOPED_LABELS[item.label]
                    ? SCOPED_LABELS[item.label]
                    : item.label;
                const link = (
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group/nav relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors duration-150 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                      active
                        ? "bg-accent font-medium text-accent-foreground"
                        : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                      collapsed && "justify-center px-0 py-2",
                    )}
                  >
                    {active ? (
                      <motion.span
                        layoutId="sidebar-active"
                        className="absolute inset-y-1 left-0 w-0.5 rounded-full bg-primary"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    ) : null}
                    <Icon
                      className={cn(
                        "size-4 shrink-0 transition-transform duration-150 group-hover/nav:scale-110",
                        active && "text-primary",
                      )}
                    />
                    {!collapsed && (
                      <span className="truncate">{label}</span>
                    )}
                    {!collapsed && item.badge ? (
                      <span
                        className={cn(
                          "ml-auto rounded-full px-1.5 py-px text-[10px] font-medium tabular-nums",
                          active
                            ? "bg-primary/15 text-primary"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                );

                return (
                  <li key={item.href}>
                    {collapsed ? (
                      <Tooltip>
                        <TooltipTrigger asChild>{link}</TooltipTrigger>                            <TooltipContent side="right">{label}</TooltipContent>
                      </Tooltip>
                    ) : (
                      link
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* AI assistant */}
      <div className="px-3 pb-3">
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                className="flex w-full flex-col items-center gap-2 rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 py-3 text-primary transition-shadow hover:shadow-md dark:border-blue-900/50 dark:from-blue-950/40 dark:to-indigo-950/40"
              >
                <Sparkles className="size-4 animate-cx-float" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">Meet CampaignX AI</TooltipContent>
          </Tooltip>
        ) : (
          <div className="group rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 p-3.5 transition-shadow hover:shadow-md dark:border-blue-900/50 dark:from-blue-950/40 dark:to-indigo-950/40">
            <div className="flex items-start gap-2.5">
              <span className="flex size-8 shrink-0 animate-cx-float items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm shadow-blue-600/30">
                <Sparkles className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-foreground">Meet CampaignX AI</p>
                <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                  Your AI campaign assistant for smarter campaign decisions.
                </p>
              </div>
            </div>
            <Button
              size="sm"
              className="mt-3 w-full bg-blue-600 text-white hover:bg-blue-700"
              onClick={() => {
                window.dispatchEvent(new CustomEvent("cx:command-palette"));
              }}
            >
              Ask CampaignX AI
            </Button>
          </div>
        )}
      </div>

      {/* Collapse toggle */}
      {showCollapseToggle && (
        <div className="border-t px-3 py-2.5">
          <button
            type="button"
            onClick={onToggleCollapse}
            className={cn(
              "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
              collapsed && "justify-center px-0",
            )}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" />
            ) : (
              <>
                <PanelLeftClose className="size-4" />
                <span>Collapse sidebar</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
