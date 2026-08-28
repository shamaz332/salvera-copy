import Image from "next/image";
import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center">
      <Image
        src="/images/logo/logo300x150.png"
        alt="Salvéra Design London"
        width={300}
        height={150}
        priority
        className={compact ? "h-12 w-auto md:h-14" : "h-14 w-auto md:h-20"}
      />
    </Link>
  );
}
