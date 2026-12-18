"use client";

import { Cookie } from "lucide-react";
import { useConsent } from "@/components/consent/consent-provider";

export function ConsentSettingsTrigger({
  className = "",
}: {
  className?: string;
}) {
  const { enabled, consent, openPreferencesModal } = useConsent();

  if (!enabled) return null;

  return (
    <button
      type="button"
      onClick={openPreferencesModal}
      className={`inline-flex items-center gap-1.5 text-xs text-muted hover:text-accent transition-colors underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded ${className}`}
      aria-label="Manage cookie and caching preferences"
    >
      <Cookie className="h-3.5 w-3.5" />
      <span>
        Cookie &amp; Cache Settings
        {consent?.caching ? " (Cached)" : ""}
      </span>
    </button>
  );
}
