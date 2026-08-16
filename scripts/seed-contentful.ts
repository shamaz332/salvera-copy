/**
 * One-off migration: pushes the catalog that used to live in src/lib/products.ts
 * into Contentful as `product` entries, uploading each product's local photo as
 * a Contentful Asset along the way.
 *
 * Requires the `product` and `order` content types to already exist in the space
 * (create them by hand in the Contentful web UI first — see the plan/setup notes).
 *
 * Usage: npm run seed:contentful   (reads CONTENTFUL_* from .env.local)
 */
import { createClient, type PlainClientAPI } from "contentful-management";
import { createReadStream } from "node:fs";
import path from "node:path";

type SeedProduct = {
  slug: string;
  sku: string;
  name: string;
  price: number;
  sizes: string[];
  description: string;
  swatch: [string, string];
  image?: string;
  notes?: string;
};

const products: SeedProduct[] = [
  {
    slug: "midnight-bloom-jacket",
    sku: "SV-101",
    name: "Midnight Bloom Jacket",
    price: 290,
    sizes: ["Small", "Medium", "Large"],
    description:
      "Refined statement piece featuring rich floral detailing and structured elegance.",
    swatch: ["#1b2350", "#c96a3a"],
  },
  {
    slug: "ivory-bloom-jacket",
    sku: "SV-103",
    name: "Ivory Bloom Jacket",
    price: 290,
    sizes: ["Small", "Medium", "Large"],
    description:
      "Delicate detailing balanced with clean structure for a timeless refined look.",
    swatch: ["#e9dfc9", "#b5502f"],
    image: "/images/products/sv-103-ivory-bloom-jacket.jpg",
  },
  {
    slug: "ivory-horizon-coat",
    sku: "SV-105",
    name: "Ivory Horizon Coat",
    price: 320,
    sizes: ["Small", "Medium", "Large"],
    description:
      "Graceful longline piece blending soft tones with subtle pattern and movement.",
    swatch: ["#e5ddc8", "#7c6a4e"],
    image: "/images/products/sv-105-ivory-horizon-coat.jpg",
  },
  {
    slug: "royal-garnet-jacket",
    sku: "SV-106",
    name: "Royal Garnet Jacket",
    price: 320,
    sizes: ["Small", "Medium", "Large"],
    description:
      "Rich texture and intricate detailing brought together in a striking elegant design.",
    swatch: ["#5c1420", "#c6a76b"],
    image: "/images/products/sv-106-royal-garnet-jacket.jpg",
  },
  {
    slug: "olive-regal-jacket",
    sku: "SV-107",
    name: "Olive Regal Jacket",
    price: 320,
    sizes: ["Small", "Medium", "Large"],
    description:
      "A statement of quiet strength and refined detail. The Olive Regal Jacket blends deep, earthy tones with intricate pattern work, creating a look that feels both powerful and effortlessly elegant.",
    swatch: ["#3c3d24", "#c6a76b"],
    image: "/images/products/sv-107-olive-regal-jacket.jpg",
  },
  {
    slug: "royal-blue-statement-jacket",
    sku: "SV-108",
    name: "Royal Blue Statement Jacket",
    price: 320,
    sizes: ["Small", "Medium", "Large"],
    description:
      "Bold yet graceful, the Royal Blue Jacket captures attention through its rich tone and refined design. A piece that brings presence to any setting — striking, polished, and timeless.",
    swatch: ["#1a2a7a", "#c6a76b"],
    image: "/images/products/sv-108-royal-blue-statement-jacket.jpg",
  },
  {
    slug: "amethyst-purple-jacket",
    sku: "SV-109",
    name: "Amethyst Purple Jacket",
    price: 340,
    sizes: ["Small", "Medium", "Large"],
    description:
      "Rich in tone and detail, the Amethyst Purple Jacket offers a refined and expressive look. Designed for moments where elegance meets individuality.",
    swatch: ["#3f1f52", "#c6a76b"],
    image: "/images/products/sv-109-amethyst-purple-jacket.jpg",
  },
  {
    slug: "heritage-brown-jacket",
    sku: "SV-110",
    name: "Heritage Brown Jacket",
    price: 330,
    sizes: ["Small", "Medium", "Large"],
    description:
      "Inspired by classic heritage patterns, the Heritage Brown Jacket brings warmth, depth, and timeless character. A distinctive piece that reflects tradition with a modern, tailored finish.",
    swatch: ["#4a2f1f", "#d8c3a0"],
    image: "/images/products/sv-110-heritage-brown-jacket.jpg",
  },
  {
    slug: "crimson-garden-jacket",
    sku: "SV-111 (unconfirmed)",
    name: "Crimson Garden Jacket",
    price: 290,
    sizes: ["Small", "Medium", "Large"],
    description:
      "A vibrant expression of elegance, this piece features soft floral detailing set against a striking red base. Designed to bring warmth, confidence, and individuality, it offers a refined balance between bold design and timeless wearability.",
    swatch: ["#a3162b", "#e8c88a"],
    image: "/images/products/crimson-garden-jacket.jpg",
    notes:
      "Source material also labelled this SKU as SV-106, clashing with the Royal Garnet Jacket. Placeholder SKU pending client confirmation.",
  },
];

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var: ${name}`);
  return value;
}

async function uploadImage(client: PlainClientAPI, product: SeedProduct) {
  const relativePath = product.image!.replace(/^\//, "");
  const filePath = path.join(process.cwd(), "public", relativePath);
  const fileName = path.basename(filePath);
  const contentType = fileName.endsWith(".png") ? "image/png" : "image/jpeg";

  const upload = await client.upload.create({}, { file: createReadStream(filePath) });
  const asset = await client.asset.create(
    {},
    {
      fields: {
        title: { "en-US": product.name },
        file: {
          "en-US": {
            contentType,
            fileName,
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

async function run() {
  const spaceId = requireEnv("CONTENTFUL_SPACE_ID");
  const managementToken = requireEnv("CONTENTFUL_MANAGEMENT_TOKEN");
  const environmentId = process.env.CONTENTFUL_ENVIRONMENT || "master";

  const client = createClient(
    { accessToken: managementToken },
    { defaults: { spaceId, environmentId } }
  );

  for (const product of products) {
    console.log(`Seeding ${product.slug}...`);

    const imageLink = product.image
      ? await uploadImage(client, product)
      : undefined;

    const entry = await client.entry.create(
      { contentTypeId: "product" },
      {
        fields: {
          slug: { "en-US": product.slug },
          sku: { "en-US": product.sku },
          name: { "en-US": product.name },
          price: { "en-US": product.price },
          sizes: { "en-US": product.sizes },
          description: { "en-US": product.description },
          swatchStart: { "en-US": product.swatch[0] },
          swatchEnd: { "en-US": product.swatch[1] },
          ...(imageLink ? { image: { "en-US": imageLink } } : {}),
          ...(product.notes ? { notes: { "en-US": product.notes } } : {}),
        },
      }
    );
    await client.entry.publish({ entryId: entry.sys.id }, entry);
    console.log(`  -> published (${entry.sys.id})`);
  }

  console.log(`Done. Seeded ${products.length} products.`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
