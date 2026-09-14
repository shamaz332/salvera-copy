import Image from "next/image";
import type { Metadata } from "next";
import { brandStory, founderBio, siteConfig, whatsappUrl } from "@/lib/site";
import { Reveal } from "@/components/motion/Reveal";
import { HoverScale } from "@/components/motion/HoverScale";

export const metadata: Metadata = {
  title: "About — SALVÉRA",
  description:
    "The story behind Salvéra — a London design house built on craftsmanship, embroidery, and quiet confidence.",
};

export default function AboutPage() {
  return (
    <div className="px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-2xl">
          <Reveal>
            <h1 className="text-center font-serif text-4xl tracking-wide-xl text-gold md:text-5xl">
              ABOUT
            </h1>
            <p className="mt-4 text-center text-sm text-muted">
              {siteConfig.legalName}
            </p>
          </Reveal>
        </div>

        {/* Block 1 — brand story */}
        <div className="mx-auto mt-14 max-w-2xl space-y-5 text-center">
          {brandStory.map((paragraph, i) => (
            <Reveal key={i} delay={i * 0.06}>
              <p className="text-sm leading-relaxed text-muted">
                {paragraph}
              </p>
            </Reveal>
          ))}
        </div>

        {/* Block 2 — founder bio, alternated */}
        <div className="mt-20 grid items-start gap-10 md:grid-cols-2 md:gap-14 lg:gap-20">
          <div className="space-y-5 md:order-1">
            <Reveal>
              <div>
                <h2 className="font-serif text-2xl text-gold">
                  Meet the Founder
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Discover the story behind Salvéra and the vision of its
                  founder, Sal.
                </p>
              </div>
            </Reveal>
            {founderBio.paragraphs.map((paragraph, i) => (
              <Reveal key={i} delay={i * 0.06 + 0.06}>
                <p className="text-sm leading-relaxed text-muted">
                  {paragraph}
                </p>
              </Reveal>
            ))}
          </div>
          <div className="md:order-2 space-y-6">
            <Reveal>
              <div className="relative aspect-1056/1489 w-full max-w-xs mx-auto overflow-hidden">
                <Image
                  src="/images/hero/founder.jpeg"
                  alt="Sal, founder and designer of Salvéra"
                  fill
                  sizes="(min-width: 768px) 20vw, 60vw"
                  className="object-contain"
                />
              </div>
            </Reveal>

            <Reveal delay={0.06}>
              <div className="mx-auto max-w-xs border-t border-hairline pt-6">
                <h4 className="font-serif text-lg text-gold">
                  Book Your Complimentary Personal Styling Consultation with
                  Sal
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Enjoy a one-to-one styling consultation with founder and
                  designer Sal, personally tailored to your style, occasion
                  and individual needs.
                </p>
                <HoverScale className="mt-4 inline-block">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block border border-gold bg-gold px-7 py-3 text-xs tracking-wide-xl uppercase text-background transition-opacity hover:opacity-90"
                  >
                    Book Your Free Consultation
                  </a>
                </HoverScale>
              </div>
            </Reveal>
          </div>
        </div>

        <div className="mx-auto max-w-2xl">
          <Reveal delay={0.1}>
            <blockquote className="mt-20 border-l border-gold/50 pl-6 text-lg italic leading-relaxed text-foreground/90">
              &ldquo;{founderBio.quote}&rdquo;
              <footer className="mt-3 text-xs not-italic tracking-wide-xl uppercase text-muted">
                —Founder &amp; Designer
              </footer>
            </blockquote>
          </Reveal>

          <Reveal>
            <p className="mt-8 text-sm leading-relaxed text-muted">
              {founderBio.closing}
            </p>
          </Reveal>

          <Reveal className="mt-14">
            <p className="text-xs tracking-wide-xl uppercase text-gold">
              Press
            </p>
            <blockquote className="mt-4 border-l border-hairline pl-6 text-base italic leading-relaxed text-foreground/80">
              &ldquo;{siteConfig.designerQuote}&rdquo;
            </blockquote>
          </Reveal>

          <Reveal>
            <p className="mt-14 text-center text-sm text-muted">
              {siteConfig.coreLine}
            </p>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
