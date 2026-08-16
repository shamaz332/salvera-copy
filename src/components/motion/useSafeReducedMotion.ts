"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

/**
 * `useReducedMotion` reads `window.matchMedia` synchronously in the browser,
 * which differs from the server's default and causes a hydration mismatch
 * for any component that branches its render output on the result. This
 * always matches the server-rendered (motion-enabled) output on first paint,
 * then corrects via effect once mounted.
 */
export function useSafeReducedMotion() {
  const raw = useReducedMotion();
  const [safe, setSafe] = useState(false);

  useEffect(() => {
    setSafe(!!raw);
  }, [raw]);

  return safe;
}
