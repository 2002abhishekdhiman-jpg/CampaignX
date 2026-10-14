/**
 * Thin API client for the future Laravel backend.
 * Never hardcode backend URLs in components — always go through here.
 *
 * When NEXT_PUBLIC_API_URL is unset the app runs against the local mock
 * dataset (see src/mocks) so the frontend is fully usable before the API
 * integration lands.
 */

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export const isMockMode = BASE_URL.length === 0;

const TOKEN_KEY = "campaignx.token";

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = getAuthToken();
  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
    credentials: "include",
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(
      (body as { message?: string } | null)?.message ??
        `Request failed with status ${response.status}`,
      response.status,
    );
  }

  return (await response.json()) as T;
}

/** Simulated latency for mock responses — keeps loading states honest. */
export function mockDelay(ms = 320): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
