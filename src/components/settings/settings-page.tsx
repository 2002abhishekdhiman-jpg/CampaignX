"use client";

import { useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  ArrowUpRight,
  Bell,
  Check,
  Palette,
  Plug,
  Save,
  Shield,
  Settings2,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { CHANNELS } from "@/constants/channels";
import { PageHeader } from "@/components/common/page-header";
import { Badge } from "@/components/ui/badge";
import { cn } from "cn";

const TIMEZONES = ["America/Los_Angeles", "America/New_York", "Europe/London", "Europe/Berlin", "Asia/Kolkata", "Asia/Tokyo"];
const CURRENCIES = ["USD", "EUR", "GBP", "INR", "CAD", "AUD"];

const INTEGRATIONS = [
  { name: "Laravel API", description: "Primary backend for CampaignX", connected: true },
  { name: "Google Ads", description: "Import campaign spend and conversions", connected: true },
  { name: "Meta Ads", description: "Facebook & Instagram advertising data", connected: false },
  { name: "Slack", description: "Approval and lead alerts in channels", connected: false },
  { name: "HubSpot", description: "Two-way contact and deal sync", connected: false },
  { name: "Google Analytics", description: "Attribution and traffic sources", connected: true },
];

function SaveRow({ onSave, saving }: { onSave: () => void; saving: boolean }) {
  return (
    <div className="flex justify-end border-t pt-4">
      <Button onClick={onSave} disabled={saving}>
        {saving ? "Saving..." : <Save className="size-4" data-slot="icon" />}
        Save changes
      </Button>
    </div>
  );
}

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [saving, setSaving] = useState(false);

  const [general, setGeneral] = useState({
    workspace: "CampaignX Workspace",
    name: "Abhishek Rao",
    timezone: "America/Los_Angeles",
    currency: "USD",
    description: "Multi-channel campaign operations for the growth team.",
  });

  const [campaignDefaults, setCampaignDefaults] = useState({
    budget: "25000",
    approvalRequired: true,
    channels: ["Email", "Google Ads"] as string[],
    autoArchive: true,
  });

  const [notifications, setNotifications] = useState({
    emailDigest: true,
    leadAlerts: true,
    approvalPush: true,
    budgetWarnings: true,
    weeklyReport: false,
  });

  const [security, setSecurity] = useState({
    twoFactor: true,
    sessionTimeout: "60",
  });

  const [integrations, setIntegrations] = useState(
    INTEGRATIONS.map((item) => item.connected),
  );

  const persist = (message = "Changes saved.") => {
    setSaving(true);
    window.setTimeout(() => {
      setSaving(false);
      toast.success(message);
    }, 500);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings"
        description="Workspace configuration, appearance, security and integrations."
      />

      <Tabs defaultValue="general" className="space-y-4">
        <TabsList className="h-auto flex-wrap">
          <TabsTrigger value="general">
            <Settings2 className="size-3.5" data-slot="icon" /> General
          </TabsTrigger>
          <TabsTrigger value="appearance">
            <Palette className="size-3.5" data-slot="icon" /> Appearance
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="size-3.5" data-slot="icon" /> Notifications
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="size-3.5" data-slot="icon" /> Security
          </TabsTrigger>
          <TabsTrigger value="campaigns">
            <SlidersHorizontal className="size-3.5" data-slot="icon" /> Campaign defaults
          </TabsTrigger>
          <TabsTrigger value="integrations">
            <Plug className="size-3.5" data-slot="icon" /> Integrations
          </TabsTrigger>
        </TabsList>

        {/* General */}
        <TabsContent value="general" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Workspace</CardTitle>
              <CardDescription>Basic details shown across CampaignX.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="ws-name">Workspace name</Label>
                  <Input
                    id="ws-name"
                    value={general.workspace}
                    onChange={(event) =>
                      setGeneral((current) => ({ ...current, workspace: event.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ws-owner">Primary contact</Label>
                  <Input
                    id="ws-owner"
                    value={general.name}
                    onChange={(event) =>
                      setGeneral((current) => ({ ...current, name: event.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Timezone</Label>
                  <Select
                    value={general.timezone}
                    onValueChange={(value) =>
                      setGeneral((current) => ({ ...current, timezone: value }))
                    }
                  >
                    <SelectTrigger className="w-full" aria-label="Timezone">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIMEZONES.map((zone) => (
                        <SelectItem key={zone} value={zone}>
                          {zone}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Currency</Label>
                  <Select
                    value={general.currency}
                    onValueChange={(value) =>
                      setGeneral((current) => ({ ...current, currency: value }))
                    }
                  >
                    <SelectTrigger className="w-full" aria-label="Currency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map((currency) => (
                        <SelectItem key={currency} value={currency}>
                          {currency}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ws-description">Workspace description</Label>
                <Textarea
                  id="ws-description"
                  rows={3}
                  value={general.description}
                  onChange={(event) =>
                    setGeneral((current) => ({ ...current, description: event.target.value }))
                  }
                />
              </div>
              <SaveRow onSave={() => persist()} saving={saving} />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Appearance */}
        <TabsContent value="appearance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Choose how CampaignX looks on this device.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 pt-4">
              <div className="grid gap-3 sm:grid-cols-3">
                {(
                  [
                    ["light", "Light", "bg-white border"],
                    ["dark", "Dark", "bg-slate-900 border"],
                    ["system", "System", "bg-gradient-to-r from-white to-slate-900 border"],
                  ] as const
                ).map(([value, label, preview]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setTheme(value)}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-xl border p-3 transition-all focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                      theme === value
                        ? "border-primary/60 bg-primary/5"
                        : "hover:bg-muted/60",
                    )}
                  >
                    <span className={cn("h-12 w-full rounded-lg", preview)} />
                    <span className="flex items-center gap-1 text-sm font-medium">
                      {label}
                      {theme === value ? <Check className="size-3.5 text-primary" /> : null}
                    </span>
                  </button>
                ))}
              </div>
              <SaveRow onSave={() => persist("Appearance updated.")} saving={saving} />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Notification rules</CardTitle>
              <CardDescription>What should CampaignX notify you about.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              {(
                [
                  ["emailDigest", "Daily email digest", "A summary of campaign activity every morning."],
                  ["leadAlerts", "New lead alerts", "Notify me when a lead enters a campaign."],
                  ["approvalPush", "Approval requests", "When something needs my sign-off."],
                  ["budgetWarnings", "Budget warnings", "Alerts at 80% and 100% utilization."],
                  ["weeklyReport", "Weekly report", "Auto-generate the Monday performance report."],
                ] as const
              ).map(([key, label, description]) => (
                <div key={key} className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium">{label}</p>
                    <p className="text-xs text-muted-foreground">{description}</p>
                  </div>
                  <Switch
                    checked={notifications[key]}
                    onCheckedChange={(checked) =>
                      setNotifications((current) => ({ ...current, [key]: checked }))
                    }
                  />
                </div>
              ))}
              <SaveRow onSave={() => persist()} saving={saving} />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security */}
        <TabsContent value="security" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Security</CardTitle>
              <CardDescription>Protect your workspace access.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium">Two-factor authentication</p>
                  <p className="text-xs text-muted-foreground">
                    Require a verification code at sign-in.
                  </p>
                </div>
                <Switch
                  checked={security.twoFactor}
                  onCheckedChange={(checked) =>
                    setSecurity((current) => ({ ...current, twoFactor: checked }))
                  }
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Session timeout</Label>
                  <Select
                    value={security.sessionTimeout}
                    onValueChange={(value) =>
                      setSecurity((current) => ({ ...current, sessionTimeout: value }))
                    }
                  >
                    <SelectTrigger className="w-full" aria-label="Session timeout">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 minutes</SelectItem>
                      <SelectItem value="60">1 hour</SelectItem>
                      <SelectItem value="240">4 hours</SelectItem>
                      <SelectItem value="1440">24 hours</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => toast.success("All other sessions have been signed out.")}
                  >
                    Sign out other sessions
                  </Button>
                </div>
              </div>
              <SaveRow onSave={() => persist()} saving={saving} />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Campaign defaults */}
        <TabsContent value="campaigns" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Campaign defaults</CardTitle>
              <CardDescription>Pre-filled values for every new campaign.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="default-budget">Default budget (USD)</Label>
                  <Input
                    id="default-budget"
                    type="number"
                    min={0}
                    value={campaignDefaults.budget}
                    onChange={(event) =>
                      setCampaignDefaults((current) => ({ ...current, budget: event.target.value }))
                    }
                  />
                </div>
                <div className="flex items-end gap-2">
                  <div className="flex-1 space-y-1.5">
                    <Label>Approval workflow</Label>
                    <div className="flex h-9 items-center justify-between rounded-md border px-3">
                      <span className="text-sm text-muted-foreground">
                        Require approval before launch
                      </span>
                      <Switch
                        checked={campaignDefaults.approvalRequired}
                        onCheckedChange={(checked) =>
                          setCampaignDefaults((current) => ({
                            ...current,
                            approvalRequired: checked,
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Default channels</Label>
                <div className="flex flex-wrap gap-2">
                  {CHANNELS.map((channel) => {
                    const active = campaignDefaults.channels.includes(channel);
                    return (
                      <button
                        key={channel}
                        type="button"
                        onClick={() =>
                          setCampaignDefaults((current) => ({
                            ...current,
                            channels: active
                              ? current.channels.filter((item) => item !== channel)
                              : [...current.channels, channel],
                          }))
                        }
                        className={cn(
                          "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                          active
                            ? "border-primary/40 bg-primary/10 text-primary"
                            : "text-muted-foreground hover:bg-muted",
                        )}
                      >
                        {channel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border px-3 py-2.5">
                <div>
                  <p className="text-sm font-medium">Auto-archive completed campaigns</p>
                  <p className="text-xs text-muted-foreground">
                    Archive campaigns 30 days after their end date.
                  </p>
                </div>
                <Switch
                  checked={campaignDefaults.autoArchive}
                  onCheckedChange={(checked) =>
                    setCampaignDefaults((current) => ({ ...current, autoArchive: checked }))
                  }
                />
              </div>

              <SaveRow onSave={() => persist()} saving={saving} />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integrations */}
        <TabsContent value="integrations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Integrations</CardTitle>
              <CardDescription>Connect CampaignX to the rest of your stack.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 pt-4">
              {INTEGRATIONS.map((item, index) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-4 rounded-lg border p-3"
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-sm font-medium">
                      {item.name}
                      {integrations[index] ? (
                        <Badge className="bg-success/10 text-success" variant="secondary">
                          Connected
                        </Badge>
                      ) : null}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{item.description}</p>
                  </div>
                  <Button
                    variant={integrations[index] ? "outline" : "default"}
                    size="sm"
                    onClick={() => {
                      setIntegrations((current) =>
                        current.map((value, i) => (i === index ? !value : value)),
                      );
                      toast.success(
                        integrations[index]
                          ? `${item.name} disconnected.`
                          : `${item.name} connected successfully.`,
                      );
                    }}
                  >
                    {integrations[index] ? "Disconnect" : "Connect"}
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Access control shortcuts */}
      <Card>
        <CardHeader>
          <CardTitle>Access control</CardTitle>
          <CardDescription>Manage people, roles and granular permissions.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2 pt-4">
          {[
            { label: "Users", href: "/users" },
            { label: "Roles", href: "/roles" },
            { label: "Permissions", href: "/permissions" },
            { label: "Audit Logs", href: "/audit-logs" },
          ].map((link) => (
            <Button key={link.href} variant="outline" size="sm" asChild>
              <Link href={link.href}>
                {link.label} <ArrowUpRight className="size-3.5" data-slot="icon" />
              </Link>
            </Button>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
