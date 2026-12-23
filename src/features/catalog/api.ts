import { useQuery } from "@tanstack/react-query";
import { api, ApiError, unwrap } from "../../api/client";
import type { Product, Sku } from "./types";

export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: async () => unwrap(await api.GET("/api/products")) as Product[],
  });
}

/** null when there is no such product. */
export function useProduct(slug: string) {
  return useQuery({
    queryKey: ["product", slug],
    queryFn: async (): Promise<Product | null> => {
      try {
        return unwrap(await api.GET("/api/products/{slug}", { params: { path: { slug } } })) as Product;
      } catch (e) {
        if (e instanceof ApiError && e.status === 404) return null;
        throw e;
      }
    },
  });
}

export const lowestPrice = (p: Product) => Math.min(...p.skus.map((s) => s.priceGrossHal));
export const hasPriceRange = (p: Product) => new Set(p.skus.map((s) => s.priceGrossHal)).size > 1;
export const inStock = (p: Product) => p.skus.some((s) => s.available > 0);

/** The size shown first: one that can be bought, if there is any. */
export const firstAvailable = (skus: Sku[]) => (skus.find((s) => s.available > 0) ?? skus[0]).code;
