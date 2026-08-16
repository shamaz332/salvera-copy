import Link from "next/link";
import type { Metadata } from "next";
import { Reveal } from "@/components/motion/Reveal";
import { HoverScale } from "@/components/motion/HoverScale";

export const metadata: Metadata = { title: "Page Not Found — SALVÉRA" };

export default function NotFound() {
  return (
    <div className="px-6 py-24 md:px-10 md:py-32">
      <div className="mx-auto max-w-xl text-center">
        <Reveal>
          <p className="text-xs tracking-wide-xl uppercase text-muted">404</p>
          <h1 className="mt-3 font-serif text-4xl tracking-wide-xl text-gold md:text-5xl">
            PAGE NOT FOUND
          </h1>
          <p className="mt-6 text-sm leading-relaxed text-muted">
            The page you&rsquo;re looking for doesn&rsquo;t exist, or may have
            moved.
          </p>
        </Reveal>

        <Reveal delay={0.15}>
          <HoverScale className="mt-9 inline-block">
            <Link
              href="/collection"
              className="inline-block border border-gold bg-gold px-9 py-3.5 text-xs tracking-wide-xl uppercase text-background transition-opacity hover:opacity-90"
            >
              Explore Collection
            </Link>
          </HoverScale>
        </Reveal>
      </div>
    </div>
  );
}
