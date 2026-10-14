import { apiFetch, isMockMode, mockDelay, setAuthToken } from "@/lib/api/client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import { CURRENT_USER, USERS } from "@/mocks";
import type { RoleKey, User } from "@/types";

export interface LoginInput {
  email: string;
  password: string;
  remember?: boolean;
}

export interface AuthSession {
  user: User;
  token: string;
}

export const authService = {
  async login(input: LoginInput): Promise<AuthSession> {
    if (isMockMode) {
      await mockDelay(650);
      const matched =
        USERS.find((u) => u.email.toLowerCase() === input.email.toLowerCase()) ??
        CURRENT_USER;
      // Inactive / suspended accounts cannot establish a session.
      if (matched.status === "inactive" || matched.status === "suspended") {
        throw new Error("This account is deactivated or suspended.");
      }
      const session: AuthSession = { user: matched, token: `mock.${matched.id}` };
      setAuthToken(session.token);
      return session;
    }
    const res = await apiFetch<AuthSession>(ENDPOINTS.auth.login, {
      method: "POST",
      body: JSON.stringify(input),
    });
    setAuthToken(res.token);
    return res;
  },

  async logout(): Promise<void> {
    if (isMockMode) {
      setAuthToken(null);
      return;
    }
    await apiFetch(ENDPOINTS.auth.logout, { method: "POST" });
    setAuthToken(null);
  },

  async me(): Promise<User> {
    if (isMockMode) {
      await mockDelay(150);
      return CURRENT_USER;
    }
    const res = await apiFetch<{ data: User }>(ENDPOINTS.auth.me);
    return res.data;
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    if (isMockMode) {
      await mockDelay(600);
      return { message: `Password reset link sent to ${email}.` };
    }
    return apiFetch(ENDPOINTS.auth.forgotPassword, {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },
};

/** Demo helper used by the login screen to prefill the active session role. */
export function roleForEmail(email: string): RoleKey {
  return USERS.find((u) => u.email.toLowerCase() === email.toLowerCase())?.role ?? "admin";
}
