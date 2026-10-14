"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CampaignXLogo } from "@/components/branding/campaignx-logo";
import { ROLE_LABELS } from "@/constants/permissions";
import { useAuth } from "@/providers/auth-provider";
import { loginSchema, type LoginValues } from "@/validations/auth";

const DEMO_ACCOUNTS = [
  { role: "super-admin", email: "hannah@campaignx.io" },
  { role: "admin", email: "abhishek@campaignx.io" },
  { role: "campaign-manager", email: "priya@campaignx.io" },
  { role: "marketing-manager", email: "marcus@campaignx.io" },
  { role: "team-member", email: "sofia@campaignx.io" },
  { role: "viewer", email: "leo@campaignx.io" },
] as const;

export default function LoginPage() {
  const router = useRouter();
  const { login, status } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: true },
  });

  // Already signed in → straight to the dashboard.
  useEffect(() => {
    if (status === "authenticated") router.replace("/dashboard");
  }, [status, router]);

  const onSubmit = async (values: LoginValues) => {
    setFormError(null);
    try {
      await login(values);
      const next =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("next")
          : null;
      router.replace(next && next.startsWith("/") ? next : "/dashboard");
    } catch {
      setFormError("We couldn't sign you in. Check your credentials and try again.");
    }
  };

  const fieldError = (name: keyof LoginValues) =>
    errors[name] ? (
      <p role="alert" className="text-xs text-destructive">
        {errors[name]?.message}
      </p>
    ) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="rounded-2xl border bg-card p-6 shadow-card sm:p-8"
    >
      <div className="mb-6">
        {/* Full brand lockup on compact screens (desktop: brand panel) */}
        <div className="mb-5 lg:hidden">
          <CampaignXLogo size={44} showTagline />
        </div>
        <h1 className="text-xl font-semibold tracking-tight">Welcome back</h1>
        <p className="text-sm text-muted-foreground">
          Sign in to your CampaignX workspace.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {formError ? (
          <Alert variant="destructive">
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        ) : null}

        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            {...register("email")}
          />
          {fieldError("email")}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              className="pr-10"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {fieldError("password")}
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 text-sm">
          <Checkbox
            id="remember"
            defaultChecked
            onCheckedChange={(checked) =>
              setValue("remember", checked === true, { shouldValidate: true })
            }
          />
          Remember me
        </label>

        <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" data-slot="icon" />
          ) : (
            <LogIn className="size-4" data-slot="icon" />
          )}
          Login
        </Button>
      </form>

      <div className="mt-6 rounded-xl border bg-muted/40 p-3">
        <p className="text-xs font-medium text-foreground">Demo workspaces</p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          Pick a role to prefill the email — any password of 6+ characters works.
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.role}
              type="button"
              onClick={() => {
                setValue("email", account.email, { shouldValidate: true });
                setValue("password", "campaignx", { shouldValidate: true });
              }}
              className="rounded-full border bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              {ROLE_LABELS[account.role]}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-5 text-center text-xs text-muted-foreground">
        Need an account?{" "}
        <Link href="/forgot-password" className="font-medium text-primary hover:underline">
          Request access
        </Link>
      </p>
    </motion.div>
  );
}
