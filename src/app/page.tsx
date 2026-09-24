import Link from "next/link";
import { pillars, siteConfig } from "@/lib/site";
import { IconCrown, IconDiamond, IconHanger } from "@/components/Icons";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { Reveal } from "@/components/motion/Reveal";
import { HoverScale } from "@/components/motion/HoverScale";
import { HomeSplash } from "@/components/HomeSplash";

const icons = [IconCrown, IconHanger, IconDiamond];

export default function Home() {
  return (
    <div>
      <HomeSplash />

      <section className="relative h-[92dvh] min-h-165 w-full overflow-hidden bg-background md:h-[88vh] md:min-h-140">
        <ParallaxImage
          sources={[
            { src: "/images/hero/salvera-hero-desktop.png", media: "(min-width: 768px)" },
            { src: "/images/hero/salvera-hero-mobile.jpeg" },
          ]}
          alt="Salvéra models in signature embroidered jackets beneath a chandelier"
          sizes="100vw"
          preload
          quality={85}
          range={80}
          fit="cover"
          className="h-full w-full"
          imageClassName="kenburns"
        />
        <div className="pointer-events-none absolute inset-0 bg-gold/6 mix-blend-soft-light" />
        {/* Only a light wash at the very bottom — just enough to seat the statement
            and CTA against the image without dimming the lower half of the frame.
            Same treatment on every breakpoint. */}
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-background/45 via-transparent to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_130%_85%_at_50%_35%,transparent_65%,var(--background)_115%)] opacity-20 md:opacity-30" />

        {/* Below md, all hero text clusters in one compact block near the bottom
            (over the models' legs, not their faces or garments), leaving the
            chandelier and the full figures unobstructed above it. At md+ this
            wrapper drops out of layout (`contents`) so the two groups resume
            their original independent positioning — title centered, statement/
            CTA pinned near the bottom — matching the wider desktop crop. */}
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center pb-10 md:contents">
          <div className="static flex flex-col items-center px-6 text-center md:absolute md:inset-0 md:justify-center">
            <Reveal delay={0.15}>
              <h1 className="font-serif text-4xl tracking-[0.12em] text-foreground drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] sm:text-5xl sm:tracking-[0.18em] md:text-6xl md:tracking-[0.22em]">
                SALVÉRA
              </h1>
            </Reveal>
            <Reveal delay={0.3}>
              <p className="mt-1 text-xs tracking-[0.4em] uppercase text-foreground/85 drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)] sm:mt-2 sm:text-sm">
                Design London
              </p>
            </Reveal>
            <Reveal delay={0.45}>
              <div className="mt-2 h-px w-10 bg-gold/70 sm:mt-5" />
            </Reveal>
            <Reveal delay={0.6}>
              <p className="mt-2 font-serif text-base italic tracking-wide text-foreground drop-shadow-[0_1px_8px_rgba(0,0,0,0.45)] sm:mt-5 sm:text-lg">
                {siteConfig.tagline}
              </p>
            </Reveal>
          </div>

          <div className="static mt-3 flex flex-col items-center px-6 text-center md:absolute md:inset-x-0 md:bottom-0 md:mt-0 md:pb-16 lg:pb-24">
            <Reveal delay={0.75}>
              <p className="max-w-xs text-xs tracking-[0.18em] uppercase text-foreground/85 drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)] sm:max-w-sm">
                {siteConfig.statement}
              </p>
            </Reveal>

            <Reveal delay={0.9}>
              <HoverScale className="mt-4 inline-block md:mt-8">
                <Link
                  href="/collection"
                  className="inline-block border border-gold bg-gold px-10 py-4 text-xs tracking-wide-xl uppercase text-background transition-colors duration-300 hover:bg-gold-soft"
                >
                  Explore Collection
                </Link>
              </HoverScale>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="px-6 py-10 md:px-10">
        <div className="mx-auto max-w-5xl text-center">
          {pillars.map((pillar, i) => {
            const Icon = icons[i];
            return (
              <Reveal key={pillar.title} delay={i * 0.13}>
                <Link
                  href={pillar.href}
                  className="group flex flex-col items-center gap-3"
                >
                  <Icon className="h-7 w-7 text-gold transition-opacity group-hover:opacity-80" />
                  {/* Same gold pairing as the hero's SALVÉRA / London lockup. */}
                  <h3 className="text-xs tracking-wide-xl uppercase text-gold">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-gold/80 transition-colors group-hover:text-gold">
                    {pillar.subtitle}
                  </p>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}
