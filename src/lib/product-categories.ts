/**
 * Plain client-safe constants — kept out of products.ts because that module
 * imports "server-only" (it talks to MySQL), which breaks the build when a
 * client component tries to use these category labels.
 */
export const PRODUCT_CATEGORIES = ["women", "men", "accessories"] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const PRODUCT_CATEGORY_LABELS: Record<ProductCategory, string> = {
  women: "Women",
  men: "Men",
  accessories: "Accessories",
};

export function isProductCategory(value: unknown): value is ProductCategory {
  return (
    typeof value === "string" &&
    (PRODUCT_CATEGORIES as readonly string[]).includes(value)
  );
}
