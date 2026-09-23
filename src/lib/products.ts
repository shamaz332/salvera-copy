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

function toProduct(row: ProductRow): Product {
  const image = productImageUrl(row);

  return {
    slug: row.slug,
    sku: row.sku,
    name: row.name,
    price: row.price_cents / 100,
    sizes: parseSizes(row.sizes),
    description: row.description,
    swatch: [row.swatch_start, row.swatch_end],
    image,
    images: image ? [image] : [],
  };
}

export async function getProducts(): Promise<Product[]> {
  const [rows] = await getDb().query<ProductRow[]>(
    `SELECT ${PRODUCT_COLUMNS}
     FROM products p
     LEFT JOIN product_images i ON i.product_id = p.id
     ORDER BY p.position ASC, p.created_at ASC`
  );

  return rows.map(toProduct);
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
  return row ? toProduct(row) : undefined;
}
