import mysql from "mysql2/promise";
import { randomUUID } from "node:crypto";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var: ${name}`);
  return value;
}

type SeedProduct = {
  slug: string;
  sku: string;
  name: string;
  price: number;
  sizes: string[];
  description: string;
  swatchStart: string;
  swatchEnd: string;
  imageUrl?: string;
};

// The catalogue as it was hard-coded in src/lib/products.ts before products moved
// into MySQL. Re-running this script is safe: existing rows are matched by slug and
// left alone, so edits made in the admin dashboard are never overwritten.
const products: SeedProduct[] = [
  {
    slug: "midnight-bloom-jacket",
    sku: "SV-101",
    name: "Midnight Bloom Jacket",
    price: 290,
    sizes: ["Small", "Medium", "Large"],
    description: "Refined statement piece featuring rich floral detailing and structured elegance.",
    swatchStart: "#1b2350",
    swatchEnd: "#c96a3a",
  },
  {
    slug: "ivory-bloom-jacket",
    sku: "SV-103",
    name: "Ivory Bloom Jacket",
    price: 290,
    sizes: ["Small", "Medium", "Large"],
    description: "Delicate detailing balanced with clean structure for a timeless refined look.",
    swatchStart: "#e9dfc9",
    swatchEnd: "#b5502f",
    imageUrl: "/images/products/sv-103-ivory-bloom-jacket.jpg",
  },
  {
    slug: "ivory-horizon-coat",
    sku: "SV-105",
    name: "Ivory Horizon Coat",
    price: 320,
    sizes: ["Small", "Medium", "Large"],
    description: "Graceful longline piece blending soft tones with subtle pattern and movement.",
    swatchStart: "#e5ddc8",
    swatchEnd: "#7c6a4e",
    imageUrl: "/images/products/sv-105-ivory-horizon-coat.jpg",
  },
  {
    slug: "royal-garnet-jacket",
    sku: "SV-106",
    name: "Royal Garnet Jacket",
    price: 320,
    sizes: ["Small", "Medium", "Large"],
    description: "Rich texture and intricate detailing brought together in a striking elegant design.",
    swatchStart: "#5c1420",
    swatchEnd: "#c6a76b",
    imageUrl: "/images/products/sv-106-royal-garnet-jacket.jpg",
  },
  {
    slug: "olive-regal-jacket",
    sku: "SV-107",
    name: "Olive Regal Jacket",
    price: 320,
    sizes: ["Small", "Medium", "Large"],
    description:
      "A statement of quiet strength and refined detail, with deep earthy tones and intricate pattern work.",
    swatchStart: "#3c3d24",
    swatchEnd: "#c6a76b",
    imageUrl: "/images/products/sv-107-olive-regal-jacket.jpg",
  },
  {
    slug: "royal-blue-statement-jacket",
    sku: "SV-108",
    name: "Royal Blue Statement Jacket",
    price: 320,
    sizes: ["Small", "Medium", "Large"],
    description: "Bold yet graceful, this rich-toned jacket brings presence to any setting.",
    swatchStart: "#1a2a7a",
    swatchEnd: "#c6a76b",
    imageUrl: "/images/products/sv-108-royal-blue-statement-jacket.jpg",
  },
  {
    slug: "amethyst-purple-jacket",
    sku: "SV-109",
    name: "Amethyst Purple Jacket",
    price: 340,
    sizes: ["Small", "Medium", "Large"],
    description: "Rich in tone and detail, offering a refined and expressive look.",
    swatchStart: "#3f1f52",
    swatchEnd: "#c6a76b",
    imageUrl: "/images/products/sv-109-amethyst-purple-jacket.jpg",
  },
  {
    slug: "heritage-brown-jacket",
    sku: "SV-110",
    name: "Heritage Brown Jacket",
    price: 330,
    sizes: ["Small", "Medium", "Large"],
    description: "Classic heritage patterns with warmth, depth, and timeless character.",
    swatchStart: "#4a2f1f",
    swatchEnd: "#d8c3a0",
  },
  {
    slug: "crimson-garden-jacket",
    sku: "SV-111 (unconfirmed)",
    name: "Crimson Garden Jacket",
    price: 290,
    sizes: ["Small", "Medium", "Large"],
    description: "A vibrant expression of elegance with floral detailing against a striking red base.",
    swatchStart: "#a3162b",
    swatchEnd: "#e8c88a",
    imageUrl: "/images/products/crimson-garden-jacket.jpg",
  },
];

async function run() {
  const pool = mysql.createPool(requireEnv("DATABASE_URL"));

  let inserted = 0;
  for (const [index, product] of products.entries()) {
    const [result] = await pool.execute<mysql.ResultSetHeader>(
      `INSERT IGNORE INTO products
         (id, slug, sku, name, price_cents, sizes, description, swatch_start, swatch_end, image_url, position)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        randomUUID(),
        product.slug,
        product.sku,
        product.name,
        Math.round(product.price * 100),
        JSON.stringify(product.sizes),
        product.description,
        product.swatchStart,
        product.swatchEnd,
        product.imageUrl ?? null,
        index,
      ]
    );
    if (result.affectedRows > 0) inserted += 1;
  }

  await pool.end();
  console.log(
    `Product catalogue ready — ${inserted} inserted, ${products.length - inserted} already present.`
  );
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
