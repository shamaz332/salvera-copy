"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useLayoutEffect, useState } from "react";
import { useSafeReducedMotion } from "@/components/motion/useSafeReducedMotion";

const SEEN_KEY = "salvera-intro-seen";

export function HomeSplash() {
  // Matches SSR/first-paint default: nothing shown. A repeat visitor must
  // never see this painted even for a frame, so the decision to show it
  // happens in useLayoutEffect (before paint), not useEffect (after paint).
  const [show, setShow] = useState(false);
  const reduced = useSafeReducedMotion();

  useLayoutEffect(() => {
    try {
      if (!sessionStorage.getItem(SEEN_KEY)) {
        sessionStorage.setItem(SEEN_KEY, "1");
        setShow(true);
      }
    } catch {
      // Storage unavailable — fail open, just skip the splash.
    }
  }, []);

  useEffect(() => {
    if (!show) return;
    document.body.style.overflow = "hidden";
    const holdMs = reduced ? 400 : 1300;
    const timer = window.setTimeout(() => setShow(false), holdMs);
    return () => {
      document.body.style.overflow = "";
      window.clearTimeout(timer);
    };
  }, [show, reduced]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-80 flex cursor-pointer items-center justify-center bg-background"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.15 : 0.7, ease: [0.16, 1, 0.3, 1] }}
          onClick={() => setShow(false)}
          onKeyDown={() => setShow(false)}
          role="presentation"
        >
          <motion.div
            className="flex flex-col items-center"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduced ? 0.2 : 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/60 font-serif text-xl text-gold">
              SV
            </span>
            <motion.span
              className="mt-5 font-serif text-2xl tracking-wide-xl text-gold"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: reduced ? 0.1 : 0.35,
                duration: reduced ? 0.2 : 0.6,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              SALVÉRA
            </motion.span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
