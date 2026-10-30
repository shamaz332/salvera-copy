import "server-only";

import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "./db";

export type Product = {
  slug: string;
  sku: string;
  name: string;
  price: number;
  sizes: readonly string[];
  description: string;
  /** Placeholder swatch gradient, shown whenever a product has no photograph. */
  swatch: readonly [string, string];
  /** Falls back to the swatch gradient when absent. */
  image?: string;
  /**
   * Every shot for the gallery, primary first. A product with a single image
   * still yields a one-entry array, so the detail page renders as it always has.
   */
  images: string[];
};

/** The catalog columns — deliberately never `SELECT *`, so the image bytes stay behind. */
export const PRODUCT_COLUMNS = `p.id, p.slug, p.sku, p.name, p.price_cents, p.sizes, p.description,
       p.swatch_start, p.swatch_end, p.image_url,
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
};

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

  const [rows] = await getDb().query<(RowDataPacket & { id: string; product_id: string })[]>(
    `SELECT id, product_id
     FROM product_gallery_images
     WHERE product_id IN (?)
     ORDER BY position ASC, created_at ASC`,
    [productIds]
  );

  for (const row of rows) {
    const images = byProduct.get(row.product_id) ?? [];
    images.push({ id: row.id, url: galleryImageUrl(row.id) });
    byProduct.set(row.product_id, images);
  }
  return byProduct;
}

function toProduct(row: ProductRow, gallery: GalleryImage[] = []): Product {
  const primary = productImageUrl(row);
  const galleryUrls = gallery.map((shot) => shot.url);
  const images = primary ? [primary, ...galleryUrls] : galleryUrls;
  // A product uploaded with gallery shots but no main photo still gets a cover.
  const image = images[0];

  return {
    slug: row.slug,
    sku: row.sku,
    name: row.name,
    price: row.price_cents / 100,
    sizes: parseSizes(row.sizes),
    description: row.description,
    swatch: [row.swatch_start, row.swatch_end],
    image,
    images,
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
