import Image, { type ImageProps } from "next/image";

/**
 * Renders a product photo with next/image when the source is a local asset
 * (/api/product-image/… or /images/…) and a plain <img> when it's an external
 * URL — admins paste absolute Hostinger URLs for files too big to go through
 * the server action, and next/image refuses any absolute URL not whitelisted
 * in next.config.ts remotePatterns.
 */
export function ProductImage(props: ImageProps) {
  const src = typeof props.src === "string" ? props.src : "";
  const isExternal = /^https?:\/\//i.test(src);

  if (!isExternal) {
    return <Image {...props} />;
  }

  const { fill, sizes: _sizes, priority: _priority, placeholder: _placeholder, loader: _loader, blurDataURL: _blurDataURL, quality: _quality, ...rest } = props;
  void _sizes; void _priority; void _placeholder; void _loader; void _blurDataURL; void _quality;
  const style = fill
    ? { position: "absolute" as const, inset: 0, width: "100%", height: "100%", ...rest.style }
    : rest.style;

  // eslint-disable-next-line @next/next/no-img-element -- external URL, next/image can't optimize
  return <img {...rest} src={src} alt={rest.alt ?? ""} style={style} />;
}
