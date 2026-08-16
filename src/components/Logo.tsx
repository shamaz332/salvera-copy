import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5 group">
      <span
        className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/50 font-serif text-sm text-gold transition-colors group-hover:border-gold"
        aria-hidden
      >
        SV
      </span>
      {!compact && (
        <span className="font-serif text-lg tracking-wide-xl text-gold">
          SALVÉRA
        </span>
      )}
    </Link>
  );
}
