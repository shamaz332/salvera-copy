"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { sendOrderDispatchedEmail } from "@/lib/mailer";
import { isOrderStatus, updateOrderStatus } from "@/lib/orders";
import {
  createProduct,
  deleteProduct,
  DuplicateSlugError,
  updateProduct,
  type ProductInput,
} from "@/lib/products-admin";
import { isProductCategory } from "@/lib/products";

export type ProductFormState = {
  error: string | null;
};

const MAX_IMAGE_BYTES = 6 * 1024 * 1024;
const MAX_VIDEO_BYTES = 25 * 1024 * 1024;
const MAX_GALLERY_UPLOADS = 8;
// The whole form has to fit under the server action body limit in next.config.ts.
const MAX_TOTAL_UPLOAD_BYTES = 28 * 1024 * 1024;

function fail(message: string): ProductFormState {
  return { error: message };
}

function parseSizes(rawSizes: string): string[] {
  return rawSizes
    .split(",")
    .map((size) => size.trim())
    .filter(Boolean);
}

/**
 * The collection pages are prerendered from the catalog, so every product write
 * has to invalidate them or the storefront keeps serving the old build. The
 * detail route is revalidated by pattern to also cover a renamed slug.
 */
function revalidateStorefront(): void {
  revalidatePath("/collection");
  revalidatePath("/collection/[slug]", "page");
  revalidatePath("/sitemap.xml");
}

/** Shared by create and update: returns the parsed input, or the error state to render. */
async function parseProductForm(
  formData: FormData
): Promise<{ input: ProductInput } | { error: ProductFormState }> {
  const slug = String(formData.get("slug") ?? "").trim();
  const sku = String(formData.get("sku") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const price = Number(formData.get("price") ?? 0);
  const sizes = parseSizes(String(formData.get("sizes") ?? ""));
  const description = String(formData.get("description") ?? "").trim();
  const categoryRaw = String(formData.get("category") ?? "").trim();
  const swatchStart = String(formData.get("swatchStart") ?? "").trim();
  const swatchEnd = String(formData.get("swatchEnd") ?? "").trim();
  const imageFile = formData.get("image");
  const imageUrlRaw = String(formData.get("imageUrl") ?? "").trim();
  // An empty file input still submits one zero-byte entry, so drop those.
  const galleryFiles = formData
    .getAll("galleryImages")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);
  const galleryUrls = String(formData.get("galleryUrls") ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const removeGalleryImageIds = formData
    .getAll("removeGalleryImage")
    .map((value) => String(value).trim())
    .filter(Boolean);

  if (!slug || !sku || !name || !description) {
    return { error: fail("Fill in the required product fields.") };
  }

  // The slug becomes the product's public URL, so it can't carry spaces or slashes.
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return {
      error: fail("The slug can only use lowercase letters, numbers and hyphens."),
    };
  }

  if (!Number.isFinite(price) || price <= 0) {
    return { error: fail("Enter a valid product price.") };
  }

  if (sizes.length === 0) {
    return { error: fail("Add at least one size, separated by commas.") };
  }

  if (!swatchStart || !swatchEnd) {
    return { error: fail("Provide both swatch colors.") };
  }

  if (!isProductCategory(categoryRaw)) {
    return { error: fail("Pick a category — Women, Men or Accessories.") };
  }
  const category = categoryRaw;

  let image: ProductInput["image"];
  if (imageFile instanceof File && imageFile.size > 0) {
    if (!imageFile.type.startsWith("image/")) {
      return { error: fail("The product image must be an image file.") };
    }
    // Kept under the server action body limit in next.config.ts, so an oversized
    // photo gets this message instead of an opaque request failure.
    if (imageFile.size > MAX_IMAGE_BYTES) {
      return { error: fail("The product image must be 6MB or smaller.") };
    }
    image = {
      bytes: Buffer.from(await imageFile.arrayBuffer()),
      contentType: imageFile.type,
    };
  }

  if (galleryFiles.length > MAX_GALLERY_UPLOADS) {
    return { error: fail(`Upload at most ${MAX_GALLERY_UPLOADS} gallery images at a time.`) };
  }

  const galleryImages: ProductInput["galleryImages"] = [];
  for (const file of galleryFiles) {
    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");
    if (!isImage && !isVideo) {
      return { error: fail(`"${file.name}" is not an image or video file.`) };
    }
    const limit = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    if (file.size > limit) {
      return {
        error: fail(
          `"${file.name}" is larger than ${isVideo ? "25MB" : "6MB"}.`
        ),
      };
    }
    galleryImages.push({
      bytes: Buffer.from(await file.arrayBuffer()),
      contentType: file.type,
    });
  }

  const totalBytes =
    (image?.bytes.byteLength ?? 0) +
    galleryImages.reduce((sum, upload) => sum + upload.bytes.byteLength, 0);
  if (totalBytes > MAX_TOTAL_UPLOAD_BYTES) {
    return {
      error: fail("These files add up to more than 28MB — upload them in smaller batches, or paste a URL instead."),
    };
  }

  // Validate pasted URLs: http(s) only, at most 1024 chars (the column cap).
  for (const url of galleryUrls) {
    if (!/^https?:\/\/\S+$/i.test(url) || url.length > 1024) {
      return { error: fail(`"${url.slice(0, 60)}…" is not a valid http(s) URL.`) };
    }
  }

  let imageUrl: ProductInput["imageUrl"];
  if (imageUrlRaw) {
    if (!/^https?:\/\/\S+$/i.test(imageUrlRaw) || imageUrlRaw.length > 512) {
      return { error: fail("Main image URL must be a valid http(s) URL.") };
    }
    imageUrl = imageUrlRaw;
  }
  // "clearImageUrl" is a hidden checkbox the form sends when the admin asked
  // to wipe a previously-set URL. The field is only meaningful on edit.
  if (!imageUrl && formData.get("clearImageUrl") === "1") {
    imageUrl = null;
  }

  return {
    input: {
      slug,
      sku,
      name,
      price,
      sizes,
      description,
      category,
      swatchStart,
      swatchEnd,
      image,
      imageUrl,
      galleryImages,
      galleryUrls,
      removeGalleryImageIds,
    },
  };
}

