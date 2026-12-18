"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import {
  CONSENT_VERSION,
  PREF_KEYS,
  clearClientCaches,
  clearPreferenceStorage,
  enableClientCaching,
  getCacheStats,
  getConsentSnapshot,
  getServerConsentSnapshot,
  setPreference,
  subscribeConsent,
  writeConsent,
  type CacheStats,
  type ConsentPreferences,
} from "@/lib/consent";

interface ConsentContextValue {
  enabled: boolean;
  hydrated: boolean;
  consent: ConsentPreferences | null;
  isModalOpen: boolean;
  cacheStats: CacheStats;
  acceptAll: () => Promise<void>;
  declineOptional: () => Promise<void>;
  savePreferences: (options: { preferences: boolean; caching: boolean }) => Promise<void>;
  openPreferencesModal: () => void;
  closePreferencesModal: () => void;
  clearCacheNow: () => Promise<void>;
  refreshCacheStats: () => Promise<void>;
}

const DEFAULT_STATS: CacheStats = {
  supported: false,
  count: 0,
  swActive: false,
};

const emptySubscribe = () => () => {};
const ConsentContext = React.createContext<ConsentContextValue | null>(null);

export function ConsentProvider({
  enabled = true,
  children,
}: {
  enabled?: boolean;
  children: React.ReactNode;
}) {
  const { theme } = useTheme();
  const hydrated = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const storedConsent = React.useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    getServerConsentSnapshot
  );
  const consent = enabled ? storedConsent : null;

  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [cacheStats, setCacheStats] = React.useState<CacheStats>(DEFAULT_STATS);

  const refreshCacheStats = React.useCallback(async () => {
    const stats = await getCacheStats();
    setCacheStats(stats);
  }, []);

  const applyConsentEffects = React.useCallback(
    async (next: ConsentPreferences) => {
      if (!next.preferences) {
        clearPreferenceStorage();
      }
      if (next.caching) {
        await enableClientCaching();
      } else {
        await clearClientCaches();
      }
      await refreshCacheStats();
    },
    [refreshCacheStats]
  );

  // Synchronize external browser systems (SW/Cache API) with consent state
  React.useEffect(() => {
    if (!enabled || !hydrated) return;
    let cancelled = false;

    async function syncConsentState() {
      if (consent) {
        if (!consent.preferences) {
          clearPreferenceStorage();
        }
        if (consent.caching) {
          await enableClientCaching();
        } else {
          await clearClientCaches();
        }
      }
      const stats = await getCacheStats();
      if (!cancelled) {
        setCacheStats(stats);
      }
    }

    void syncConsentState();
    return () => {
      cancelled = true;
    };
  }, [enabled, hydrated, consent]);

  // Sync theme preference cookie when preferences consent is granted
  React.useEffect(() => {
    if (!enabled || !hydrated) return;
    if (consent?.preferences && theme) {
      setPreference(PREF_KEYS.theme, theme);
    }
  }, [enabled, hydrated, consent?.preferences, theme]);

  const commitConsent = React.useCallback(
    async (preferences: boolean, caching: boolean) => {
      const next: ConsentPreferences = {
        version: CONSENT_VERSION,
        essential: true,
        preferences,
        caching,
        updatedAt: new Date().toISOString(),
      };
      writeConsent(next);
      setIsModalOpen(false);
      await applyConsentEffects(next);
    },
    [applyConsentEffects]
  );

  const acceptAll = React.useCallback(async () => {
    await commitConsent(true, true);
  }, [commitConsent]);

  const declineOptional = React.useCallback(async () => {
    await commitConsent(false, false);
  }, [commitConsent]);

  const savePreferences = React.useCallback(
    async ({ preferences, caching }: { preferences: boolean; caching: boolean }) => {
      await commitConsent(preferences, caching);
    },
    [commitConsent]
  );

  const clearCacheNow = React.useCallback(async () => {
    await clearClientCaches();
    await refreshCacheStats();
  }, [refreshCacheStats]);

  const openPreferencesModal = React.useCallback(() => {
    void refreshCacheStats();
    setIsModalOpen(true);
  }, [refreshCacheStats]);

  const closePreferencesModal = React.useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const value = React.useMemo<ConsentContextValue>(
    () => ({
      enabled,
      hydrated,
      consent,
      isModalOpen,
      cacheStats,
      acceptAll,
      declineOptional,
      savePreferences,
      openPreferencesModal,
      closePreferencesModal,
      clearCacheNow,
      refreshCacheStats,
    }),
    [
      enabled,
      hydrated,
      consent,
      isModalOpen,
      cacheStats,
      acceptAll,
      declineOptional,
      savePreferences,
      openPreferencesModal,
      closePreferencesModal,
      clearCacheNow,
      refreshCacheStats,
    ]
  );

  return (
    <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>
  );
}

export function useConsent(): ConsentContextValue {
  const ctx = React.useContext(ConsentContext);
  if (!ctx) {
    return {
      enabled: false,
      hydrated: false,
      consent: null,
      isModalOpen: false,
      cacheStats: DEFAULT_STATS,
      acceptAll: async () => {},
      declineOptional: async () => {},
      savePreferences: async () => {},
      openPreferencesModal: () => {},
      closePreferencesModal: () => {},
      clearCacheNow: async () => {},
      refreshCacheStats: async () => {},
    };
  }
  return ctx;
}
