"use client";

import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "./auth-provider";
import { QueryProvider } from "./query-provider";
import { ThemeProvider } from "./theme-provider";

/**
 * Dev-only authorization probe so the role test matrix can assert that the
 * *service layer* (not just the UI) rejects unauthorized calls.
 * Never exposed in production builds.
 */
function useDevAuthzProbe() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    void import("@/services/guards").then((guards) => {
      void import("@/lib/session").then((session) => {
        (window as unknown as Record<string, unknown>).__cxAssert =
          guards.requirePermission;
        (window as unknown as Record<string, unknown>).__cxUser =
          session.getSessionUser;
        void import("@/services/user.service").then((users) => {
          (window as unknown as Record<string, unknown>).__cxUserService =
            users.userService;
        });
      });
    });
  }, []);
}

/** All client-side providers stacked once at the root. */
export function AppProviders({ children }: { children: React.ReactNode }) {
  useDevAuthzProbe();
  return (
    <ThemeProvider>
      <QueryProvider>
        <AuthProvider>
          <MotionConfig reducedMotion="user" transition={{ duration: 0.2 }}>
            <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
            <Toaster position="top-right" richColors closeButton />
          </MotionConfig>
        </AuthProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}
