import { useState } from "react";
import type { Product } from "../features/catalog/types";

// Full-page review captures pass ?capture so every photo loads up front.
const captureMode = typeof window !== "undefined" && new URLSearchParams(window.location.search).has("capture");

// Product photo on a pale warm surface. If the photo is missing or fails,
// the surface shows the product name instead of a broken image.
export function ProductPhoto({ product, eager = false, className = "" }: { product: Product; eager?: boolean; className?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`aspect-square overflow-hidden rounded-xl bg-surface ${className}`}>
      {!failed && product.imageUrl ? (
        <img
          src={product.imageUrl}
          alt={product.name}
          width={1000}
          height={1000}
          loading={eager || captureMode ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-[1.03]"
        />
      ) : (
        <div role="img" aria-label={product.name} className="grid h-full w-full place-items-center p-6 text-center text-muted">
          {product.name}
        </div>
      )}
    </div>
  );
}
