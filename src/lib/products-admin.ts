import "server-only";

import { randomUUID } from "node:crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { getDb } from "./db";
import {
  getGalleryImages,
  isProductCategory,
  PRODUCT_COLUMNS,
  parseSizes,
  productImageUrl,
  type GalleryImage,
  type ProductCategory,
  type ProductRow,
} from "./products";

export type ProductImageUpload = {
  bytes: Buffer;
  contentType: string;
};

export type ProductInput = {
  slug: string;
  sku: string;
  name: string;
  price: number;
  sizes: string[];
  description: string;
  category: ProductCategory;
  swatchStart: string;
  swatchEnd: string;
  image?: ProductImageUpload;
  /**
   * External URL for the main image (set by pasting a link to a file hosted on
   * Hostinger file manager, for example). null = clear it, undefined = leave it
   * untouched.
   */
  imageUrl?: string | null;
  /** New gallery shots uploaded as bytes, appended after existing ones. */
  galleryImages: ProductImageUpload[];
  /** New gallery media referenced by URL, appended after uploaded shots. */
  galleryUrls: string[];
  /** Gallery image ids the admin ticked for removal (edit only). */
  removeGalleryImageIds: string[];
};


/** A product as the admin dashboard sees it — includes the row id needed to edit it. */
export type AdminProduct = {
  id: string;
  slug: string;
  sku: string;
  name: string;
  price: number;
  sizes: string[];
  description: string;
  category?: ProductCategory;
  swatchStart: string;
  swatchEnd: string;
  imageUrl?: string;
  gallery: GalleryImage[];
};

/** A slug already taken by another product — surfaced as a form error, not a 500. */
export class DuplicateSlugError extends Error {
  constructor() {
    super("That slug is already used by another product. Pick a different one.");
    this.name = "DuplicateSlugError";
  }
}

function isDuplicateKey(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { code?: string }).code === "ER_DUP_ENTRY"
  );
}

function toAdminProduct(row: ProductRow, gallery: GalleryImage[] = []): AdminProduct {
  return {
    id: row.id,
    slug: row.slug,
    sku: row.sku,
    name: row.name,
    price: row.price_cents / 100,
    sizes: parseSizes(row.sizes),
    description: row.description,
    category: isProductCategory(row.category) ? row.category : undefined,
    swatchStart: row.swatch_start,
    swatchEnd: row.swatch_end,
    imageUrl: productImageUrl(row),
    gallery,
  };
}

export async function listAdminProducts(): Promise<AdminProduct[]> {
  const [rows] = await getDb().query<ProductRow[]>(
    `SELECT ${PRODUCT_COLUMNS}
     FROM products p
     LEFT JOIN product_images i ON i.product_id = p.id
     ORDER BY p.position ASC, p.created_at ASC`
  );

  const galleries = await getGalleryImages(rows.map((row) => row.id));
  return rows.map((row) => toAdminProduct(row, galleries.get(row.id)));
}

export async function getAdminProduct(id: string): Promise<AdminProduct | null> {
  const [rows] = await getDb().execute<ProductRow[]>(
    `SELECT ${PRODUCT_COLUMNS}
     FROM products p
     LEFT JOIN product_images i ON i.product_id = p.id
     WHERE p.id = ?
     LIMIT 1`,
    [id]
  );

  const row = rows[0];
  if (!row) return null;

  const galleries = await getGalleryImages([row.id]);
  return toAdminProduct(row, galleries.get(row.id));
}

/** The raw bytes for the image route handler. Returns null when nothing was uploaded. */
export async function getProductImage(
  id: string
): Promise<{ bytes: Buffer; contentType: string } | null> {
  const [rows] = await getDb().execute<
    (RowDataPacket & { bytes: Buffer; content_type: string })[]
  >(
    `SELECT bytes, content_type
     FROM product_images
     WHERE product_id = ?
     LIMIT 1`,
    [id]
  );

  const row = rows[0];
  return row ? { bytes: row.bytes, contentType: row.content_type } : null;
}

/** Bytes for a gallery shot, looked up by its own id rather than the product's. */
export async function getGalleryImage(
  imageId: string
): Promise<{ bytes: Buffer; contentType: string } | null> {
  const [rows] = await getDb().execute<
    (RowDataPacket & { bytes: Buffer; content_type: string })[]
  >(
    `SELECT bytes, content_type
     FROM product_gallery_images
     WHERE id = ?
     LIMIT 1`,
    [imageId]
  );

  const row = rows[0];
  return row ? { bytes: row.bytes, contentType: row.content_type } : null;
}

