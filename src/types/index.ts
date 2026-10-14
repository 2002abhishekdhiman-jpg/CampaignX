/**
 * CampaignX core domain types.
 * Shared across UI, services, mock data and validation layers.
 */

/* ------------------------------------------------------------------ */
/* Permissions & roles                                                 */
/* ------------------------------------------------------------------ */

export type Permission =
  // modules
  | "dashboard.view"
  | "campaigns.view"
  | "campaigns.create"
  | "campaigns.update"
  | "campaigns.delete"
  | "leads.view"
  | "leads.create"
  | "leads.update"
  | "leads.delete"
  | "contacts.view"
  | "contacts.create"
  | "contacts.update"
  | "contacts.delete"
  | "organizations.view"
  | "organizations.create"
  | "organizations.update"
  | "organizations.delete"
  | "tasks.view"
  | "tasks.create"
  | "tasks.update"
  | "tasks.delete"
  | "calendar.view"
  | "content.view"
  | "content.create"
  | "content.update"
  | "content.delete"
  | "assets.view"
  | "assets.create"
  | "assets.delete"
  | "email.view"
  | "email.manage"
  | "social.view"
  | "social.manage"
  | "analytics.view"
  | "reports.view"
  | "reports.export"
  | "team.view"
  | "team.manage"
  | "approvals.view"
  | "approvals.manage"
  | "notifications.view"
  | "users.view"
  | "users.create"
  | "users.update"
  | "users.delete"
  | "roles.view"
  | "roles.manage"
  | "audit.view"
  | "settings.view"
  | "settings.update"
  // cross-cutting actions
  | "approve"
  | "export"
  | "assign"
  | "publish"
  | "archive";

export type RoleKey =
  | "super-admin"
  | "admin"
  | "campaign-manager"
  | "marketing-manager"
  | "team-member"
  | "viewer";

export type UserStatus = "active" | "inactive" | "suspended" | "pending";

export interface User {
  id: string;
  name: string;
  email: string;
  role: RoleKey;
  status: UserStatus;
  initials: string;
  color: string;
  phone?: string;
  location?: string;
  title?: string;
  department?: string;
  lastActive: string;
  createdAt?: string;
  /** Per-user permission overrides (added on top of / removed from the role). */
  grants?: Permission[];
  revokes?: Permission[];
}

/* ------------------------------------------------------------------ */
/* Campaigns                                                           */
/* ------------------------------------------------------------------ */

export type CampaignStatus =
  | "active"
  | "draft"
  | "scheduled"
  | "paused"
  | "completed"
  | "archived";

export type Channel =
  | "Email"
  | "Instagram"
  | "LinkedIn"
  | "Google Ads"
  | "Facebook"
  | "YouTube"
  | "SMS"
  | "Website";

export interface Campaign {
  id: string;
  name: string;
  status: CampaignStatus;
  owner: Pick<User, "name" | "initials" | "color">;
  channels: Channel[];
  budget: number;
  spend: number;
  leads: number;
  conversion: number; // %
  roi: number; // multiplier e.g. 4.82
  revenue: number;
  startDate: string; // ISO date
  endDate: string; // ISO date
  progress: number; // 0-100
  description: string;
}

export interface CampaignMetricPoint {
  month: string;
  reach: number;
  engagement: number;
  leads: number;
  conversions: number;
}

export interface CompletionSlice {
  name: string;
  value: number;
  key: "completed" | "inProgress" | "pending" | "overdue";
}

/* ------------------------------------------------------------------ */
/* CRM                                                                 */
/* ------------------------------------------------------------------ */

export type LeadStatus = "new" | "contacted" | "qualified" | "proposal" | "won" | "lost";

export type LeadSource =
  | "Website"
  | "Google Ads"
  | "LinkedIn"
  | "Referral"
  | "Webinar"
  | "Email Campaign"
  | "Social Media"
  | "Cold Outreach";

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  organization: string;
  source: LeadSource;
  status: LeadStatus;
  score: number; // 0-100
  value: number; // pipeline value
  owner: Pick<User, "name" | "initials" | "color">;
  campaign: string;
  lastActivity: string;
}

export type ContactStatus = "active" | "inactive" | "unsubscribed";

export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  organization: string;
  campaign: string;
  owner: Pick<User, "name" | "initials" | "color">;
  status: ContactStatus;
  lastActivity: string;
}

export type OrganizationType = "client" | "partner" | "prospect";

export interface Organization {
  id: string;
  name: string;
  industry: string;
  website: string;
  type: OrganizationType;
  contacts: number;
  leads: number;
  campaigns: number;
  owner: Pick<User, "name" | "initials" | "color">;
  createdAt: string;
}

/* ------------------------------------------------------------------ */
/* Tasks & planning                                                    */
/* ------------------------------------------------------------------ */

