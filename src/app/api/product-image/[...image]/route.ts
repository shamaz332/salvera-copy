import { NextResponse } from "next/server";
import { getProductImage } from "@/lib/products-admin";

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
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ image: string[] }> }
) {
  const { image: segments } = await params;
  const id = segments[0];

  const image = id ? await getProductImage(id) : null;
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
