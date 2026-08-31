import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { stylingPhilosophy, siteConfig, founderBio } from "@/lib/site";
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

        <Reveal delay={0.12} className="mx-auto mt-12 max-w-md">
          <div className="relative aspect-4/5 overflow-hidden">
            <Image
              src="/images/hero/salvera-hero-tall.png"
              alt="Salvéra signature embroidered jacket, detail of craftsmanship"
              fill
              sizes="(min-width: 768px) 28rem, 90vw"
              className="object-cover object-top"
            />
          </div>
        </Reveal>

        <Reveal delay={0.18} className="mx-auto mt-14 max-w-xl">
          <h3 className="text-xs tracking-wide-xl uppercase text-gold">
            Meet Your Stylist
          </h3>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            {founderBio.paragraphs[4]}
          </p>
          <blockquote className="mt-6 border-l border-gold/50 pl-6 text-left text-base italic leading-relaxed text-foreground/90">
            &ldquo;{siteConfig.designerQuote}&rdquo;
          </blockquote>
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
