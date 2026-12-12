import { useQuery } from "@tanstack/react-query";
import { products } from "./fixtures";
import type { Product } from "./types";

// Local fixtures behind the same hooks the guide builds in Step 13.
// When the API exists, replace each queryFn body with the `api.GET(...)` call.
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: async (): Promise<Product[]> => {
      await delay(120);
      return products;
    },
  });
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: ["product", slug],
    queryFn: async (): Promise<Product | null> => {
      await delay(120);
      return products.find((p) => p.slug === slug) ?? null;
    },
  });
}

export const lowestPrice = (p: Product) => Math.min(...p.skus.map((s) => s.priceGrossHal));
export const hasPriceRange = (p: Product) => new Set(p.skus.map((s) => s.priceGrossHal)).size > 1;
export const inStock = (p: Product) => p.skus.some((s) => s.available > 0);
