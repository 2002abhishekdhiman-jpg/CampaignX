"use client";

import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { SESSION_CHANGED_EVENT } from "@/lib/session";

/**
 * App-wide query defaults: data stays fresh for 5 minutes so moving between
 * /dashboard → /campaigns → /dashboard never refetches everything, while a
 * background refetch keeps things reasonably current.
 *
 * Security: every session change (login, logout, role/permission change)
 * clears the entire cache so no user can ever see another user's data.
 */
export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000,
            gcTime: 10 * 60 * 1000,
            refetchOnWindowFocus: false,
            refetchOnMount: false,
            retry: 1,
          },
          mutations: { retry: 0 },
        },
      }),
  );

  useEffect(() => {
    const onSessionChange = () => client.clear();
    window.addEventListener(SESSION_CHANGED_EVENT, onSessionChange);
    if (process.env.NODE_ENV !== "production") {
      (window as unknown as Record<string, unknown>).__cxQueryClient = client;
    }
    return () => window.removeEventListener(SESSION_CHANGED_EVENT, onSessionChange);
  }, [client]);

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
