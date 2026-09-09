import "server-only";

import { Readable } from "node:stream";
import { revalidateTag } from "next/cache";
import { contentfulAssetUrl, getManagementClient } from "./contentful";

export type ProductImageUpload = {
  buffer: Buffer;
  contentType: string;
  fileName: string;
};

export type ProductInput = {
  slug: string;
  sku: string;
  name: string;
  price: number;
  sizes: string[];
  description: string;
  swatchStart: string;
  swatchEnd: string;
  image?: ProductImageUpload;
  /** Additional shots. Replaces the existing gallery when non-empty on an update. */
  gallery?: ProductImageUpload[];
};

/** A product as the admin dashboard sees it — includes the Contentful entry id needed to edit it. */
export type AdminProduct = {
  entryId: string;
  slug: string;
  sku: string;
  name: string;
  price: number;
  sizes: string[];
  description: string;
  swatchStart: string;
  swatchEnd: string;
  imageUrl?: string;
  galleryUrls: string[];
};

type Localized<T> = { "en-US": T } | undefined;

type ManagementProductFields = {
  slug?: Localized<string>;
  sku?: Localized<string>;
  name?: Localized<string>;
  price?: Localized<number>;
  sizes?: Localized<string[]>;
  description?: Localized<string>;
  swatchStart?: Localized<string>;
  swatchEnd?: Localized<string>;
  image?: Localized<{ sys: { id: string } }>;
  gallery?: Localized<{ sys: { id: string } }[]>;
};

function localized<T>(field: Localized<T>): T | undefined {
  return field?.["en-US"];
}

async function uploadProductAsset(
  client: ReturnType<typeof getManagementClient>,
  image: ProductImageUpload,
  title: string
) {
  const upload = await client.upload.create({}, { file: Readable.from(image.buffer) });
  const asset = await client.asset.create(
    {},
    {
      fields: {
        title: { "en-US": title },
        file: {
          "en-US": {
            contentType: image.contentType,
            fileName: image.fileName,
            uploadFrom: {
              sys: { type: "Link", linkType: "Upload", id: upload.sys.id },
            },
          },
        },
      },
    }
  );

  const processed = await client.asset.processForAllLocales({}, asset);
  const published = await client.asset.publish({ assetId: processed.sys.id }, processed);
  return {
    sys: { type: "Link" as const, linkType: "Asset" as const, id: published.sys.id },
  };
}

function productFields(input: ProductInput) {
  return {
    slug: { "en-US": input.slug },
    sku: { "en-US": input.sku },
    name: { "en-US": input.name },
    price: { "en-US": input.price },
    sizes: { "en-US": input.sizes },
    description: { "en-US": input.description },
    swatchStart: { "en-US": input.swatchStart },
    swatchEnd: { "en-US": input.swatchEnd },
  };
}

/** Uploads sequentially — Contentful rate-limits bursts of asset processing. */
async function uploadGallery(
  client: ReturnType<typeof getManagementClient>,
  gallery: ProductImageUpload[] | undefined,
  title: string
) {
  if (!gallery?.length) return undefined;

  const links = [];
  for (const image of gallery) {
    links.push(await uploadProductAsset(client, image, title));
  }
  return links;
}

export async function createContentfulProduct(input: ProductInput): Promise<string> {
  const client = getManagementClient();
  const image = input.image ? await uploadProductAsset(client, input.image, input.name) : undefined;
  const gallery = await uploadGallery(client, input.gallery, input.name);

  const entry = await client.entry.create(
    { contentTypeId: "product" },
    {
      fields: {
        ...productFields(input),
        ...(image ? { image: { "en-US": image } } : {}),
        ...(gallery ? { gallery: { "en-US": gallery } } : {}),
      },
    }
  );

  await client.entry.publish({ entryId: entry.sys.id }, entry);
  revalidateTag("products", "max");
  return entry.sys.id;
}

