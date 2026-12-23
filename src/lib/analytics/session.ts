/** The admin browser session, shared by the admin dashboards. Browser-only; no Astro. */

export const ADMIN_KEY = 'portfolio:admin';
export const ANALYTICS_KEY = 'portfolio:analytics';
const SESSION_DAYS = 14;

function read<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null') as T | null;
  } catch {
    return null;
  }
}

/** True while this browser is signed in to admin mode (14 days at most). */
export function isAdmin(now = Date.now()): boolean {
  const admin = read<{ since: number }>(ADMIN_KEY);
  return !!admin && now - admin.since < SESSION_DAYS * 86_400_000;
}

/** The read-only analytics API key unlocked at sign-in or pasted on a dashboard. */
export function analyticsKey(): string | undefined {
  return read<{ token?: string }>(ANALYTICS_KEY)?.token;
}

export function saveAnalyticsKey(token: string): void {
  localStorage.setItem(ANALYTICS_KEY, JSON.stringify({ token }));
}

export function forgetAnalyticsKey(): void {
  localStorage.removeItem(ANALYTICS_KEY);
}

/** sessionStorage cache with an expiry, for dashboard data. */
export const cache = {
  get<T>(key: string, minutes: number): T | null {
    try {
      const hit = JSON.parse(sessionStorage.getItem(key) || 'null') as { at: number; value: T } | null;
      return hit && Date.now() - hit.at < minutes * 60_000 ? hit.value : null;
    } catch {
      return null;
    }
  },
  set(key: string, value: unknown): void {
    try {
      sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), value }));
    } catch {
      /* full or blocked: just don't cache */
    }
  },
};
