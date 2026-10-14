"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Loader2, Mail } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "@/services/auth.service";
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from "@/validations/auth";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotPasswordValues) => {
    setFormError(null);
    try {
      await authService.forgotPassword(values.email);
      setSent(true);
    } catch {
      setFormError("We couldn't process that request. Try again in a moment.");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="rounded-2xl border bg-card p-6 shadow-card sm:p-8"
    >
      <h1 className="text-xl font-semibold tracking-tight">Forgot your password?</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Enter your work email and we&apos;ll send you a reset link.
      </p>

      {sent ? (
        <div className="mt-6 space-y-4">
          <Alert className="border-success/30 bg-success/10 text-success [&>svg]:text-success">
            <CheckCircle2 className="size-4" />
            <AlertDescription className="text-foreground">
              Check your inbox — we sent a reset link to{" "}
              <span className="font-medium">your email</span>. The link expires in 30
              minutes.
            </AlertDescription>
          </Alert>
          <div className="flex items-center justify-between">
            <Button asChild variant="ghost" size="sm">
              <Link href="/login">
                <ArrowLeft className="size-4" data-slot="icon" />
                Back to login
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href="/reset-password">Open reset page</Link>
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          {formError ? (
            <Alert variant="destructive">
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="forgot-email">Email</Label>
            <Input
              id="forgot-email"
              type="email"
              placeholder="you@company.com"
              {...register("email")}
            />
            {errors.email ? (
              <p role="alert" className="text-xs text-destructive">
                {errors.email.message}
              </p>
            ) : null}
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="size-4 animate-spin" data-slot="icon" />
            ) : (
              <Mail className="size-4" data-slot="icon" />
            )}
            Send reset link
          </Button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Remembered it?{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Back to login
        </Link>
      </p>
    </motion.div>
  );
}
