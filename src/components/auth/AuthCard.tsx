import type { ReactNode } from "react";

export function AuthCard({ children }: { children: ReactNode }) {
  return (
    <div className="relative border border-hairline bg-surface px-6 py-10 sm:px-10 sm:py-12">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
      {children}
    </div>
  );
}

export function AuthHeading({ title, subtitle }: { title: string; subtitle?: ReactNode }) {
  return (
    <div className="text-center">
      <h1 className="font-serif text-4xl tracking-wide-xl text-gold md:text-5xl">{title}</h1>
      <div className="mx-auto mt-5 h-px w-12 bg-gold" />
      {subtitle && <p className="mt-5 text-sm leading-relaxed text-muted">{subtitle}</p>}
    </div>
  );
}
