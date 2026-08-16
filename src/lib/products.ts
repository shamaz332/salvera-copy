import { contentfulAssetUrl, fetchEntries } from "./contentful";

export type Product = {
  slug: string;
  sku: string;
  name: string;
  price: number;
  sizes: readonly string[];
  description: string;
  /** Placeholder swatch gradient until real product photography is supplied. */
  swatch: readonly [string, string];
  /** Falls back to the swatch gradient when absent. */
  image?: string;
};

type ProductAssetLink = {
  sys: { id: string; type: "Link"; linkType: "Asset" };
};

type ProductFields = {
  slug: string;
  sku: string;
  name: string;
  price: number;
  sizes: string[];
  description: string;
  swatchStart: string;
  swatchEnd: string;
  image?: ProductAssetLink;
};

function resolveImageUrl(
  link: ProductAssetLink | undefined,
  assets: { sys: { id: string }; fields: { file: { url: string } } }[] = []
): string | undefined {
  if (!link) return undefined;
  const asset = assets.find((a) => a.sys.id === link.sys.id);
  return asset ? contentfulAssetUrl(asset.fields.file.url) : undefined;
}

export async function getProducts(): Promise<Product[]> {
  const { items, includes } = await fetchEntries<ProductFields>("product", {
    tags: ["products"],
    revalidate: 3600,
  });

  return items.map(({ fields }) => ({
    slug: fields.slug,
    sku: fields.sku,
    name: fields.name,
    price: fields.price,
    sizes: fields.sizes,
    description: fields.description,
    swatch: [fields.swatchStart, fields.swatchEnd] as const,
    image: resolveImageUrl(fields.image, includes?.Asset),
  }));
}

export async function getProductBySlug(
  slug: string
): Promise<Product | undefined> {
  const products = await getProducts();
  return products.find((product) => product.slug === slug);
}
