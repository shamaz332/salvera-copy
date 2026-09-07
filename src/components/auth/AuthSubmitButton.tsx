"use client";

import type { ReactNode } from "react";
import { HoverScale } from "@/components/motion/HoverScale";
import { IconSpinner } from "@/components/Icons";

export function AuthSubmitButton({
  pending,
  pendingLabel,
  children,
}: {
  pending: boolean;
  pendingLabel: string;
  children: ReactNode;
}) {
  return (
    <HoverScale disabled={pending}>
      <button
        type="submit"
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 border border-gold bg-gold px-9 py-3.5 text-xs tracking-wide-xl uppercase text-background transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {pending && <IconSpinner className="h-3.5 w-3.5 animate-spin" />}
        {pending ? pendingLabel : children}
      </button>
    </HoverScale>
  );
}
