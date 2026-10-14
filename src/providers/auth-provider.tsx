"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { authService, type LoginInput } from "@/services/auth.service";
import {
  getServerSessionSnapshot,
  getSessionSnapshot,
  subscribeSession,
  writeSession,
} from "@/lib/session";
import { effectivePermissionSet } from "@/lib/permissions";
import type { Permission, User } from "@/types";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface AuthContextValue {
  user: User | null;
  status: AuthStatus;
  login: (input: LoginInput) => Promise<User>;
  logout: () => Promise<void>;
  /** Effective permission check (role permissions + user overrides). */
  can: (permission: Permission) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const session = useSyncExternalStore(
    subscribeSession,
    getSessionSnapshot,
    getServerSessionSnapshot,
  );

  const login = useCallback(async (input: LoginInput) => {
    const result = await authService.login(input);
    writeSession(result);
    return result.user;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    writeSession(null);
  }, []);

  const user = session?.user ?? null;

  // One Set per session — `can()` is called dozens of times per render.
  const permissions = useMemo(
    () => effectivePermissionSet(user),
    [user],
  );

  const can = useCallback(
    (permission: Permission) => permissions.has(permission),
    [permissions],
  );

  const status: AuthStatus =
    session === undefined ? "loading" : session ? "authenticated" : "unauthenticated";

  const value = useMemo(
    () => ({ user, status, login, logout, can }),
    [user, status, login, logout, can],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return context;
}
