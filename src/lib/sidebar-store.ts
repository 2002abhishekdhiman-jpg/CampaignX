"use client";

/**
 * Sidebar collapse state backed by localStorage and read through
 * useSyncExternalStore — SSR-safe (server always renders expanded).
 */

const KEY = "cx:sidebar-collapsed";

let collapsed = false;
let initialized = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function subscribeSidebar(callback: () => void): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

export function getSidebarSnapshot(): boolean {
  if (!initialized && typeof window !== "undefined") {
    collapsed = window.localStorage.getItem(KEY) === "1";
    initialized = true;
  }
  return collapsed;
}

export function getSidebarServerSnapshot(): boolean {
  return false;
}

export function toggleSidebar(): void {
  collapsed = !collapsed;
  initialized = true;
  try {
    window.localStorage.setItem(KEY, collapsed ? "1" : "0");
  } catch {
    /* storage unavailable — state still works for this session */
  }
  emit();
}