export async function updateContentfulProduct(entryId: string, input: ProductInput): Promise<void> {
  const client = getManagementClient();
  const entry = await client.entry.get({ entryId });
  const image = input.image ? await uploadProductAsset(client, input.image, input.name) : undefined;
  const gallery = await uploadGallery(client, input.gallery, input.name);

  const updated = await client.entry.update(
    { entryId },
    {
      ...entry,
      fields: {
        // Spread the existing fields first so an image left untouched (and any field
        // this form doesn't manage) survives the update.
        ...entry.fields,
        ...productFields(input),
        ...(image ? { image: { "en-US": image } } : {}),
        // Only replaced when new files were chosen, so saving the form without
        // touching the gallery input keeps the existing shots.
        ...(gallery ? { gallery: { "en-US": gallery } } : {}),
      },
    }
  );

  await client.entry.publish({ entryId }, updated);
  revalidateTag("products", "max");
}

/**
 * Reads products through the Management API rather than `getProducts()` so the admin
 * gets entry ids (needed to edit) and sees drafts, not just published entries.
 */
export async function listAdminProducts(): Promise<AdminProduct[]> {
  const client = getManagementClient();
  const { items } = await client.entry.getMany({
    query: { content_type: "product", limit: 200, order: "-sys.updatedAt" },
  });

  const assetIds = items
    .flatMap((entry) => {
      const fields = entry.fields as ManagementProductFields;
      return [
        localized(fields.image)?.sys.id,
        ...(localized(fields.gallery) ?? []).map((link) => link.sys.id),
      ];
    })
    .filter((id): id is string => Boolean(id));

  const assetUrlById = new Map<string, string>();
  if (assetIds.length > 0) {
    const { items: assets } = await client.asset.getMany({
      query: { "sys.id[in]": assetIds.join(","), limit: 200 },
    });
    for (const asset of assets) {
      const url = asset.fields.file?.["en-US"]?.url;
      if (url) assetUrlById.set(asset.sys.id, contentfulAssetUrl(url));
    }
  }

  return items.map((entry) => {
    const fields = entry.fields as ManagementProductFields;
    const imageId = localized(fields.image)?.sys.id;

    return {
      entryId: entry.sys.id,
      slug: localized(fields.slug) ?? "",
      sku: localized(fields.sku) ?? "",
      name: localized(fields.name) ?? "",
      price: localized(fields.price) ?? 0,
      sizes: localized(fields.sizes) ?? [],
      description: localized(fields.description) ?? "",
      swatchStart: localized(fields.swatchStart) ?? "",
      swatchEnd: localized(fields.swatchEnd) ?? "",
      imageUrl: imageId ? assetUrlById.get(imageId) : undefined,
      galleryUrls: (localized(fields.gallery) ?? [])
        .map((link) => assetUrlById.get(link.sys.id))
        .filter((url): url is string => Boolean(url)),
    };
  });
}

export async function getAdminProduct(entryId: string): Promise<AdminProduct | null> {
  const products = await listAdminProducts();
  return products.find((product) => product.entryId === entryId) ?? null;
}

export async function deleteContentfulProduct(entryId: string): Promise<void> {
  const client = getManagementClient();
  const entry = await client.entry.get({ entryId });
  const entryFields = entry.fields as ManagementProductFields;
  const ownedAssetIds = [
    localized(entryFields.image)?.sys.id,
    ...(localized(entryFields.gallery) ?? []).map((link) => link.sys.id),
  ].filter((id): id is string => Boolean(id));

  // An entry has to be unpublished before it can be deleted; a draft has nothing
  // to unpublish, hence the tolerated failure.
  try {
    await client.entry.unpublish({ entryId });
  } catch {
    // already a draft
  }
  await client.entry.delete({ entryId });

  if (ownedAssetIds.length === 0) {
    revalidateTag("products", "max");
    return;
  }

  // Contentful keeps images behind as orphaned assets otherwise — but only remove
  // ones no surviving product still points at, via either field.
  const { items } = await client.entry.getMany({
    query: { content_type: "product", limit: 200 },
  });
  const stillReferenced = new Set(
    items.flatMap((item) => {
      const fields = item.fields as ManagementProductFields;
      return [
        localized(fields.image)?.sys.id,
        ...(localized(fields.gallery) ?? []).map((link) => link.sys.id),
      ].filter((id): id is string => Boolean(id));
    })
  );

  for (const assetId of ownedAssetIds) {
    if (stillReferenced.has(assetId)) continue;
    try {
      await client.asset.unpublish({ assetId });
    } catch {
      // already a draft
    }
    await client.asset.delete({ assetId });
  }

  revalidateTag("products", "max");
}
