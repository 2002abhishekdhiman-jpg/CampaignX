import {
  Activity,
  BarChart3,
  Bell,
  CalendarDays,
  Contact,
  FileBarChart,
  FileText,
  FolderOpen,
  GitBranch,
  LayoutDashboard,
  ListTodo,
  Lock,
  Mail,
  Megaphone,
  PieChart,
  ScrollText,
  ShieldCheck,
  Target,
  TrendingUp,
  UserPlus,
  UsersRound,
  Workflow,
  type LucideIcon,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Navbar                                                              */
/* ------------------------------------------------------------------ */

export const NAV_LINKS = [
  { label: "Product", href: "/product" },
  { label: "Solutions", href: "/solutions" },
  { label: "Features", href: "/features" },
  { label: "Resources", href: "/resources" },
] as const;

/* ------------------------------------------------------------------ */
/* Trust / capabilities strip                                           */
/* ------------------------------------------------------------------ */

export interface Capability {
  label: string;
  icon: LucideIcon;
}

export const CAPABILITIES: Capability[] = [
  { label: "Campaign Management", icon: Megaphone },
  { label: "Team Collaboration", icon: UsersRound },
  { label: "Lead Management", icon: UserPlus },
  { label: "Marketing Operations", icon: Mail },
  { label: "Analytics", icon: BarChart3 },
  { label: "Reporting", icon: FileBarChart },
];

/* ------------------------------------------------------------------ */
/* Problem → solution                                                   */
/* ------------------------------------------------------------------ */

export const PROBLEMS: { title: string; description: string }[] = [
  {
    title: "Scattered campaign data",
    description: "Performance lives in spreadsheets, inboxes and disconnected tools.",
  },
  {
    title: "Disconnected teams",
    description: "Campaign managers, marketing and contributors rarely share one view.",
  },
  {
    title: "Manual reporting",
    description: "Teams rebuild the same reports by hand every week and month.",
  },
  {
    title: "Limited visibility",
    description: "Leaders can't see campaign health, budget or blockers in real time.",
  },
  {
    title: "Permission complexity",
    description: "Access is either too broad or too restrictive for each role.",
  },
  {
    title: "Repetitive workflows",
    description: "Assignments, approvals and updates are repeated for every campaign.",
  },
];

export const SOLUTION_PILLARS: { title: string; description: string }[] = [
  {
    title: "Centralized workspace",
    description: "Campaigns, leads, contacts, tasks and assets in one system of record.",
  },
  {
    title: "Role-based experiences",
    description: "Every user sees the modules and actions their role is meant to see.",
  },
  {
    title: "Connected execution",
    description: "Plan, assign, execute and track without leaving the platform.",
  },
  {
    title: "Built-in insight",
    description: "Analytics and reports update as the work happens.",
  },
];

export const TRANSFORMATIONS: { from: string; to: string }[] = [
  { from: "Disconnected", to: "Connected" },
  { from: "Manual", to: "Automated" },
  { from: "Scattered", to: "Centralized" },
  { from: "Hidden", to: "Visible" },
];

/* ------------------------------------------------------------------ */
/* Product overview — modules                                           */
/* ------------------------------------------------------------------ */

export interface ModuleItem {
  title: string;
  description: string;
  icon: LucideIcon;
}

export const MODULES: ModuleItem[] = [
  { title: "Campaigns", description: "Plan, launch and track every campaign.", icon: Megaphone },
  { title: "Leads", description: "Capture, qualify and convert pipeline.", icon: UserPlus },
  { title: "Contacts", description: "One clean, owned contact database.", icon: Contact },
  { title: "Tasks", description: "Assign work with owners and deadlines.", icon: ListTodo },
  { title: "Marketing", description: "Coordinate channels and messaging.", icon: Target },
  { title: "Content", description: "Briefs, copy and approvals in context.", icon: FileText },
  { title: "Assets", description: "Creative files tied to campaigns.", icon: FolderOpen },
  { title: "Analytics", description: "Live performance across campaigns.", icon: BarChart3 },
  { title: "Reports", description: "Scheduled and exportable reporting.", icon: FileBarChart },
  { title: "Calendar", description: "Schedule launches, tasks and reviews.", icon: CalendarDays },
  { title: "Team Management", description: "Roles, ownership and workload.", icon: UsersRound },
  { title: "Notifications", description: "Updates, alerts and approvals.", icon: Bell },
];

/* ------------------------------------------------------------------ */
/* Campaign workflow                                                    */
/* ------------------------------------------------------------------ */

export interface WorkflowStep {
  step: string;
  title: string;
  description: string;
}

export const CAMPAIGN_WORKFLOW: WorkflowStep[] = [
  {
    step: "PLAN",
    title: "Define the campaign",
    description: "Set goals, budget, channels and timeline in a single campaign record.",
  },
  {
    step: "ASSIGN",
    title: "Assign the team",
    description: "Give owners, tasks and approvals to the right people for each role.",
  },
  {
    step: "EXECUTE",
    title: "Run the work",
    description: "Track tasks, content and assets while the campaign is in motion.",
  },
  {
    step: "TRACK",
    title: "Monitor progress",
    description: "Watch status, spend and results update as work is completed.",
  },
  {
    step: "ANALYZE",
    title: "Measure results",
    description: "Review performance and turn the outcome into the next plan.",
  },
];

/* ------------------------------------------------------------------ */
/* Leads pipeline                                                       */
/* ------------------------------------------------------------------ */

export const LEAD_STAGES = ["New Lead", "Contacted", "Qualified", "Converted"] as const;

/* ------------------------------------------------------------------ */
/* Feature grid                                                         */
/* ------------------------------------------------------------------ */

export interface Feature {
  title: string;
  description: string;
  icon: LucideIcon;
}

export const FEATURES: Feature[] = [
  { title: "Campaign Management", description: "End-to-end campaigns with status, budget and progress.", icon: Megaphone },
  { title: "Lead Management", description: "Track every lead from capture through conversion.", icon: UserPlus },
  { title: "Contact Management", description: "Shared, organized contact records for every team.", icon: Contact },
  { title: "Task Management", description: "Owners, priorities and due dates across campaigns.", icon: ListTodo },
  { title: "Team Management", description: "Structure work around people, roles and workload.", icon: UsersRound },
  { title: "Marketing Operations", description: "Coordinate channels, content and campaigns together.", icon: Workflow },
  { title: "Content Management", description: "Create, review and approve content in context.", icon: FileText },
  { title: "Asset Management", description: "Keep creative assets organized and campaign-ready.", icon: FolderOpen },
  { title: "Analytics", description: "Real-time campaign and team performance insight.", icon: Activity },
  { title: "Reports", description: "Build, schedule and export decision-ready reports.", icon: FileBarChart },
  { title: "Calendar", description: "See launches, tasks and reviews on one timeline.", icon: CalendarDays },
  { title: "Notifications", description: "Stay ahead of approvals, alerts and updates.", icon: Bell },
  { title: "Role-Based Access", description: "Give each role exactly the access it needs.", icon: ShieldCheck },
  { title: "Audit Logs", description: "A clear record of who did what, and when.", icon: ScrollText },
];

/* ------------------------------------------------------------------ */
/* Security / access control                                            */
/* ------------------------------------------------------------------ */

export const SECURITY_POINTS: { title: string; description: string; icon: LucideIcon }[] = [
  {
    title: "Role-based permissions",
    description: "Access is granted per role, from Super Admin down to Viewer.",
    icon: ShieldCheck,
  },
  {
    title: "User management",
    description: "Create, update and deactivate users from one administration area.",
    icon: UsersRound,
  },
  {
    title: "Access control",
    description: "Module and action permissions decide what each user can do.",
    icon: Lock,
  },
  {
    title: "Audit logs",
    description: "Sensitive actions are recorded with user, module and status.",
    icon: ScrollText,
  },
  {
    title: "User activity",
    description: "See when users were last active and what they changed.",
    icon: Activity,
  },
  {
    title: "Authorized backend",
    description: "Service-layer permission checks back up what the interface shows.",
    icon: GitBranch,
  },
];

/** Capabilities shown in the permission matrix (real permission keys). */
export const MATRIX_CAPABILITIES: { label: string; permission: string }[] = [
  { label: "View dashboard", permission: "dashboard.view" },
  { label: "Create campaigns", permission: "campaigns.create" },
  { label: "Manage leads", permission: "leads.create" },
  { label: "Export reports", permission: "reports.export" },
  { label: "Manage users", permission: "users.create" },
  { label: "Manage roles", permission: "roles.manage" },
  { label: "View audit logs", permission: "audit.view" },
];

/* ------------------------------------------------------------------ */
/* Productivity — before / after                                        */
/* ------------------------------------------------------------------ */

export const BEFORE_ITEMS = [
  "Campaign status spread across spreadsheets and chat threads",
  "Manual reports rebuilt by hand for every review",
  "New team members guess what they can access",
  "Approvals chased over email with no trace",
  "Assets and content separated from the campaign",
];

export const AFTER_ITEMS = [
  "One live campaign record with status, budget and owners",
  "Reports generated from the same data everyone works in",
  "Role-based access defines the workspace per person",
  "Approvals handled in the platform with a clear history",
  "Content and assets attached directly to campaigns",
];

/* ------------------------------------------------------------------ */
/* How it works                                                         */
/* ------------------------------------------------------------------ */

export const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Create",
    description: "Create your campaign with goals, budget, channels and dates.",
  },
  {
    step: "02",
    title: "Plan",
    description: "Assign teams, tasks and approvals so everyone knows their part.",
  },
  {
    step: "03",
    title: "Execute",
    description: "Run the work and monitor progress as the campaign moves.",
  },
  {
    step: "04",
    title: "Analyze",
    description: "Review performance and feed the results into the next campaign.",
  },
] as const;

