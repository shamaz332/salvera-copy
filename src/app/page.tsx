import Link from "next/link";
import { pillars, siteConfig } from "@/lib/site";
import { getProducts } from "@/lib/products";
import { IconCrown, IconDiamond, IconHanger } from "@/components/Icons";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { Reveal } from "@/components/motion/Reveal";
import { HoverScale } from "@/components/motion/HoverScale";
import { HomeSplash } from "@/components/HomeSplash";
import { ProductCard } from "@/components/ProductCard";

const icons = [IconCrown, IconHanger, IconDiamond];

const featuredSlugs = [
  "royal-blue-statement-jacket",
  "amethyst-purple-jacket",
  "crimson-garden-jacket",
];

export default async function Home() {
  const products = await getProducts();
  const featuredProducts = featuredSlugs
    .map((slug) => products.find((p) => p.slug === slug))
    .filter((p) => p !== undefined);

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
          <Reveal delay={0}>
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/60 font-serif text-lg text-gold sm:h-16 sm:w-16 sm:text-xl">
              SV
            </span>
          </Reveal>
          <Reveal delay={0.15}>
            <h1 className="mt-5 font-serif text-4xl tracking-[0.12em] text-gold sm:text-5xl sm:tracking-[0.18em] md:text-6xl md:tracking-[0.22em]">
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

      <section className="px-6 py-16 md:px-10 md:py-24">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mx-auto max-w-xl text-center">
            <h2 className="font-serif text-3xl tracking-wide-xl text-gold md:text-4xl">
              SIGNATURE PIECES
            </h2>
            <p className="mt-4 text-sm text-muted">
              A selection from the Heritage Élan Collection.
            </p>
          </Reveal>

          <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3">
            {featuredProducts.map((product, i) => (
              <Reveal key={product.slug} delay={i * 0.1}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.2} className="mt-14 text-center">
            <HoverScale className="inline-block">
              <Link
                href="/collection"
                className="inline-block border border-gold px-8 py-3 text-xs tracking-wide-xl uppercase text-gold transition-colors hover:bg-gold hover:text-background"
              >
                View Full Collection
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
