"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Bell,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Search,
  Settings,
  Sun,
  User as UserIcon,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ROLE_LABELS } from "@/constants/permissions";
import { MESSAGES } from "@/mocks";
import { useMarkNotificationsRead, useNotifications } from "@/hooks/use-modules";
import { useAuth } from "@/providers/auth-provider";
import { SidebarContent } from "./sidebar";
import { CampaignXIcon } from "@/components/branding/campaignx-logo";

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="pointer-events-none hidden items-center gap-1 rounded-md border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground sm:inline-flex">
      {children}
    </kbd>
  );
}

const subscribeNoop = () => () => {};

export function Header() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const { setTheme, resolvedTheme } = useTheme();
  // Avoids hydration mismatch: theme is only known on the client.
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { data: notifications } = useNotifications();
  const markAllRead = useMarkNotificationsRead();
  const unread = notifications?.filter((item) => !item.read).length ?? 0;
  const unreadMessages = MESSAGES.filter((item) => item.unread).length;

  const openPalette = () => window.dispatchEvent(new CustomEvent("cx:command-palette"));

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur-md">
      <div className="flex h-16 items-center gap-2 px-3 sm:px-4 lg:px-6">
        {/* Mobile drawer trigger */}
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>

          {/* Compact brand mark on small screens (sidebar handles desktop) */}
          <CampaignXIcon className="size-7 lg:hidden" />
          <SheetContent side="left" className="w-[272px] p-0 [&>button]:hidden">
            <SheetHeader className="sr-only">
              <SheetTitle>CampaignX navigation</SheetTitle>
            </SheetHeader>
            <SidebarContent
              collapsed={false}
              showCollapseToggle={false}
              onNavigate={() => setMobileMenuOpen(false)}
            />
          </SheetContent>
        </Sheet>

        {/* Global search */}
        <button
          type="button"
          onClick={openPalette}
          className="group flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border bg-muted/50 px-3 text-left text-sm text-muted-foreground transition-colors hover:border-primary/30 hover:bg-background focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:max-w-md"
        >
          <Search className="size-4 shrink-0 transition-colors group-hover:text-primary" />
          <span className="truncate">
            Search campaigns, leads, contacts, tasks...
          </span>
          <Kbd>
            <span className="text-[10px]">⌘</span>K
          </Kbd>
        </button>

        <div className="ml-auto flex items-center gap-1">
          {/* Theme */}
          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle theme"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          >
            {mounted && resolvedTheme === "dark" ? (
              <Sun className="size-4.5" />
            ) : (
              <Moon className="size-4.5" />
            )}
          </Button>

          {/* Messages */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Messages (${unreadMessages} unread)`}
                className="relative"
              >
                <MessageSquare className="size-4.5" />
                {unreadMessages > 0 ? (
                  <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-info ring-2 ring-background" />
                ) : null}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel className="flex items-center justify-between">
                Messages
                <Badge variant="secondary" className="px-1.5">
                  {unreadMessages} new
                </Badge>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="max-h-72 overflow-y-auto cx-scrollbar">
                {MESSAGES.map((message) => (
                  <div
                    key={message.id}
                    className="flex items-start gap-3 px-2 py-2.5 transition-colors hover:bg-muted/60"
                  >
                    <span
                      className={`flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-medium ${message.from.color}`}
                    >
                      {message.from.initials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 text-sm font-medium">
                        {message.from.name}
                        {message.unread ? (
                          <span className="size-1.5 rounded-full bg-primary" />
                        ) : null}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {message.preview}
                      </p>
                    </div>
                    <span className="shrink-0 text-[10.5px] text-muted-foreground">
                      {message.time}
                    </span>
                  </div>
                ))}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Notifications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Notifications (${unread ?? 0} unread)`}
                className="relative"
              >
                <Bell className="size-4.5" />
                {unread > 0 ? (
                  <span className="absolute top-1 right-1 flex min-w-3.5 items-center justify-center rounded-full bg-destructive px-0.5 text-[9px] leading-3.5 font-semibold text-white ring-2 ring-background">
                    {unread}
                  </span>
                ) : null}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-88">
              <DropdownMenuLabel className="flex items-center justify-between">
                Notifications
                {unread > 0 ? (
                  <button
                    type="button"
                    onClick={() => markAllRead.mutate()}
                    className="text-xs font-normal text-primary hover:underline"
                  >
                    Mark all read
                  </button>
                ) : null}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="max-h-80 overflow-y-auto cx-scrollbar">
                {(notifications ?? []).slice(0, 6).map((item) => (
                  <Link
                    key={item.id}
                    href="/notifications"
                    className="flex items-start gap-3 px-2 py-2.5 transition-colors hover:bg-muted/60"
                  >
                    <span
                      className={`mt-1 size-2 shrink-0 rounded-full ${
                        item.read ? "bg-muted-foreground/30" : "bg-primary"
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{item.title}</p>
                      <p className="line-clamp-1 text-xs text-muted-foreground">
                        {item.description}
                      </p>
                      <p className="mt-0.5 text-[10.5px] text-muted-foreground">{item.time}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="mx-1 hidden h-6 w-px bg-border sm:block" />

          {/* User menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-2.5 rounded-lg py-1 pr-2 pl-1 transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <Avatar className="size-8">
                  <AvatarFallback
                    className={`text-xs font-medium ${user?.color ?? "bg-blue-100 text-blue-700"}`}
                  >
                    {user?.initials ?? "CX"}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden text-left leading-tight sm:block">
                  <span className="block text-sm font-medium">{user?.name ?? "Guest"}</span>
                  <span className="block text-[11px] text-muted-foreground">
                    {user ? ROLE_LABELS[user.role] : "Signed out"}
                  </span>
                </span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel>
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs font-normal text-muted-foreground">{user?.email}</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/profile">
                  <UserIcon className="size-4" /> Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/settings">
                  <Settings className="size-4" /> Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={handleLogout}
              >
                <LogOut className="size-4" /> Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
