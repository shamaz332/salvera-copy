import Image from "next/image";
import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center">
      <Image
        src="/images/logo/logo.jpeg"
        alt="Salvéra Design London"
        width={1254}
        height={1254}
        priority
        className={compact ? "h-14 w-auto md:h-16" : "h-16 w-auto md:h-24"}
      />
    </Link>
  );
}
