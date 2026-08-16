"use client";

import { useCookieConsent } from "@/context/CookieConsentContext";

export function ManageCookiePreferencesButton() {
  const { openPreferences } = useCookieConsent();

  return (
    <button
      type="button"
      onClick={openPreferences}
      className="mt-3 text-sm text-gold underline underline-offset-4 hover:opacity-80"
    >
      Manage Cookie Preferences
    </button>
  );
}
