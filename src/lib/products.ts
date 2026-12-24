import "server-only";

import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "./db";

export const PRODUCT_CATEGORIES = ["women", "men", "accessories"] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const PRODUCT_CATEGORY_LABELS: Record<ProductCategory, string> = {
  women: "Women",
  men: "Men",
  accessories: "Accessories",
};

export function isProductCategory(value: unknown): value is ProductCategory {
  return (
    typeof value === "string" &&
    (PRODUCT_CATEGORIES as readonly string[]).includes(value)
  );
}

export type Product = {
  slug: string;
  sku: string;
  name: string;
  price: number;
  sizes: readonly string[];
  description: string;
  /** One of "women", "men", "accessories". Nullable for legacy rows. */
  category?: ProductCategory;
  /** Placeholder swatch gradient, shown whenever a product has no photograph. */
  swatch: readonly [string, string];
  /** Falls back to the swatch gradient when absent. */
  image?: string;
  /**
   * Every shot for the gallery, primary first, as plain image URLs — kept for
   * code paths that can only render images (product cards, OpenGraph tags). A
   * product with a single image still yields a one-entry array.
   */
  images: string[];
  /**
   * The full media list for the detail-page gallery, primary first. Gallery
   * entries can be videos as well as images; the primary (if any) is always
   * an image.
   */
  media: ProductMedia[];
};

export type ProductMedia = {
  url: string;
  kind: "image" | "video";
};

/** The catalog columns — deliberately never `SELECT *`, so the image bytes stay behind. */
export const PRODUCT_COLUMNS = `p.id, p.slug, p.sku, p.name, p.price_cents, p.sizes, p.description,
       p.swatch_start, p.swatch_end, p.image_url, p.category,
       i.product_id IS NOT NULL AS has_upload,
       CAST(UNIX_TIMESTAMP(i.updated_at) AS UNSIGNED) AS image_version`;

export type ProductRow = RowDataPacket & {
  id: string;
  slug: string;
  sku: string;
  name: string;
  price_cents: number;
  sizes: string[] | string;
  description: string;
  swatch_start: string;
  swatch_end: string;
  image_url: string | null;
  category: string | null;
  has_upload: number;
  image_version: number | null;
};

/** `sizes` is a JSON column, which mysql2 hands back parsed on MySQL 8 but as text elsewhere. */
export function parseSizes(value: string[] | string): string[] {
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

/**
 * Uploaded photos are served out of MySQL by the route handler rather than from
 * /public, so the URL carries the row's update time as a trailing path segment —
 * a replaced photo gets a new URL and browsers (and next/image) don't keep
 * showing the old one. It's a path segment rather than a `?v=` query string
 * because next/image refuses to optimize a local src with a query string unless
 * images.localPatterns opens query strings up, which its docs advise against.
 */
export function productImageUrl(row: ProductRow): string | undefined {
  if (row.has_upload) {
    return `/api/product-image/${row.id}/${row.image_version ?? 0}`;
  }
  return row.image_url ?? undefined;
}

export function galleryImageUrl(imageId: string): string {
  return `/api/product-image/gallery/${imageId}`;
}

export type GalleryImage = {
  id: string;
  url: string;
  kind: "image" | "video";
  contentType: string;
};

const VIDEO_EXTENSIONS = /\.(mp4|webm|mov|m4v|ogv)(\?.*)?$/i;

/** Pick the right kind from a stored content_type or, when we only have a URL, the extension. */
function inferKind(contentType: string | null, url: string): "image" | "video" {
  if (contentType?.startsWith("video/")) return "video";
  if (contentType?.startsWith("image/")) return "image";
  return VIDEO_EXTENSIONS.test(url) ? "video" : "image";
}

/**
 * Gallery shots for each of the given products, keyed by product id, in display
 * order. One query for the whole batch so the collection page doesn't fan out a
 * query per product, and it never selects the bytes.
 */
export async function getGalleryImages(
  productIds: string[]
): Promise<Map<string, GalleryImage[]>> {
  const byProduct = new Map<string, GalleryImage[]>();
  if (productIds.length === 0) return byProduct;

  const [rows] = await getDb().query<
    (RowDataPacket & {
      id: string;
      product_id: string;
      content_type: string | null;
      url: string | null;
    })[]
  >(
    `SELECT id, product_id, content_type, url
     FROM product_gallery_images
     WHERE product_id IN (?)
     ORDER BY position ASC, created_at ASC`,
    [productIds]
  );

  for (const row of rows) {
    const images = byProduct.get(row.product_id) ?? [];
    // A stored url wins over the bytes route — admins paste Hostinger URLs for
    // anything large.
    const url = row.url ?? galleryImageUrl(row.id);
    const kind = inferKind(row.content_type, url);
    images.push({
      id: row.id,
      url,
      kind,
      contentType: row.content_type ?? (kind === "video" ? "video/mp4" : "image/*"),
    });
    byProduct.set(row.product_id, images);
  }
  return byProduct;
}

function toProduct(row: ProductRow, gallery: GalleryImage[] = []): Product {
  const primary = productImageUrl(row);
  const media: ProductMedia[] = [
    ...(primary ? [{ url: primary, kind: "image" as const }] : []),
    ...gallery.map((shot) => ({ url: shot.url, kind: shot.kind })),
  ];
  // A product uploaded with gallery shots but no main photo still gets a cover —
  // but only an image can stand in; a video is never a cover.
  const images = media.filter((entry) => entry.kind === "image").map((entry) => entry.url);
  const image = images[0];

  return {
    slug: row.slug,
    sku: row.sku,
    name: row.name,
    price: row.price_cents / 100,
    sizes: parseSizes(row.sizes),
    description: row.description,
    category: isProductCategory(row.category) ? row.category : undefined,
    swatch: [row.swatch_start, row.swatch_end],
    image,
    images,
    media,
  };
}

export async function getProducts(): Promise<Product[]> {
  const [rows] = await getDb().query<ProductRow[]>(
    `SELECT ${PRODUCT_COLUMNS}
     FROM products p
     LEFT JOIN product_images i ON i.product_id = p.id
     ORDER BY p.position ASC, p.created_at ASC`
  );

  const galleries = await getGalleryImages(rows.map((row) => row.id));
  return rows.map((row) => toProduct(row, galleries.get(row.id)));
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const [rows] = await getDb().execute<ProductRow[]>(
    `SELECT ${PRODUCT_COLUMNS}
     FROM products p
     LEFT JOIN product_images i ON i.product_id = p.id
     WHERE p.slug = ?
     LIMIT 1`,
    [slug]
  );

  const row = rows[0];
  if (!row) return undefined;

  const galleries = await getGalleryImages([row.id]);
  return toProduct(row, galleries.get(row.id));
}
