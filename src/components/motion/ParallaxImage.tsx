"use client";

import { motion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useRef } from "react";
import { useSafeReducedMotion } from "./useSafeReducedMotion";

type ParallaxImageProps = {
  src: string;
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

  return (
    <div ref={ref} className={`relative overflow-hidden ${className ?? ""}`}>
      <motion.div
        className="absolute inset-x-0"
        style={{ top: -range, height: `calc(100% + ${range * 2}px)`, y }}
      >
        <Image
          src={src}
          alt={alt}
          fill
          preload={preload}
          quality={quality}
          sizes={sizes}
          className={`${fit === "contain" ? "object-contain" : "object-cover"} object-top ${imageClassName ?? ""}`}
        />
      </motion.div>
    </div>
  );
}
