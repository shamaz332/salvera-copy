"use client";

import { useRef, useState } from "react";
import { useCookieConsent } from "@/context/CookieConsentContext";
import { cookieBannerText } from "@/lib/site";
import { useDialogA11y } from "@/components/useDialogA11y";

export function CookieConsent() {
  const {
    bannerOpen,
    preferencesOpen,
    preferences,
    acceptAll,
    rejectNonEssential,
    savePreferences,
    openPreferences,
    closePreferences,
  } = useCookieConsent();

  const [draft, setDraft] = useState(preferences);
  const panelRef = useRef<HTMLDivElement>(null);
  useDialogA11y(panelRef, preferencesOpen, closePreferences);

  if (!bannerOpen && !preferencesOpen) return null;

  return (
    <>
      {bannerOpen && !preferencesOpen && (
        <div className="fixed inset-x-0 bottom-0 z-[60] border-t border-gold/30 bg-surface px-6 py-6 shadow-[0_-8px_30px_rgba(0,0,0,0.4)] md:px-10">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
            <p className="max-w-2xl text-sm leading-relaxed text-muted">
              {cookieBannerText}
            </p>
            <div className="flex w-full flex-wrap items-center gap-3 md:w-auto">
              <button
                type="button"
                onClick={rejectNonEssential}
                className="border border-hairline px-5 py-2.5 text-xs tracking-wide-xl uppercase text-foreground/80 transition-colors hover:border-gold hover:text-gold"
              >
                Reject Non-Essential
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraft(preferences);
                  openPreferences();
                }}
                className="text-xs tracking-wide-xl uppercase text-muted underline underline-offset-4 hover:text-gold"
              >
                Cookie Settings
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className="border border-gold bg-gold px-5 py-2.5 text-xs tracking-wide-xl uppercase text-background transition-opacity hover:opacity-90"
              >
                Accept All
              </button>
            </div>
          </div>
        </div>
      )}

      {preferencesOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 px-6">
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Cookie preferences"
            className="w-full max-w-md bg-surface p-7"
          >
            <h2 className="font-serif text-lg tracking-wide-xl text-gold">
              COOKIE PREFERENCES
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Choose which non-essential cookies Salvéra may use. Essential
              cookies are always active as they are required for the site to
              function.
            </p>

            <div className="mt-6 space-y-4">
              <PreferenceRow
                label="Essential"
                description="Required for basket and security. Always on."
                checked
                disabled
              />
              <PreferenceRow
                label="Analytics"
                description="Helps us understand how visitors use the site."
                checked={draft.analytics}
                onChange={(v) => setDraft((d) => ({ ...d, analytics: v }))}
              />
              <PreferenceRow
                label="Marketing"
                description="Used to measure campaign performance."
                checked={draft.marketing}
                onChange={(v) => setDraft((d) => ({ ...d, marketing: v }))}
              />
            </div>

            <div className="mt-7 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={closePreferences}
                className="text-xs tracking-wide-xl uppercase text-muted hover:text-gold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => savePreferences(draft)}
                className="border border-gold bg-gold px-5 py-2.5 text-xs tracking-wide-xl uppercase text-background transition-opacity hover:opacity-90"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function PreferenceRow({
  label,
  description,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (value: boolean) => void;
}) {
  return (
    <label className="flex items-start justify-between gap-4">
      <span>
        <span className="block text-sm text-foreground">{label}</span>
        <span className="block text-xs text-muted">{description}</span>
      </span>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
        className="mt-1 h-4 w-4 accent-[#c6a76b] disabled:opacity-50"
      />
    </label>
  );
}