async function saveGalleryImages(
  productId: string,
  images: ProductImageUpload[],
  urls: string[]
): Promise<void> {
  if (images.length === 0 && urls.length === 0) return;

  const [positions] = await getDb().execute<(RowDataPacket & { next_position: number })[]>(
    `SELECT COALESCE(MAX(position), -1) + 1 AS next_position
     FROM product_gallery_images
     WHERE product_id = ?`,
    [productId]
  );
  let position = positions[0]?.next_position ?? 0;

  // One insert per photo: a single multi-row insert of several 6MB blobs could
  // run past MySQL's max_allowed_packet. URL-only rows inline alongside — they
  // keep the display order the admin saw in the form.
  for (const image of images) {
    await getDb().execute(
      `INSERT INTO product_gallery_images (id, product_id, position, content_type, bytes)
       VALUES (?, ?, ?, ?, ?)`,
      [randomUUID(), productId, position++, image.contentType, image.bytes]
    );
  }

  for (const url of urls) {
    await getDb().execute(
      `INSERT INTO product_gallery_images (id, product_id, position, url)
       VALUES (?, ?, ?, ?)`,
      [randomUUID(), productId, position++, url]
    );
  }
}

async function removeGalleryImages(productId: string, imageIds: string[]): Promise<void> {
  if (imageIds.length === 0) return;

  // Scoped to the product so a tampered form can't delete another product's shots.
  await getDb().query(
    `DELETE FROM product_gallery_images WHERE product_id = ? AND id IN (?)`,
    [productId, imageIds]
  );
}

async function saveImage(productId: string, image: ProductImageUpload): Promise<void> {
  await getDb().execute(
    `INSERT INTO product_images (product_id, content_type, bytes)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE
       content_type = VALUES(content_type),
       bytes = VALUES(bytes),
       updated_at = CURRENT_TIMESTAMP(6)`,
    [productId, image.contentType, image.bytes]
  );
}

export async function createProduct(input: ProductInput): Promise<string> {
  const id = randomUUID();

  // New products sort to the end of the collection, matching the order they were
  // added. Read first rather than using a subquery: MySQL refuses to select from
  // the same table an INSERT ... VALUES is writing to.
  const [positions] = await getDb().query<(RowDataPacket & { next_position: number })[]>(
    `SELECT COALESCE(MAX(position), -1) + 1 AS next_position FROM products`
  );
  const position = positions[0]?.next_position ?? 0;

  try {
    await getDb().execute<ResultSetHeader>(
      `INSERT INTO products
         (id, slug, sku, name, price_cents, sizes, description, category, swatch_start, swatch_end, image_url, position)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        input.slug,
        input.sku,
        input.name,
        Math.round(input.price * 100),
        JSON.stringify(input.sizes),
        input.description,
        input.category,
        input.swatchStart,
        input.swatchEnd,
        input.imageUrl ?? null,
        position,
      ]
    );
  } catch (error) {
    if (isDuplicateKey(error)) throw new DuplicateSlugError();
    throw error;
  }

  if (input.image) {
    await saveImage(id, input.image);
  }
  await saveGalleryImages(id, input.galleryImages, input.galleryUrls);

  return id;
}

/** Returns false when the product no longer exists (e.g. deleted in another tab). */
export async function updateProduct(id: string, input: ProductInput): Promise<boolean> {
  // Checked up front rather than from the UPDATE's affectedRows, which MySQL
  // reports as rows *changed* — re-saving a form with no edits touches 0 rows
  // and would otherwise look like a product that had been deleted.
  const existing = await getAdminProduct(id);
  if (!existing) return false;

  try {
    await getDb().execute<ResultSetHeader>(
      // image_url only changes when the admin passed one (string) or cleared it
      // (null) — undefined leaves it untouched.
      `UPDATE products
       SET slug = ?, sku = ?, name = ?, price_cents = ?, sizes = ?,
           description = ?, category = ?, swatch_start = ?, swatch_end = ?
           ${input.imageUrl !== undefined ? ", image_url = ?" : ""}
       WHERE id = ?`,
      [
        input.slug,
        input.sku,
        input.name,
        Math.round(input.price * 100),
        JSON.stringify(input.sizes),
        input.description,
        input.category,
        input.swatchStart,
        input.swatchEnd,
        ...(input.imageUrl !== undefined ? [input.imageUrl] : []),
        id,
      ]
    );
  } catch (error) {
    if (isDuplicateKey(error)) throw new DuplicateSlugError();
    throw error;
  }

  // No new file means "keep the current photo", so the image table is left untouched.
  if (input.image) {
    await saveImage(id, input.image);
  }
  await removeGalleryImages(id, input.removeGalleryImageIds);
  await saveGalleryImages(id, input.galleryImages, input.galleryUrls);

  return true;
}

/** Returns the deleted product's slug, or null when it was already gone. */
export async function deleteProduct(id: string): Promise<string | null> {
  const existing = await getAdminProduct(id);
  if (!existing) return null;

  // product_images and product_gallery_images cascade on their foreign keys, so
  // the photos go with the row.
  await getDb().execute(`DELETE FROM products WHERE id = ?`, [id]);

  return existing.slug;
}
