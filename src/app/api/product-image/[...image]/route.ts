import { NextResponse } from "next/server";
import { getGalleryImage, getProductImage } from "@/lib/products-admin";

/**
 * Serves a product photo uploaded through the admin dashboard, which lives in
 * MySQL rather than under /public (the hosting filesystem is read-only, so an
 * upload written to disk would vanish on the next deploy).
 *
 * The path is /api/product-image/<id>/<version>, where version is the row's
 * update time. Replacing a photo changes the URL, so the response can be cached
 * forever without a stale image sticking around — and because the version is
 * only a cache key, it is never validated: a link held by an older page (a cart
 * line saved in localStorage, say) still resolves to the current photo.
 *
 * The version sits in the path rather than a `?v=` query string so that
 * images.localPatterns in next.config.ts can forbid query strings outright,
 * which is what the next/image docs recommend.
 *
 * Gallery shots live at /api/product-image/gallery/<imageId>. Those rows are
 * only ever added or removed, never replaced, so the id is its own cache key.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ image: string[] }> }
) {
  const { image: segments } = await params;

  let image: Awaited<ReturnType<typeof getProductImage>> = null;
  if (segments[0] === "gallery") {
    image = segments[1] ? await getGalleryImage(segments[1]) : null;
  } else if (segments[0]) {
    image = await getProductImage(segments[0]);
  }
  if (!image) {
    return new NextResponse("Not found", { status: 404 });
  }

  return new NextResponse(new Uint8Array(image.bytes), {
    headers: {
      "Content-Type": image.contentType,
      "Content-Length": String(image.bytes.byteLength),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
