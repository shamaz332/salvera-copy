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
        {/* On mobile/tablet the title and CTA no longer sit over the middle of the
            frame, so the mid-image darkening is eased there to keep the garments
            clearly lit. Desktop keeps the original stronger mid-darkening, since
            its title is still centered over the image. */}
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-background via-background/20 to-background/10 md:via-background/55" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_130%_85%_at_50%_35%,transparent_50%,var(--background)_105%)] opacity-40 md:opacity-70" />

        {/* Below md, the mobile/tablet crop has models filling nearly the full
            frame starting around the chandelier's candles (their hairline sits
            at ~34% of the image height), so the title is pulled up into the
            plain archway above the candles, with tighter spacing so it clears
            even on short viewports where the hero falls back to its min-height.
            At md+ it reverts to centered, matching the wider desktop crop. */}
        <div className="absolute inset-x-0 top-0 flex flex-col items-center px-6 pt-8 text-center sm:pt-10 md:inset-0 md:justify-center md:pt-0">
          <Reveal delay={0.15}>
            <h1 className="font-serif text-4xl tracking-[0.12em] text-gold sm:text-5xl sm:tracking-[0.18em] md:text-6xl md:tracking-[0.22em]">
              SALVÉRA
            </h1>
          </Reveal>
          <Reveal delay={0.3}>
            <p className="mt-1 text-xs tracking-[0.4em] uppercase text-gold/80 sm:mt-2 sm:text-sm">
              London
            </p>
          </Reveal>
          <Reveal delay={0.45}>
            <div className="mt-2 h-px w-10 bg-gold/50 sm:mt-5" />
          </Reveal>
          <Reveal delay={0.6}>
            <p className="mt-2 font-serif text-base italic tracking-wide text-foreground sm:mt-5 sm:text-lg">
              {siteConfig.tagline}
            </p>
          </Reveal>
        </div>

        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-6 pb-16 text-center md:pb-24">
          <Reveal delay={0.75}>
            <p className="max-w-xs text-xs tracking-[0.18em] uppercase text-foreground/70 sm:max-w-sm">
              {siteConfig.statement}
            </p>
          </Reveal>

          <Reveal delay={0.9}>
            <HoverScale className="mt-8 inline-block">
              <Link
                href="/collection"
                className="inline-block border border-gold bg-gold px-10 py-4 text-xs tracking-wide-xl uppercase text-background transition-colors duration-300 hover:bg-gold-soft"
              >
                Explore Collection
              </Link>
            </HoverScale>
          </Reveal>
        </div>
      </section>

      <section className="px-6 py-14 md:px-10">
        <div className="mx-auto grid max-w-5xl gap-10 text-center sm:grid-cols-3">
          {pillars.map((pillar, i) => {
            const Icon = icons[i];
            return (
              <Reveal key={pillar.title} delay={i * 0.13}>
                <div className="flex flex-col items-center gap-3">
                  <Icon className="h-7 w-7 text-gold" />
                  <h3 className="text-xs tracking-wide-xl uppercase text-foreground">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-muted">{pillar.subtitle}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}
