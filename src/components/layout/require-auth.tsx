"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { DashboardSkeleton } from "@/components/common/skeletons";
import { EmptyState } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { ShieldOff, UserX } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { permissionForPath } from "@/constants/routes";
import Link from "next/link";

/**
 * Client-side route guard:
 *  - auth still loading → skeletons (never flash another role's UI)
 *  - unauthenticated (401) → redirect to /login preserving destination
 *  - deactivated/suspended account → blocked state
 *  - missing permission (403) → Access Denied instead of the page
 *
 * Sidebar hiding is cosmetic; this is what blocks direct URL access.
 */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { status, user, can, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [status, pathname, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <DashboardSkeleton />
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") return null;

  const accountBlocked =
    user != null && user.status !== "active" && user.status !== "pending";

  if (accountBlocked) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24">
        <EmptyState
          icon={UserX}
          title="Your account is not active"
          description="This account has been deactivated or suspended. Contact a Super Admin to restore access."
          action={
            <Button variant="outline" size="sm" onClick={() => void logout()}>
              Sign out
            </Button>
          }
        />
      </div>
    );
  }

  const required = permissionForPath(pathname);
  const forbidden = required ? !can(required) : false;

  if (forbidden) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24">
        <EmptyState
          icon={ShieldOff}
          title="403 — Access denied"
          description={`You need the “${required}” permission to open this page. Ask a Super Admin to grant it, or head back to your dashboard.`}
          action={
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard">Back to Dashboard</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return <>{children}</>;
}
