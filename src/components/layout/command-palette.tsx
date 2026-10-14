"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  FileBarChart,
  LayoutDashboard,
  ListTodo,
  Plus,
  BarChart3,
  UserPlus,
  Megaphone,
  User as UserIcon,
  Users as UsersIcon,
  Contact as ContactIcon,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { MAIN_NAV } from "@/constants/nav";
import { ROLE_LABELS } from "@/constants/permissions";
import { CAMPAIGNS, CONTACTS, LEADS, TASKS, USERS } from "@/mocks";
import { isScopedRole } from "@/lib/permissions";
import { useAuth } from "@/providers/auth-provider";
import type { Permission } from "@/types";

interface ActionCommand {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  permission: Permission;
}

const ACTIONS: ActionCommand[] = [
  { label: "Create Campaign", href: "/campaigns", icon: Plus, permission: "campaigns.create" },
  { label: "Add Lead", href: "/leads", icon: UserPlus, permission: "leads.create" },
  { label: "Create Task", href: "/tasks", icon: ListTodo, permission: "tasks.create" },
  { label: "View Analytics", href: "/analytics", icon: BarChart3, permission: "analytics.view" },
  { label: "Open Calendar", href: "/calendar", icon: CalendarDays, permission: "calendar.view" },
  { label: "Open Reports", href: "/reports", icon: FileBarChart, permission: "reports.view" },
];

/**
 * Global command palette — Ctrl/⌘ + K, or via the header search field.
 * Search covers navigation, common actions and core records.
 */
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();
  const { user, can } = useAuth();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("cx:command-palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("cx:command-palette", onOpen);
    };
  }, []);

  const navigate = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  const navItems = useMemo(
    () =>
      MAIN_NAV.flatMap((group) => group.items).filter((item) =>
        can(item.permission),
      ),
    [can],
  );

  const q = query.trim().toLowerCase();
  const match = (value: string) => q.length === 0 || value.toLowerCase().includes(q);

  /** Search results never include records outside the user's data scope. */
  const withinScope = <T,>(
    items: T[],
    ownerOf: (item: T) => { name: string } | undefined,
  ): T[] =>
    user && isScopedRole(user.role)
      ? items.filter((item) => ownerOf(item)?.name === user.name)
      : items;

  const campaigns = can("campaigns.view")
    ? withinScope(CAMPAIGNS, (item) => item.owner)
        .filter((item) => match(item.name))
        .slice(0, 5)
    : [];
  const leads = can("leads.view")
    ? withinScope(LEADS, (item) => item.owner)
        .filter((item) => match(item.name) || match(item.organization))
        .slice(0, 4)
    : [];
  const contacts = can("contacts.view")
    ? withinScope(CONTACTS, (item) => item.owner)
        .filter((item) => match(item.name) || match(item.organization))
        .slice(0, 4)
    : [];
  const tasks = can("tasks.view")
    ? withinScope(TASKS, (item) => item.assignee)
        .filter((item) => match(item.title))
        .slice(0, 4)
    : [];
  const users = can("users.view")
    ? USERS.filter(
        (item) =>
          match(item.name) || match(item.email) || match(ROLE_LABELS[item.role]),
      ).slice(0, 4)
    : [];
  const actions = ACTIONS.filter((action) => can(action.permission)).filter(
    (action) => match(action.label),
  );

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title="Search CampaignX"
      description="Search campaigns, leads, contacts, tasks or run a command"
    >
      <CommandInput
        placeholder="Search campaigns, leads, contacts, tasks..."
        value={query}
        onValueChange={setQuery}
      />
      <CommandList className="cx-scrollbar">
        <CommandEmpty>No results found for “{query}”.</CommandEmpty>

        <CommandGroup heading="Actions">
          {actions.map((action) => (
            <CommandItem
              key={action.label}
              onSelect={() => navigate(action.href)}
            >
              <action.icon className="size-4 text-primary" />
              {action.label}
            </CommandItem>
          ))}
        </CommandGroup>

        {navItems.length > 0 ? (
          <>
            <CommandSeparator />
            <CommandGroup heading="Navigation">
              {navItems
                .filter((item) => match(item.label))
                .slice(0, 8)
                .map((item) => (
                  <CommandItem key={item.href} onSelect={() => navigate(item.href)}>
                    <item.icon className="size-4 text-muted-foreground" />
                    {item.label}
                  </CommandItem>
                ))}
            </CommandGroup>
          </>
        ) : null}

        {campaigns.length > 0 ? (
          <>
            <CommandSeparator />
            <CommandGroup heading="Campaigns">
              {campaigns.map((campaign) => (
                <CommandItem
                  key={campaign.id}
                  onSelect={() => navigate(`/campaigns/${campaign.id}`)}
                >
                  <Megaphone className="size-4 text-muted-foreground" />
                  <span className="truncate">{campaign.name}</span>
                  <span className="ml-auto text-xs text-muted-foreground capitalize">
                    {campaign.status}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        ) : null}

        {leads.length > 0 ? (
          <>
            <CommandSeparator />
            <CommandGroup heading="Leads">
              {leads.map((lead) => (
                <CommandItem key={lead.id} onSelect={() => navigate("/leads")}>
                  <UserPlus className="size-4 text-muted-foreground" />
                  <span className="truncate">{lead.name}</span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {lead.organization}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        ) : null}

        {contacts.length > 0 ? (
          <>
            <CommandSeparator />
            <CommandGroup heading="Contacts">
              {contacts.map((contact) => (
                <CommandItem key={contact.id} onSelect={() => navigate("/contacts")}>
                  <ContactIcon className="size-4 text-muted-foreground" />
                  <span className="truncate">{contact.name}</span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {contact.organization}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        ) : null}

        {users.length > 0 ? (
          <>
            <CommandSeparator />
            <CommandGroup heading="Users">
              {users.map((member) => (
                <CommandItem
                  key={member.id}
                  onSelect={() => navigate("/users")}
                >
                  <UsersIcon className="size-4 text-muted-foreground" />
                  <span className="truncate">{member.name}</span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {ROLE_LABELS[member.role]}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        ) : null}

        {tasks.length > 0 ? (
          <>
            <CommandSeparator />
            <CommandGroup heading="Tasks">
              {tasks.map((task) => (
                <CommandItem key={task.id} onSelect={() => navigate("/tasks")}>
                  <ListTodo className="size-4 text-muted-foreground" />
                  <span className="truncate">{task.title}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        ) : null}

        {q.length === 0 ? (
          <>
            <CommandSeparator />
            <CommandGroup heading="Quick links">
              <CommandItem onSelect={() => navigate("/dashboard")}>
                <LayoutDashboard className="size-4 text-muted-foreground" />
                Dashboard
              </CommandItem>
              <CommandItem onSelect={() => navigate("/profile")}>
                <UserIcon className="size-4 text-muted-foreground" />
                My Profile
              </CommandItem>
            </CommandGroup>
          </>
        ) : null}
      </CommandList>
    </CommandDialog>
  );
}
