import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/products";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

const STATIC_ROUTES = [
  "",
  "/collection",
  "/about",
  "/styling",
  "/contact",
  "/returns",
  "/privacy-policy",
  "/terms",
  "/cookie-policy",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();

  const staticEntries = STATIC_ROUTES.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
  }));

  const productEntries = products.map((product) => ({
    url: `${SITE_URL}/collection/${product.slug}`,
    lastModified: new Date(),
  }));

  return [...staticEntries, ...productEntries];
}
