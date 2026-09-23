"use client";

import { motion, useScroll, useTransform } from "motion/react";
import Image, { getImageProps } from "next/image";
import { useRef } from "react";
import { useSafeReducedMotion } from "./useSafeReducedMotion";

/** One candidate in an art-directed set. `media` is a `<source media>` query;
 *  the last entry in the array is the fallback and should omit `media`. */
type ArtDirectedSource = {
  src: string;
  media?: string;
};

type ParallaxImageProps = {
  /** Single image source. Mutually exclusive with `sources`. */
  src?: string;
  /** Art-directed set (e.g. different crops for mobile vs desktop), rendered as a
   *  native <picture> so the browser fetches only the matching image — never both. */
  sources?: ArtDirectedSource[];
  alt: string;
  sizes: string;
  preload?: boolean;
  quality?: number;
  /** Outer, fixed-size box — controls the visible crop (e.g. "h-[75vh]" or "aspect-3/4"). */
  className?: string;
  /** Max translateY travel in px, applied both up and down as the element scrolls through view. */
  range?: number;
  /** Extra class names for the <img>, e.g. to add the Ken Burns zoom. */
  imageClassName?: string;
  /** "cover" (default) fills and crops the box; "contain" zooms out to show the whole image. */
  fit?: "cover" | "contain";
};

export function ParallaxImage({
  src,
  sources,
  alt,
  sizes,
  preload,
  quality,
  className,
  range = 100,
  imageClassName,
  fit = "cover",
}: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useSafeReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    reduced ? [0, 0] : [-range, range]
  );

  const objectFit: "contain" | "cover" = fit === "contain" ? "contain" : "cover";
  const combinedImageClassName = `${imageClassName ?? ""}`.trim() || undefined;

  let image: React.ReactNode;
  if (sources) {
    const common = {
      alt,
      sizes,
      quality,
      fill: true as const,
      style: { objectFit, objectPosition: "top" },
    };
    const resolved = sources.map(({ src: s, media }) => ({
      media,
      ...getImageProps({ ...common, src: s }).props,
    }));
    const fallback = resolved[resolved.length - 1];

    image = (
      <picture>
        {resolved.slice(0, -1).map((r) => (
          <source key={r.media} media={r.media} srcSet={r.srcSet} sizes={r.sizes} />
        ))}
        <img
          {...fallback}
          alt={alt}
          fetchPriority={preload ? "high" : undefined}
          className={combinedImageClassName}
        />
      </picture>
    );
  } else if (src) {
    image = (
      <Image
        src={src}
        alt={alt}
        fill
        preload={preload}
        quality={quality}
        sizes={sizes}
        className={`${objectFit === "contain" ? "object-contain" : "object-cover"} object-top ${imageClassName ?? ""}`}
      />
    );
  }

  return (
    <div ref={ref} className={`relative overflow-hidden ${className ?? ""}`}>
      <motion.div
        className="absolute inset-x-0"
        style={{ top: -range, height: `calc(100% + ${range * 2}px)`, y }}
      >
        {image}
      </motion.div>
    </div>
  );
}
