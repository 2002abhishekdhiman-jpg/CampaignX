/**
 * Session store — the single source of truth for "who is signed in".
 *
 * Kept outside React so the service layer (the stand-in for backend
 * authorization) can read the current user without hooking into a component
 * tree. The auth provider subscribes to the same store.
 */
import { isMockMode, setAuthToken } from "@/lib/api/client";
import { USERS } from "@/mocks";
import type { User } from "@/types";

export interface Session {
  user: User;
  token: string;
}

/** Broadcast whenever the signed-in user (or their identity) changes. */
export const SESSION_CHANGED_EVENT = "cx:session-changed";

const SESSION_KEY = "campaignx.session";

let cached: Session | null | undefined; // undefined = not read yet
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(SESSION_CHANGED_EVENT));
  }
}

export function subscribeSession(callback: () => void): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function readFromStorage(): Session | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

/** Client snapshot — lazily rehydrates the persisted session. */
export function getSessionSnapshot(): Session | null {
  if (cached === undefined) cached = readFromStorage();
  if (cached) {
    // Mock mode: the user table is the source of truth, so role / status /
    // permission changes take effect immediately on reload too.
    if (isMockMode) {
      const live = USERS.find((entry) => entry.id === cached?.user.id);
      if (live && live !== cached.user) cached = { ...cached, user: live };
    }
    return cached;
  }
  return cached;
}

/**
 * Server snapshot — `undefined` means "unknown until hydration" so guards
 * show a loading state instead of flashing a redirect.
 */
export function getServerSessionSnapshot(): undefined {
  return undefined;
}

export function writeSession(next: Session | null): void {
  cached = next;
  if (typeof window !== "undefined") {
    if (next) window.localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    else window.localStorage.removeItem(SESSION_KEY);
  }
  setAuthToken(next?.token ?? null);
  emit();
}

/** Current signed-in user, if any (used by service-layer authorization). */
export function getSessionUser(): User | null {
  return getSessionSnapshot()?.user ?? null;
}

/** Test/development helper — replaces the session without going through login. */
export function patchSessionUser(user: User): void {
  const session = getSessionSnapshot();
  if (session) writeSession({ ...session, user });
}
