"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Camera, KeyRound, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "@/components/common/page-header";
import { ROLE_LABELS } from "@/constants/permissions";
import { useAuth } from "@/providers/auth-provider";

const profileSchema = z.object({
  name: z.string().min(2, "Full name is required."),
  email: z.string().email("Enter a valid email address."),
  phone: z.string().min(7, "Enter a valid phone number."),
  title: z.string().min(2, "Job title is required."),
  location: z.string().min(2, "Location is required."),
});

type ProfileValues = z.infer<typeof profileSchema>;

const passwordSchema = z
  .object({
    current: z.string().min(6, "Enter your current password."),
    next: z.string().min(8, "New password must be at least 8 characters."),
    confirm: z.string().min(8, "Confirm your new password."),
  })
  .refine((data) => data.next === data.confirm, {
    message: "Passwords do not match.",
    path: ["confirm"],
  });

type PasswordValues = z.infer<typeof passwordSchema>;

export function ProfilePage() {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState({
    campaignUpdates: true,
    leadAlerts: true,
    weeklyDigest: false,
    approvals: true,
    productNews: false,
  });

  const profileForm = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
      title: user?.title ?? "",
      location: user?.location ?? "",
    },
  });

  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { current: "", next: "", confirm: "" },
  });

  const {
    register: registerProfile,
    handleSubmit: submitProfile,
    formState: { errors: profileErrors, isSubmitting: savingProfile },
  } = profileForm;

  const {
    register: registerPassword,
    handleSubmit: submitPassword,
    reset: resetPassword,
    formState: { errors: passwordErrors, isSubmitting: savingPassword },
  } = passwordForm;

  const onProfile = async (values: ProfileValues) => {
    void values;
    toast.success("Profile updated successfully.");
  };

  const onPassword = async (values: PasswordValues) => {
    void values;
    toast.success("Password changed successfully.");
    resetPassword();
  };

  const profileFieldError = (name: keyof ProfileValues) =>
    profileErrors[name] ? (
      <p role="alert" className="text-xs text-destructive">
        {profileErrors[name]?.message}
      </p>
    ) : null;

  const passwordFieldError = (name: keyof PasswordValues) =>
    passwordErrors[name] ? (
      <p role="alert" className="text-xs text-destructive">
        {passwordErrors[name]?.message}
      </p>
    ) : null;

  return (
    <div className="space-y-5">
      <PageHeader title="Profile" description="Manage your personal information and preferences." />

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Identity card */}
        <Card className="h-fit">
          <CardContent className="space-y-4 pt-4 text-center">
            <div className="relative mx-auto w-fit">
              <span
                className={`flex size-20 items-center justify-center rounded-full text-2xl font-semibold ${user?.color ?? "bg-blue-100 text-blue-700"}`}
              >
                {user?.initials ?? "CX"}
              </span>
              <button
                type="button"
                aria-label="Change avatar"
                onClick={() => toast.success("Avatar upload connects to the API — demo mode.")}
                className="absolute -right-1 -bottom-1 flex size-7 items-center justify-center rounded-full border bg-card text-muted-foreground shadow-sm transition-colors hover:text-primary"
              >
                <Camera className="size-3.5" />
              </button>
            </div>
            <div>
              <p className="text-base font-semibold">{user?.name}</p>
              <p className="text-sm text-muted-foreground">{user?.title}</p>
            </div>
            <div className="flex flex-wrap justify-center gap-1.5">
              <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                {user ? ROLE_LABELS[user.role] : ""}
              </span>
              <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                {user?.location}
              </span>
            </div>
            <div className="space-y-1 border-t pt-3 text-left text-xs text-muted-foreground">
              <p className="flex justify-between">
                <span>Email</span>
                <span className="font-medium text-foreground">{user?.email}</span>
              </p>
              <p className="flex justify-between">
                <span>Phone</span>
                <span className="font-medium text-foreground">{user?.phone ?? "—"}</span>
              </p>
              <p className="flex justify-between">
                <span>Last active</span>
                <span className="font-medium text-foreground">{user?.lastActive}</span>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Profile information */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Profile information</CardTitle>
            <CardDescription>How your teammates see you across CampaignX.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submitProfile(onProfile)} className="space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="profile-name">Full name</Label>
                  <Input id="profile-name" {...registerProfile("name")} />
                  {profileFieldError("name")}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="profile-email">Email</Label>
                  <Input id="profile-email" type="email" {...registerProfile("email")} />
                  {profileFieldError("email")}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="profile-phone">Phone</Label>
                  <Input id="profile-phone" {...registerProfile("phone")} />
                  {profileFieldError("phone")}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="profile-title">Job title</Label>
                  <Input id="profile-title" {...registerProfile("title")} />
                  {profileFieldError("title")}
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="profile-location">Location</Label>
                  <Input id="profile-location" {...registerProfile("location")} />
                  {profileFieldError("location")}
                </div>
              </div>
              <div className="flex justify-end">
                <Button type="submit" disabled={savingProfile}>
                  {savingProfile ? (
                    <Loader2 className="size-4 animate-spin" data-slot="icon" />
                  ) : (
                    <Save className="size-4" data-slot="icon" />
                  )}
                  Save changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Password */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Change password</CardTitle>
            <CardDescription>Use at least 8 characters with a mix of letters and numbers.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submitPassword(onPassword)} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="password-current">Current password</Label>
                <Input id="password-current" type="password" {...registerPassword("current")} />
                {passwordFieldError("current")}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="password-next">New password</Label>
                  <Input id="password-next" type="password" {...registerPassword("next")} />
                  {passwordFieldError("next")}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="password-confirm">Confirm new password</Label>
                  <Input id="password-confirm" type="password" {...registerPassword("confirm")} />
                  {passwordFieldError("confirm")}
                </div>
              </div>
              <div className="flex justify-end">
                <Button type="submit" disabled={savingPassword}>
                  {savingPassword ? (
                    <Loader2 className="size-4 animate-spin" data-slot="icon" />
                  ) : (
                    <KeyRound className="size-4" data-slot="icon" />
                  )}
                  Update password
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Preferences */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Notification preferences</CardTitle>
            <CardDescription>Choose what lands in your inbox.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            {(
              [
                ["campaignUpdates", "Campaign updates"],
                ["leadAlerts", "New lead alerts"],
                ["weeklyDigest", "Weekly digest"],
                ["approvals", "Approval requests"],
                ["productNews", "Product news"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex cursor-pointer items-center justify-between gap-3">
                <span className="text-sm">{label}</span>
                <Switch
                  checked={preferences[key]}
                  onCheckedChange={(checked) => {
                    setPreferences((current) => ({ ...current, [key]: checked }));
                    toast.success(`${label} ${checked ? "enabled" : "disabled"}.`);
                  }}
                />
              </label>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