/* ------------------------------------------------------------------ */
/* Footer                                                               */
/* ------------------------------------------------------------------ */

export const FOOTER_COLUMNS: {
  title: string;
  links: { label: string; href: string }[];
}[] = [
  {
    title: "Product",
    links: [
      { label: "Dashboard", href: "/dashboard" },
      { label: "Campaigns", href: "/campaigns" },
      { label: "Leads", href: "/leads" },
      { label: "Analytics", href: "/analytics" },
      { label: "Reports", href: "/reports" },
    ],
  },
  {
    title: "Solutions",
    links: [
      { label: "Campaign Management", href: "/solutions" },
      { label: "Marketing", href: "/product" },
      { label: "Team Collaboration", href: "/solutions" },
      { label: "Reporting", href: "/resources" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/product" },
      { label: "Contact", href: "#cta" },
      { label: "Support", href: "#cta" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: "/features" },
      { label: "Help Center", href: "/resources" },
      { label: "Blog", href: "/resources" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "#cta" },
      { label: "Terms", href: "#cta" },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Section headings shared across the page                              */
/* ------------------------------------------------------------------ */

export const SECTION_TAGS: Record<string, string> = {
  product: "Platform",
  campaigns: "Campaign Management",
  roles: "Role-Based ERP",
  analytics: "Analytics",
  team: "Collaboration",
  leads: "Leads & Marketing",
  reports: "Reporting",
  security: "Security",
  features: "Features",
  dashboard: "Product Tour",
};

export const ICONS = { LayoutDashboard, PieChart, TrendingUp };
