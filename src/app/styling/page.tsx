import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { stylingPhilosophy } from "@/lib/site";
import { Reveal } from "@/components/motion/Reveal";
import { HoverScale } from "@/components/motion/HoverScale";

export const metadata: Metadata = {
  title: "Styling — SALVÉRA",
  description:
    "Personal styling from Salvéra — considered, presence-led looks built around you.",
};

export default function StylingPage() {
  return (
    <div className="px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <Reveal>
          <h1 className="font-serif text-4xl tracking-wide-xl text-gold md:text-5xl">
            STYLING
          </h1>
          <h2 className="mt-2 text-sm tracking-wide-xl uppercase text-muted">
            {stylingPhilosophy.heading}
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-muted">
            {stylingPhilosophy.body}
          </p>
        </Reveal>

        <Reveal delay={0.12} className="mx-auto mt-12 max-w-xs">
          <div className="relative aspect-3/4 overflow-hidden">
            <Image
              src="/images/products/sv-106-royal-garnet-jacket.jpg"
              alt="A Salvéra piece styled on mannequin"
              fill
              sizes="(min-width: 768px) 20rem, 60vw"
              className="object-cover"
            />
          </div>
        </Reveal>

        <Reveal delay={0.24}>
          <HoverScale className="mt-10 inline-block">
            <Link
              href="/contact"
              className="inline-block border border-gold px-8 py-3 text-xs tracking-wide-xl uppercase text-gold transition-colors hover:bg-gold hover:text-background"
            >
              Enquire About Personal Styling
            </Link>
          </HoverScale>
        </Reveal>
      </div>
    </div>
  );
}
