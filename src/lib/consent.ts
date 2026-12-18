export interface ConsentPreferences {
  version: number;
  essential: true;
  preferences: boolean;
  caching: boolean;
  updatedAt: string;
}

export interface CacheStats {
  supported: boolean;
  count: number;
  swActive: boolean;
}

export const CONSENT_VERSION = 1;
export const CONSENT_COOKIE_NAME = "portfolio_consent";
export const CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 180; // 180 days
export const CACHE_PREFIX = "portfolio-cache-";
export const CACHE_NAME = `${CACHE_PREFIX}v1`;

export const PREF_KEYS = {
  theme: "portfolio_theme",
  projectsFilter: "portfolio_projects_filter",
  blogFilter: "portfolio_blog_filter",
  ridesChecklistFilter: "portfolio_rides_checklist_filter",
} as const;

const CACHE_WARMUP_ROUTES = ["/", "/projects", "/blog", "/rides", "/rides/checklist", "/icon.svg"];

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

export function readCookie(name: string): string | null {
  if (!isBrowser()) return null;
  try {
    const encodedName = `${encodeURIComponent(name)}=`;
    const parts = document.cookie.split("; ");
    for (const part of parts) {
      if (part.startsWith(encodedName)) {
        return decodeURIComponent(part.slice(encodedName.length));
      }
    }
  } catch {
    // Ignore malformed cookie strings
  }
  return null;
}