export type TaskStatus = "todo" | "in-progress" | "review" | "completed";
export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface Task {
  id: string;
  title: string;
  description: string;
  assignee: Pick<User, "name" | "initials" | "color">;
  campaign: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string; // ISO date
}

export interface ScheduleItem {
  id: string;
  time: string; // "09:00 AM"
  title: string;
  meta: string;
  state: "past" | "now" | "upcoming";
}

export interface Reminder {
  id: string;
  label: string; // "Upcoming Campaign"
  title: string;
  href: string;
  tone: "info" | "warning" | "success" | "danger";
}

export interface CalendarEvent {
  id: string;
  date: string; // ISO date
  label: string;
  type: "launch" | "meeting" | "task" | "deadline";
}

/* ------------------------------------------------------------------ */
/* Content & assets                                                    */
/* ------------------------------------------------------------------ */

export type ContentStatus = "draft" | "review" | "approved" | "published" | "archived";
export type ContentType = "campaign-copy" | "social-post" | "email-content" | "landing-page" | "ad-copy";

export interface ContentItem {
  id: string;
  title: string;
  type: ContentType;
  campaign: string;
  channel: Channel;
  status: ContentStatus;
  owner: Pick<User, "name" | "initials" | "color">;
  updatedAt: string;
  words: number;
}

export type AssetType = "image" | "video" | "document" | "brand";

export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  folder: string;
  size: string;
  owner: Pick<User, "name" | "initials" | "color">;
  updatedAt: string;
  gradient: string; // preview gradient classes
}

/* ------------------------------------------------------------------ */
/* Channels                                                            */
/* ------------------------------------------------------------------ */

export type EmailStatus = "draft" | "scheduled" | "sending" | "sent" | "paused";

export interface EmailCampaign {
  id: string;
  name: string;
  audience: string;
  status: EmailStatus;
  sent: number;
  openRate: number; // %
  clickRate: number; // %
  bounceRate: number; // %
  conversions: number;
  scheduledAt: string;
}

export type SocialStatus = "draft" | "scheduled" | "published";

export interface SocialPost {
  id: string;
  platform: "Instagram" | "LinkedIn" | "Facebook" | "YouTube" | "X";
  content: string;
  campaign: string;
  status: SocialStatus;
  date: string;
  engagement: number;
  reach: number;
}

/* ------------------------------------------------------------------ */
/* Collaboration                                                       */
/* ------------------------------------------------------------------ */

export type NotificationType = "lead" | "approval" | "task" | "budget" | "report" | "campaign";

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  time: string; // relative label
  read: boolean;
}

export type ApprovalType =
  | "campaign"
  | "content"
  | "budget"
  | "advertisement"
  | "social-post"
  | "email-campaign";

export type ApprovalStatus = "pending" | "approved" | "rejected" | "changes";

export interface Approval {
  id: string;
  type: ApprovalType;
  title: string;
  requester: Pick<User, "name" | "initials" | "color">;
  campaign: string;
  submittedAt: string;
  status: ApprovalStatus;
  priority: TaskPriority;
  amount?: number;
}

export type AlertSeverity = "high" | "medium" | "low";

export interface CampaignAlert {
  id: string;
  campaign: string;
  message: string;
  severity: AlertSeverity;
}

export interface ActivityEvent {
  id: string;
  day: string; // "MAY 21"
  title: string;
  meta: string; // "Email Launch · 10:00 AM"
  type: "launch" | "social" | "ads" | "meeting";
}

export interface TeamMember extends User {
  activeCampaigns: number;
  tasks: number;
  performance: number; // 0-100
}

/* ------------------------------------------------------------------ */
/* Reporting & audit                                                   */
/* ------------------------------------------------------------------ */

export type ReportType =
  | "campaign"
  | "lead"
  | "roi"
  | "budget"
  | "team"
  | "performance";

export interface Report {
  id: string;
  name: string;
  type: ReportType;
  status: "ready" | "generating" | "scheduled";
  generatedAt: string;
  format: "PDF" | "CSV" | "XLSX";
  size: string;
}

export interface AuditLog {
  id: string;
  user: Pick<User, "name" | "initials" | "color">;
  action: string;
  module: string;
  record: string;
  timestamp: string;
  ip: string;
  status: "success" | "failed" | "warning";
}

export interface Role {
  key: RoleKey;
  label: string;
  description: string;
  permissions: Permission[];
  users: number;
}

/* ------------------------------------------------------------------ */
/* Stats & API                                                         */
/* ------------------------------------------------------------------ */

export interface DashboardStat {
  key: string;
  label: string;
  value: string;
  delta: string;
  deltaLabel: string;
  trend: "up" | "down" | "neutral";
  icon: string; // icon key resolved in the component
  series: number[];
  tone: "primary" | "info" | "success" | "warning";
}

export interface ApiEnvelope<T> {
  data: T;
  message?: string;
}
