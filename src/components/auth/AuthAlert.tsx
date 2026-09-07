import type { ReactNode } from "react";
import { IconAlertCircle, IconCheckCircle } from "@/components/Icons";

export function AuthAlert({ tone, children }: { tone: "error" | "success"; children: ReactNode }) {
  const toneClass =
    tone === "error" ? "border-red-400/30 bg-red-400/5 text-red-300" : "border-gold/30 bg-gold/5 text-muted";
  const Icon = tone === "error" ? IconAlertCircle : IconCheckCircle;

  return (
    <div className={`flex items-start gap-2.5 border px-4 py-3 text-xs leading-relaxed ${toneClass}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}
