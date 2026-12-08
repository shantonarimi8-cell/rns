export const ADULT_SIZES = ["M", "L", "XL", "XXL"] as const;
export const KIDS_AGE_SIZES = ["2-3", "4-5", "5-6", "7-8", "9-10"] as const;

type ProductSizingDetails = {
  name: string;
  category?: {
    slug?: string;
  };
};

export function getProductSizeOptions(
  product: ProductSizingDetails,
  activeCategory: string | null
): readonly string[] | null {
  const lower = product.name.toLowerCase();
  const catSlug = (product.category?.slug || activeCategory || "").toLowerCase();

  const nonSizedCategories = ["bracelets", "watches", "perfume", "bags"];
  if (nonSizedCategories.includes(catSlug)) return null;

  const nonSizedKeywords = [
    "perfume",
    "oud",
    "watch",
    "bracelet",
    "bag",
    "backpack",
    "handbag",
    "saree",
    "hijab",
  ];
  if (nonSizedKeywords.some((keyword) => lower.includes(keyword))) return null;

  const kidsKeywords = ["kids", "toddler", "baby", "junior", "boy", "girl"];
  if (catSlug === "kids" || kidsKeywords.some((keyword) => lower.includes(keyword))) {
    return KIDS_AGE_SIZES;
  }

  return ADULT_SIZES;
}

export function getDefaultProductSize(
  options: readonly string[] | null
): string | undefined {
  if (!options) return undefined;
  return options === KIDS_AGE_SIZES ? "4-5" : "L";
}

export function formatProductSize(
  size: string | undefined,
  options: readonly string[] | null
): string | undefined {
  if (!size || !options) return undefined;
  return options === KIDS_AGE_SIZES ? `Age ${size}` : size;
}
