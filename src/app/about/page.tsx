import Image from "next/image";
import type { Metadata } from "next";
import { brandStory, founderBio, siteConfig } from "@/lib/site";
import { Reveal } from "@/components/motion/Reveal";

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
        <div className="mt-14 grid items-start gap-10 md:grid-cols-2 md:gap-14 lg:gap-20">
          <Reveal className="md:sticky md:top-28">
            <div className="relative aspect-3/4 w-full overflow-hidden">
              <Image
                src="/images/hero/salvera-hero-tall.png"
                alt="Salvéra signature embroidered jackets, styled on model and mannequin"
                fill
                sizes="(min-width: 768px) 40vw, 100vw"
                className="object-cover object-top"
              />
            </div>
          </Reveal>
          <div className="space-y-5">
            {brandStory.map((paragraph, i) => (
              <Reveal key={i} delay={i * 0.06}>
                <p className="text-sm leading-relaxed text-muted">
                  {paragraph}
                </p>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Block 2 — founder bio, alternated */}
        <div className="mt-20 grid items-start gap-10 md:grid-cols-2 md:gap-14 lg:gap-20">
          <Reveal className="md:sticky md:top-28 md:order-2">
            <div className="relative aspect-4/3 w-full overflow-hidden">
              <Image
                src="/images/hero/salvera-hero.jpeg"
                alt="Salvéra signature embroidered jackets, styled on model and mannequin"
                fill
                sizes="(min-width: 768px) 40vw, 100vw"
                className="object-cover object-top"
              />
            </div>
          </Reveal>
          <div className="space-y-5 md:order-1">
            <Reveal>
              <h2 className="font-serif text-2xl text-gold">
                Meet the Founder
              </h2>
            </Reveal>
            {founderBio.paragraphs.map((paragraph, i) => (
              <Reveal key={i} delay={i * 0.06}>
                <p className="text-sm leading-relaxed text-muted">
                  {paragraph}
                </p>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="mx-auto max-w-2xl">
          <Reveal delay={0.1}>
            <blockquote className="mt-20 border-l border-gold/50 pl-6 text-lg italic leading-relaxed text-foreground/90">
              &ldquo;{founderBio.quote}&rdquo;
              <footer className="mt-3 text-xs not-italic tracking-wide-xl uppercase text-muted">
                — {siteConfig.companyDirector}, Founder &amp; Designer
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
