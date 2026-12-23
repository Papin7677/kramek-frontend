import { useState } from "react";
import { Check } from "../../components/Icons";
import { formatCzk, pricePer100g } from "../../lib/format";
import { cartErrorText, useAddToCart } from "../cart/api";
import { StockNote } from "./StockNote";
import type { Product } from "./types";
import { firstAvailable } from "./api";
import { VariantPicker } from "./VariantPicker";

// Size selector, price, stock and the add button: shared by the featured
// coffee on the home page and the product page.
export function BuyBox({ product, showCode = false }: { product: Product; showCode?: boolean }) {
  const cart = useAddToCart();
  const [code, setCode] = useState(() => firstAvailable(product.skus));
  const [added, setAdded] = useState<string | null>(null);
  const sku = product.skus.find((s) => s.code === code)!;
  const soldOut = sku.available === 0;
  const justAdded = added === code;

  function onAdd() {
    cart.add(sku.id, () => {
      setAdded(sku.code);
      window.setTimeout(() => setAdded((a) => (a === sku.code ? null : a)), 2000);
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <VariantPicker
        skus={product.skus}
        value={code}
        onChange={(c) => {
          setCode(c);
          setAdded(null);
          cart.reset();
        }}
      />
      <div>
        <p className="nums text-4xl font-bold tracking-tight">{formatCzk(sku.priceGrossHal)}</p>
        <p className="mt-1 text-sm text-muted">
          {sku.netGrams ? `${pricePer100g(sku.priceGrossHal, sku.netGrams)} / 100 g · ` : ""}včetně DPH {product.vatRate} %
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5">
        <button type="button" className="btn btn-primary w-full sm:w-auto sm:min-w-48" data-done={justAdded ? "true" : undefined} disabled={soldOut || cart.isPending} onClick={onAdd}>
          {justAdded ? (
            <>
              <Check /> Přidáno do košíku
            </>
          ) : soldOut ? (
            "Vyprodáno"
          ) : (
            "Do košíku"
          )}
        </button>
        <StockNote sku={sku} />
      </div>
      {cart.isError && (
        <p role="alert" className="error-text">
          {cartErrorText(cart.error)}
        </p>
      )}
      {showCode && <p className="text-sm text-muted">Kód: {sku.code}</p>}
    </div>
  );
}
