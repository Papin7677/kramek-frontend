import { useState } from "react";
import { Link } from "react-router";
import { Check } from "../../components/Icons";
import { ProductPhoto } from "../../components/ProductPhoto";
import { formatCzk } from "../../lib/format";
import { cartErrorText, useAddToCart } from "../cart/api";
import { hasPriceRange, inStock, lowestPrice } from "./api";
import type { Product } from "./types";

function ProductItem({ product }: { product: Product }) {
  const cart = useAddToCart();
  const [justAdded, setJustAdded] = useState(false);
  const single = product.skus.length === 1 ? product.skus[0] : null;
  const href = `/produkt/${product.slug}`;
  const price = formatCzk(lowestPrice(product));

  function onAdd(skuId: number) {
    cart.add(skuId, () => {
      setJustAdded(true);
      window.setTimeout(() => setJustAdded(false), 2000);
    });
  }

  return (
    <li className="group flex flex-col">
      <Link to={href} className="block rounded-xl">
        <ProductPhoto product={product} />
      </Link>
      <div className="mt-3 flex flex-1 flex-col sm:mt-4">
        <h3 className="text-base font-semibold sm:text-lg">
          <Link to={href} className="hover:underline">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted sm:text-[0.9375rem]">{product.description}</p>
        {!single && (
          <p className="mt-1 text-sm text-muted">
            <span className="sm:hidden">{product.skus.length} balení</span>
            <span className="hidden sm:inline">{product.skus.map((s) => s.name).join(" · ")}</span>
          </p>
        )}
        <div className="mt-auto flex flex-col gap-2 pt-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pt-4">
          <p className="nums text-base font-bold sm:text-lg">{hasPriceRange(product) ? `od ${price}` : price}</p>
          {!inStock(product) ? (
            <span className="text-sm text-muted">Vyprodáno</span>
          ) : single ? (
            <button type="button" className="btn btn-primary btn-sm w-full sm:w-auto" data-done={justAdded ? "true" : undefined} aria-label={`Do košíku: ${product.name}`} disabled={cart.isPending} onClick={() => onAdd(single.id)}>
              {justAdded ? (
                <>
                  <Check /> Přidáno
                </>
              ) : (
                "Do košíku"
              )}
            </button>
          ) : (
            <Link to={href} className="btn btn-secondary btn-sm w-full sm:w-auto">
              Vybrat balení
            </Link>
          )}
        </div>
        {cart.isError && (
          <p role="alert" className="error-text mt-2">
            {cartErrorText(cart.error)}
          </p>
        )}
      </div>
    </li>
  );
}

export function ProductGrid({ id, title, products, showCount = true }: { id: string; title: string; products: Product[]; showCount?: boolean }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="mx-auto max-w-6xl scroll-mt-6 px-5 pt-20 md:px-8">
      <div className="flex items-baseline justify-between gap-4 border-b border-line pb-4">
        <h2 id={`${id}-h`} className="text-3xl font-bold md:text-4xl">
          {title}
        </h2>
        {showCount && <p className="nums shrink-0 text-sm text-muted">{products.length} {products.length === 1 ? "produkt" : products.length < 5 ? "produkty" : "produktů"}</p>}
      </div>
      {products.length === 0 ? (
        <p className="mt-8 text-muted">V této kategorii teď nic nemáme. Brzy doplníme.</p>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-8 sm:gap-y-12 lg:grid-cols-3">
          {products.map((p) => (
            <ProductItem key={p.slug} product={p} />
          ))}
        </ul>
      )}
    </section>
  );
}

export function GridWaiting() {
  return (
    <section className="mx-auto max-w-6xl px-5 pt-20 md:px-8" aria-hidden="true">
      <div className="waiting h-10 w-40 rounded-lg bg-surface" />
      <ul className="mt-8 grid grid-cols-2 gap-4 sm:gap-8 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <li key={i} className="waiting aspect-square rounded-xl bg-surface" />
        ))}
      </ul>
    </section>
  );
}