export async function createProductAction(
  _prevState: ProductFormState,
  formData: FormData
): Promise<ProductFormState | never> {
  await requireUser("admin");

  const parsed = await parseProductForm(formData);
  if ("error" in parsed) return parsed.error;

  try {
    await createProduct(parsed.input);
  } catch (error) {
    if (error instanceof DuplicateSlugError) return fail(error.message);
    throw error;
  }

  revalidateStorefront();
  redirect("/admin?product=created");
}

export async function updateProductAction(
  _prevState: ProductFormState,
  formData: FormData
): Promise<ProductFormState | never> {
  await requireUser("admin");

  const productId = String(formData.get("productId") ?? "").trim();
  if (!productId) {
    return fail("Missing product reference — reopen the product and try again.");
  }

  const parsed = await parseProductForm(formData);
  if ("error" in parsed) return parsed.error;

  let saved: boolean;
  try {
    saved = await updateProduct(productId, parsed.input);
  } catch (error) {
    if (error instanceof DuplicateSlugError) return fail(error.message);
    throw error;
  }

  if (!saved) {
    return fail("That product no longer exists.");
  }

  revalidateStorefront();
  redirect("/admin?product=updated");
}

export async function deleteProductAction(
  _prevState: ProductFormState,
  formData: FormData
): Promise<ProductFormState | never> {
  await requireUser("admin");

  const productId = String(formData.get("productId") ?? "").trim();
  if (!productId) {
    return fail("Missing product reference — reopen the product and try again.");
  }

  const deletedSlug = await deleteProduct(productId);
  if (!deletedSlug) {
    return fail("That product no longer exists.");
  }

  revalidateStorefront();
  redirect("/admin?product=deleted");
}

export type OrderStatusState = {
  error: string | null;
  message: string | null;
};

export async function updateOrderStatusAction(
  _prevState: OrderStatusState,
  formData: FormData
): Promise<OrderStatusState | never> {
  await requireUser("admin");

  const orderNumber = String(formData.get("orderNumber") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();

  if (!orderNumber) {
    return { error: "Missing order reference.", message: null };
  }

  if (!isOrderStatus(status)) {
    return { error: "Pick a valid order status.", message: null };
  }

  const previous = await updateOrderStatus(orderNumber, status);
  if (!previous) {
    return { error: "That order no longer exists.", message: null };
  }

  // Only on the transition into "dispatched", so re-saving the same status (or
  // correcting a later one back) doesn't email the customer twice.
  let outcome = "order=updated";
  if (status === "dispatched" && previous.status !== "dispatched") {
    try {
      await sendOrderDispatchedEmail({
        to: previous.customerEmail,
        name: previous.customerName,
        orderNumber: previous.orderNumber,
        shippingAddress: previous.shippingAddress,
      });
      outcome = "order=dispatched";
    } catch (err) {
      console.error(`Failed to send dispatch email for ${orderNumber}`, err);
      outcome = "order=dispatched-nomail";
    }
  }

  revalidatePath("/account");

  // Redirect rather than returning a message: the re-render that comes back with a
  // plain action result was arriving with the pre-save status, which snapped the
  // picker back to the old value. A redirect re-renders /admin from live data.
  redirect(`/admin?${outcome}`);
}