export function writeCookie(
  name: string,
  value: string,
  maxAgeSeconds = CONSENT_MAX_AGE_SECONDS
): void {
  if (!isBrowser()) return;
  try {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(
      value
    )}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secure}`;
  } catch {
    // Ignore storage failures in restricted contexts
  }
}

export function removeCookie(name: string): void {
  if (!isBrowser()) return;
  try {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${encodeURIComponent(name)}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
  } catch {
    // Ignore storage failures
  }
}

function parseConsent(raw: string | null): ConsentPreferences | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ConsentPreferences>;
    if (
      parsed &&
      parsed.version === CONSENT_VERSION &&
      parsed.essential === true &&
      typeof parsed.preferences === "boolean" &&
      typeof parsed.caching === "boolean"
    ) {
      return {
        version: CONSENT_VERSION,
        essential: true,
        preferences: parsed.preferences,
        caching: parsed.caching,
        updatedAt:
          typeof parsed.updatedAt === "string"
            ? parsed.updatedAt
            : new Date().toISOString(),
      };
    }
  } catch {
    // Ignore invalid JSON
  }
  return null;
}

let cachedConsentRaw: string | null | undefined = undefined;
let cachedConsentObj: ConsentPreferences | null = null;
const consentListeners = new Set<() => void>();

function notifyConsentListeners(): void {
  consentListeners.forEach((listener) => listener());
}

export function subscribeConsent(listener: () => void): () => void {
  consentListeners.add(listener);
  if (isBrowser()) {
    const onStorage = (e: StorageEvent) => {
      if (e.key === CONSENT_COOKIE_NAME) {
        cachedConsentRaw = undefined;
        listener();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      consentListeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }
  return () => {
    consentListeners.delete(listener);
  };
}

export function getConsentSnapshot(): ConsentPreferences | null {
  if (!isBrowser()) return null;
  const cookieRaw = readCookie(CONSENT_COOKIE_NAME);
  let raw = cookieRaw;
  if (!raw) {
    try {
      raw = window.localStorage.getItem(CONSENT_COOKIE_NAME);
    } catch {
      raw = null;
    }
  }
  if (raw === cachedConsentRaw) {
    return cachedConsentObj;
  }
  cachedConsentRaw = raw;
  cachedConsentObj = parseConsent(raw);
  return cachedConsentObj;
}

export function getServerConsentSnapshot(): ConsentPreferences | null {
  return null;
}

export function readConsent(): ConsentPreferences | null {
  return getConsentSnapshot();
}

export function writeConsent(prefs: ConsentPreferences): void {
  if (!isBrowser()) return;
  const serialized = JSON.stringify(prefs);
  writeCookie(CONSENT_COOKIE_NAME, serialized, CONSENT_MAX_AGE_SECONDS);
  try {
    window.localStorage.setItem(CONSENT_COOKIE_NAME, serialized);
  } catch {
    // Ignore localStorage quota/security errors
  }
  cachedConsentRaw = serialized;
  cachedConsentObj = prefs;
  notifyConsentListeners();
}

export function getPreference<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  const consent = readConsent();
  if (!consent?.preferences) return fallback;

  const cookieVal = readCookie(key);
  if (cookieVal !== null) {
    try {
      return JSON.parse(cookieVal) as T;
    } catch {
      return cookieVal as unknown as T;
    }
  }

  try {
    const stored = window.localStorage.getItem(key);
    if (stored !== null) {
      return JSON.parse(stored) as T;
    }
  } catch {
    // Ignore storage errors
  }

  return fallback;
}

export function setPreference<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  const consent = readConsent();
  if (!consent?.preferences) return;

  const serialized = JSON.stringify(value);
  writeCookie(key, serialized, CONSENT_MAX_AGE_SECONDS);
  try {
    window.localStorage.setItem(key, serialized);
  } catch {
    // Ignore storage errors
  }
}

export function clearPreferenceStorage(): void {
  if (!isBrowser()) return;
  Object.values(PREF_KEYS).forEach((key) => {
    removeCookie(key);
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  });
}

export async function enableClientCaching(): Promise<void> {
  if (!isBrowser()) return;

  if ("serviceWorker" in navigator) {
    try {
      const registration = await navigator.serviceWorker.register("/sw.js", {
        scope: "/",
      });
      await registration.update().catch(() => undefined);
    } catch {
      // Service worker registration may fail on unsupported or non-secure origins
    }
  }

  if ("caches" in window) {
    try {
      const cache = await window.caches.open(CACHE_NAME);
      await Promise.allSettled(
        CACHE_WARMUP_ROUTES.map(async (route) => {
          const existing = await cache.match(route);
          if (!existing) {
            const response = await fetch(route, { credentials: "same-origin" });
            if (response.ok && response.type === "basic") {
              await cache.put(route, response);
            }
          }
        })
      );
    } catch {
      // Ignore cache warmup failures (e.g. offline)
    }
  }
}

export async function clearClientCaches(): Promise<void> {
  if (!isBrowser()) return;

  if ("caches" in window) {
    try {
      const keys = await window.caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX))
          .map((key) => window.caches.delete(key))
      );
    } catch {
      // Ignore Cache API errors
    }
  }

  if ("serviceWorker" in navigator) {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        registrations
          .filter((reg) => reg.active?.scriptURL.endsWith("/sw.js"))
          .map(async (reg) => {
            reg.active?.postMessage({ type: "CLEAR_CACHE" });
            await reg.unregister();
          })
      );
    } catch {
      // Ignore Service Worker cleanup errors
    }
  }
}

export async function getCacheStats(): Promise<CacheStats> {
  if (!isBrowser()) {
    return { supported: false, count: 0, swActive: false };
  }

  const cacheSupported = "caches" in window;
  let count = 0;

  if (cacheSupported) {
    try {
      const keys = await window.caches.keys();
      const targetKeys = keys.filter((k) => k.startsWith(CACHE_PREFIX));
      const counts = await Promise.all(
        targetKeys.map(async (k) => {
          const c = await window.caches.open(k);
          const entries = await c.keys();
          return entries.length;
        })
      );
      count = counts.reduce((sum, n) => sum + n, 0);
    } catch {
      count = 0;
    }
  }

  let swActive = false;
  if ("serviceWorker" in navigator) {
    try {
      const regs = await navigator.serviceWorker.getRegistrations();
      swActive = regs.some(
        (reg) => reg.active?.scriptURL.endsWith("/sw.js") ?? false
      );
    } catch {
      swActive = false;
    }
  }

  return {
    supported: cacheSupported,
    count,
    swActive,
  };
}
