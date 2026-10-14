"use client";

import { useSyncExternalStore, type CSSProperties } from "react";
import { CommandPalette } from "@/components/layout/command-palette";
import { Header } from "@/components/layout/header";
import { RequireAuth } from "@/components/layout/require-auth";
import { SidebarContent } from "@/components/layout/sidebar";
import {
  getSidebarServerSnapshot,
  getSidebarSnapshot,
  subscribeSidebar,
  toggleSidebar,
} from "@/lib/sidebar-store";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const collapsed = useSyncExternalStore(
    subscribeSidebar,
    getSidebarSnapshot,
    getSidebarServerSnapshot,
  );

  return (
    <RequireAuth>
      <div
        className="min-h-screen bg-background"
        style={
          {
            "--cx-sidebar": collapsed ? "76px" : "264px",
          } as CSSProperties
        }
      >
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-(--cx-sidebar) overflow-hidden border-r border-sidebar-border bg-sidebar transition-[width] duration-200 ease-out lg:flex">
          <SidebarContent collapsed={collapsed} onToggleCollapse={toggleSidebar} />
        </aside>

        {/* Content column */}
        <div className="flex min-h-screen flex-col transition-[padding] duration-200 ease-out lg:pl-(--cx-sidebar)">
          <Header />
          <main className="mx-auto w-full max-w-[1560px] flex-1 px-3 py-5 sm:px-4 lg:px-6 lg:py-6">
            {children}
          </main>
          <footer className="border-t px-4 py-4 text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} CampaignX · Campaign Management Platform
          </footer>
        </div>

        <CommandPalette />
      </div>
    </RequireAuth>
  );
}
