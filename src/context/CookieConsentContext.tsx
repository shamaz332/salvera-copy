"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type CookiePreferences = {
  analytics: boolean;
  marketing: boolean;
};

type Consent = {
  decided: boolean;
  preferences: CookiePreferences;
};

type CookieConsentContextValue = Consent & {
  bannerOpen: boolean;
  preferencesOpen: boolean;
  acceptAll: () => void;
  rejectNonEssential: () => void;
  savePreferences: (prefs: CookiePreferences) => void;
  openPreferences: () => void;
  closePreferences: () => void;
};

const STORAGE_KEY = "salvera-cookie-consent";
const DEFAULT_PREFS: CookiePreferences = { analytics: false, marketing: false };

const CookieConsentContext = createContext<CookieConsentContextValue | null>(
  null
);

export function CookieConsentProvider({ children }: { children: ReactNode }) {
  const [decided, setDecided] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>(DEFAULT_PREFS);
  const [bannerOpen, setBannerOpen] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Consent;
        setDecided(parsed.decided);
        setPreferences(parsed.preferences);
        setBannerOpen(!parsed.decided);
      } else {
        setBannerOpen(true);
      }
    } catch {
      setBannerOpen(true);
    }
  }, []);

  const persist = (next: Consent) => {
    setDecided(next.decided);
    setPreferences(next.preferences);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const acceptAll = () => {
    persist({ decided: true, preferences: { analytics: true, marketing: true } });
    setBannerOpen(false);
    setPreferencesOpen(false);
  };

  const rejectNonEssential = () => {
    persist({ decided: true, preferences: DEFAULT_PREFS });
    setBannerOpen(false);
    setPreferencesOpen(false);
  };

  const savePreferences = (prefs: CookiePreferences) => {
    persist({ decided: true, preferences: prefs });
    setBannerOpen(false);
    setPreferencesOpen(false);
  };

  const openPreferences = useCallback(() => setPreferencesOpen(true), []);
  const closePreferences = useCallback(() => setPreferencesOpen(false), []);

  return (
    <CookieConsentContext.Provider
      value={{
        decided,
        preferences,
        bannerOpen,
        preferencesOpen,
        acceptAll,
        rejectNonEssential,
        savePreferences,
        openPreferences,
        closePreferences,
      }}
    >
      {children}
    </CookieConsentContext.Provider>
  );
}

export function useCookieConsent() {
  const ctx = useContext(CookieConsentContext);
  if (!ctx)
    throw new Error(
      "useCookieConsent must be used within a CookieConsentProvider"
    );
  return ctx;
}
