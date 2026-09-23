export type Product = {
  slug: string;
  sku: string;
  name: string;
  price: number;
  sizes: readonly string[];
  description: string;
  swatch: readonly [string, string];
  image?: string;
  images: string[];
};

type ProductDefinition = Omit<Product, "images">;

const definitions: ProductDefinition[] = [
  {
    slug: "midnight-bloom-jacket",
    sku: "SV-101",
    name: "Midnight Bloom Jacket",
    price: 290,
    sizes: ["Small", "Medium", "Large"],
    description: "Refined statement piece featuring rich floral detailing and structured elegance.",
    swatch: ["#1b2350", "#c96a3a"],
  },
  {
    slug: "ivory-bloom-jacket",
    sku: "SV-103",
    name: "Ivory Bloom Jacket",
    price: 290,
    sizes: ["Small", "Medium", "Large"],
    description: "Delicate detailing balanced with clean structure for a timeless refined look.",
    swatch: ["#e9dfc9", "#b5502f"],
    image: "/images/products/sv-103-ivory-bloom-jacket.jpg",
  },
  {
    slug: "ivory-horizon-coat",
    sku: "SV-105",
    name: "Ivory Horizon Coat",
    price: 320,
    sizes: ["Small", "Medium", "Large"],
    description: "Graceful longline piece blending soft tones with subtle pattern and movement.",
    swatch: ["#e5ddc8", "#7c6a4e"],
    image: "/images/products/sv-105-ivory-horizon-coat.jpg",
  },
  {
    slug: "royal-garnet-jacket",
    sku: "SV-106",
    name: "Royal Garnet Jacket",
    price: 320,
    sizes: ["Small", "Medium", "Large"],
    description: "Rich texture and intricate detailing brought together in a striking elegant design.",
    swatch: ["#5c1420", "#c6a76b"],
    image: "/images/products/sv-106-royal-garnet-jacket.jpg",
  },
  {
    slug: "olive-regal-jacket",
    sku: "SV-107",
    name: "Olive Regal Jacket",
    price: 320,
    sizes: ["Small", "Medium", "Large"],
    description: "A statement of quiet strength and refined detail, with deep earthy tones and intricate pattern work.",
    swatch: ["#3c3d24", "#c6a76b"],
    image: "/images/products/sv-107-olive-regal-jacket.jpg",
  },
  {
    slug: "royal-blue-statement-jacket",
    sku: "SV-108",
    name: "Royal Blue Statement Jacket",
    price: 320,
    sizes: ["Small", "Medium", "Large"],
    description: "Bold yet graceful, this rich-toned jacket brings presence to any setting.",
    swatch: ["#1a2a7a", "#c6a76b"],
    image: "/images/products/sv-108-royal-blue-statement-jacket.jpg",
  },
  {
    slug: "amethyst-purple-jacket",
    sku: "SV-109",
    name: "Amethyst Purple Jacket",
    price: 340,
    sizes: ["Small", "Medium", "Large"],
    description: "Rich in tone and detail, offering a refined and expressive look.",
    swatch: ["#3f1f52", "#c6a76b"],
    image: "/images/products/sv-109-amethyst-purple-jacket.jpg",
  },
  {
    slug: "heritage-brown-jacket",
    sku: "SV-110",
    name: "Heritage Brown Jacket",
    price: 330,
    sizes: ["Small", "Medium", "Large"],
    description: "Classic heritage patterns with warmth, depth, and timeless character.",
    swatch: ["#4a2f1f", "#d8c3a0"],
  },
  {
    slug: "crimson-garden-jacket",
    sku: "SV-111 (unconfirmed)",
    name: "Crimson Garden Jacket",
    price: 290,
    sizes: ["Small", "Medium", "Large"],
    description: "A vibrant expression of elegance with floral detailing against a striking red base.",
    swatch: ["#a3162b", "#e8c88a"],
    image: "/images/products/crimson-garden-jacket.jpg",
  },
];

const products: Product[] = definitions.map((product) => ({
  ...product,
  images: product.image ? [product.image] : [],
}));

export async function getProducts(): Promise<Product[]> {
  return products;
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  return products.find((product) => product.slug === slug);
}
