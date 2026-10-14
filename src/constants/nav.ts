import {
  LayoutDashboard,
  Megaphone,
  UserPlus,
  Contact,
  Building2,
  ListTodo,
  CalendarDays,
  FileText,
  FolderOpen,
  Mail,
  Share2,
  BarChart3,
  FileBarChart,
  UsersRound,
  ClipboardCheck,
  Bell,
  Settings,
  ShieldCheck,
  Users,
  ScrollText,
  type LucideIcon,
} from "lucide-react";
import type { Permission } from "@/types";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  permission: Permission;
  badge?: number;
}

export interface NavGroup {
  label?: string;
  items: NavItem[];
}

export const MAIN_NAV: NavGroup[] = [
  {
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, permission: "dashboard.view" },
    ],
  },
  {
    label: "Pipeline",
    items: [
      { label: "Campaigns", href: "/campaigns", icon: Megaphone, permission: "campaigns.view", badge: 8 },
      { label: "Leads", href: "/leads", icon: UserPlus, permission: "leads.view" },
      { label: "Contacts", href: "/contacts", icon: Contact, permission: "contacts.view" },
      { label: "Organizations", href: "/organizations", icon: Building2, permission: "organizations.view" },
    ],
  },
  {
    label: "Work",
    items: [
      { label: "Tasks", href: "/tasks", icon: ListTodo, permission: "tasks.view", badge: 24 },
      { label: "Calendar", href: "/calendar", icon: CalendarDays, permission: "calendar.view" },
    ],
  },
  {
    label: "Creative",
    items: [
      { label: "Content", href: "/content", icon: FileText, permission: "content.view" },
      { label: "Assets", href: "/assets", icon: FolderOpen, permission: "assets.view" },
      { label: "Email Campaigns", href: "/email-campaigns", icon: Mail, permission: "email.view" },
      { label: "Social Media", href: "/social-media", icon: Share2, permission: "social.view" },
    ],
  },
  {
    label: "Insights",
    items: [
      { label: "Analytics", href: "/analytics", icon: BarChart3, permission: "analytics.view" },
      { label: "Reports", href: "/reports", icon: FileBarChart, permission: "reports.view" },
    ],
  },
  {
    label: "Workspace",
    items: [
      { label: "Team", href: "/team", icon: UsersRound, permission: "team.view" },
      { label: "Approvals", href: "/approvals", icon: ClipboardCheck, permission: "approvals.view", badge: 7 },
      { label: "Notifications", href: "/notifications", icon: Bell, permission: "notifications.view" },
    ],
  },
  {
    label: "Administration",
    items: [
      { label: "Users", href: "/users", icon: Users, permission: "users.view" },
      { label: "Roles", href: "/roles", icon: ShieldCheck, permission: "roles.view" },
      { label: "Audit Logs", href: "/audit-logs", icon: ScrollText, permission: "audit.view" },
      { label: "Settings", href: "/settings", icon: Settings, permission: "settings.view" },
    ],
  },
];

export const ALL_NAV_ITEMS: NavItem[] = MAIN_NAV.flatMap((group) => group.items);
