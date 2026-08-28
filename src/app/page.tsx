import Image from "next/image";
import Link from "next/link";
import { designApproach, pillars, siteConfig } from "@/lib/site";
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
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-background via-background/55 to-background/10" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_130%_85%_at_50%_35%,transparent_50%,var(--background)_105%)] opacity-70" />

        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <Reveal delay={0.15}>
            <h1 className="font-serif text-4xl tracking-[0.12em] text-gold sm:text-5xl sm:tracking-[0.18em] md:text-6xl md:tracking-[0.22em]">
              SALVÉRA
            </h1>
          </Reveal>
          <Reveal delay={0.3}>
            <p className="mt-2 text-xs tracking-[0.4em] uppercase text-gold/80 sm:text-sm">
              London
            </p>
          </Reveal>
          <Reveal delay={0.45}>
            <div className="mt-5 h-px w-10 bg-gold/50" />
          </Reveal>
          <Reveal delay={0.6}>
            <p className="mt-5 font-serif text-base italic tracking-wide text-foreground sm:text-lg">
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

      <section className="px-6 py-16 md:px-10 md:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2 md:gap-14 lg:gap-20">
          <Reveal>
            <div className="relative aspect-4/5 w-full overflow-hidden">
              <Image
                src="/images/hero/salvera-hero-tall.png"
                alt="Salvéra signature embroidered jacket, detail of craftsmanship"
                fill
                sizes="(min-width: 768px) 45vw, 100vw"
                className="object-cover object-top"
              />
            </div>
          </Reveal>
          <div>
            <Reveal>
              <h2 className="font-serif text-3xl tracking-wide-xl text-gold md:text-4xl">
                CRAFTSMANSHIP
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-5 text-sm leading-relaxed text-muted">
                {designApproach.body}
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <HoverScale className="mt-8 inline-block">
                <Link
                  href="/about"
                  className="inline-block border border-gold px-8 py-3 text-xs tracking-wide-xl uppercase text-gold transition-colors hover:bg-gold hover:text-background"
                >
                  Our Story
                </Link>
              </HoverScale>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
