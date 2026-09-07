"use client";

import { useState } from "react";

// The route transition (see PageTransition/AnimatePresence in the root layout)
// can remount a freshly-navigated-to page shortly after it first paints — e.g.
// right after signing out and landing on /login. An uncontrolled input, or even
// a plain useState one, loses whatever was already typed (or autofilled) in that
// window because the remount tears down and recreates the component instance.
// Backing the value with sessionStorage survives that remount since it lives
// outside React's tree. Only email is persisted this way — passwords are kept
// as plain component state since they shouldn't sit in Web Storage.
export function usePersistedEmailField(storageKey: string) {
  const [email, setEmailState] = useState(() => {
    if (typeof window === "undefined") return "";
    try {
      return window.sessionStorage.getItem(storageKey) ?? "";
    } catch {
      return "";
    }
  });

  function setEmail(value: string) {
    setEmailState(value);
    try {
      window.sessionStorage.setItem(storageKey, value);
    } catch {
      // ignore storage unavailable (private mode, quota, etc.)
    }
  }

  function clearEmail() {
    try {
      window.sessionStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
  }

  return [email, setEmail, clearEmail] as const;
}
