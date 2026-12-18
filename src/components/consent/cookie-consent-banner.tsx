"use client";

import * as React from "react";
import {
  Cookie,
  Database,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { useConsent } from "@/components/consent/consent-provider";
import type { CacheStats, ConsentPreferences } from "@/lib/consent";

interface ToggleRowProps {
  id: string;
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  badge?: string;
  onChange?: (checked: boolean) => void;
  extra?: React.ReactNode;
}

function ConsentToggleRow({
  id,
  title,
  description,
  checked,
  disabled = false,
  badge,
  onChange,
  extra,
}: ToggleRowProps) {
  return (
    <div className="rounded-xl border border-border bg-surface-2/40 p-4 space-y-2">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <label htmlFor={id} className="text-sm font-semibold text-text">
              {title}
            </label>
            {badge && (
              <span className="rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider font-semibold text-accent">
                {badge}
              </span>
            )}
          </div>
          <p className="text-xs text-muted leading-relaxed">{description}</p>
        </div>

        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={checked}
          disabled={disabled}
          onClick={() => onChange?.(!checked)}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
            disabled
              ? "cursor-not-allowed border-accent/40 bg-accent/30 opacity-80"
              : checked
              ? "cursor-pointer border-accent bg-accent"
              : "cursor-pointer border-border bg-surface"
          }`}
        >
          <span className="sr-only">Toggle {title}</span>
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
              checked ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
      </div>
      {extra}
    </div>
  );
}

interface ConsentPreferencesModalProps {
  consent: ConsentPreferences | null;
  cacheStats: CacheStats;
  onClose: () => void;
  onDecline: () => Promise<void>;
  onSave: (options: { preferences: boolean; caching: boolean }) => Promise<void>;
  onAcceptAll: () => Promise<void>;
  onClearCache: () => Promise<void>;
}

function ConsentPreferencesModal({
  consent,
  cacheStats,
  onClose,
  onDecline,
  onSave,
  onAcceptAll,
  onClearCache,
}: ConsentPreferencesModalProps) {
  const [prefToggle, setPrefToggle] = React.useState(consent?.preferences ?? true);
  const [cacheToggle, setCacheToggle] = React.useState(consent?.caching ?? true);
  const [isClearing, setIsClearing] = React.useState(false);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleClearCache = async () => {
    setIsClearing(true);
    try {
      await onClearCache();
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 print:hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="consent-dialog-title"
        className="w-full max-w-lg rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent/30 bg-accent/10 text-accent">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="consent-dialog-title"
                className="text-base font-bold text-text leading-tight"
              >
                Privacy, Cookies &amp; Caching
              </h2>
              <p className="text-[11px] font-mono text-muted">
                Manage first-party storage and local page caching
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close privacy preferences"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted hover:text-text hover:bg-surface-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Categories */}
        <div className="p-5 space-y-3 max-h-[70vh] overflow-y-auto">
          <ConsentToggleRow
            id="consent-essential"
            title="Essential Storage"
            description="Stores only your consent choice so you aren't prompted on every visit. Contains no personal data or tracking identifiers."
            checked={true}
            disabled={true}
            badge="Always active"
          />

          <ConsentToggleRow
            id="consent-preferences"
            title="UI Preferences & Filters"
            description="Saves your selected color theme, project tech/status filters, and blog category/tag filters across visits using first-party cookies."
            checked={prefToggle}
            onChange={setPrefToggle}
          />

          <ConsentToggleRow
            id="consent-caching"
            title="Performance & Offline Cache"
            description="Caches visited pages and static assets locally using the Browser Cache API and Service Worker for faster navigation and offline resilience."
            checked={cacheToggle}
            onChange={setCacheToggle}
            extra={
              <div className="mt-2 pt-2 border-t border-border/60 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Database className="h-3.5 w-3.5 text-accent" />
                  {cacheStats.supported
                    ? `${cacheStats.count} cached ${
                        cacheStats.count === 1 ? "entry" : "entries"
                      }${cacheStats.swActive ? " • SW active" : ""}`
                    : "Cache API unavailable in this browser"}
                </span>
                {cacheStats.count > 0 && (
                  <button
                    type="button"
                    disabled={isClearing}
                    onClick={() => void handleClearCache()}
                    className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2 py-1 text-[11px] text-text hover:border-accent hover:text-accent transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>{isClearing ? "Clearing..." : "Clear cache"}</span>
                  </button>
                )}
              </div>
            }
          />
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface-2/30 px-5 py-3.5">
          <button
            type="button"
            onClick={() => void onDecline()}
            className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted hover:text-text hover:bg-surface-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Essential only
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                void onSave({
                  preferences: prefToggle,
                  caching: cacheToggle,
                })
              }
              className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text hover:border-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Save preferences
            </button>
            <button
              type="button"
              onClick={() => void onAcceptAll()}
              className="rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-accent-contrast hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Accept all
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CookieConsentBanner() {
  const {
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
  } = useConsent();

  if (!enabled || !hydrated) return null;

  const showBanner = consent === null && !isModalOpen;

  return (
    <>
      {showBanner && (
        <aside
          aria-label="Cookie and caching consent"
          className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-full sm:max-w-md z-50 rounded-2xl border border-border bg-surface/95 backdrop-blur-md p-4 shadow-xl transition-all print:hidden"
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-accent/10 text-accent">
              <Cookie className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-text">
                  Cookies &amp; Local Caching
                </p>
                <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 text-[10px] font-mono text-muted">
                  <ShieldCheck className="h-3 w-3 text-accent" />
                  Zero tracking
                </span>
              </div>
              <p className="text-xs text-muted leading-relaxed">
                This site uses no ad or analytics trackers. With your consent,
                first-party cookies save your theme &amp; filter preferences, and
                browser caching speeds up repeat visits.
              </p>
              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={openPreferencesModal}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-muted hover:text-text hover:bg-surface-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>Customize</span>
                </button>
                <button
                  type="button"
                  onClick={() => void declineOptional()}
                  className="rounded-lg border border-border bg-surface-2/60 px-3 py-1.5 text-xs font-medium text-text hover:bg-surface-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  Essential only
                </button>
                <button
                  type="button"
                  onClick={() => void acceptAll()}
                  className="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-accent-contrast hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  Accept all
                </button>
              </div>
            </div>
          </div>
        </aside>
      )}

      {isModalOpen && (
        <ConsentPreferencesModal
          consent={consent}
          cacheStats={cacheStats}
          onClose={closePreferencesModal}
          onDecline={declineOptional}
          onSave={savePreferences}
          onAcceptAll={acceptAll}
          onClearCache={clearCacheNow}
        />
      )}
    </>
  );
}
