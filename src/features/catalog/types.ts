// Mirrors the guide's catalogue model (Step 7). When the API exists, these
// types come from the generated OpenAPI schema (Step 12) instead.
export type Sku = {
  code: string;
  name: string;
  priceGrossHal: number;
  /** Net contents in grams, for the unit price. Coffee only. */
  netGrams?: number;
  /** stock_on_hand - stock_reserved */
  available: number;
};

export type Category = { slug: "kava" | "vybaveni"; name: string };

export type Product = {
  slug: string;
  name: string;
  description: string;
  /** null until the credited stock photo is in public/img/. */
  imageUrl: string | null;
  category: Category;
  vatRate: 12 | 21;
  featured: boolean;
  /** Label/value facts shown on the product page, taken from the guide's data. */
  details: [string, string][];
  skus: Sku[];
};

export const LOW_STOCK = 5;
