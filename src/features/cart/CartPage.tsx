import { Link } from "react-router";
import { formatCzk } from "../../lib/format";
import { products } from "../catalog/fixtures";
import { useCart } from "./CartContext";

// A minimal cart so the Košík link leads somewhere. The real cart page is
// the guide's Step 18 and gets its own brief.
export function CartPage() {
  const { lines, remove } = useCart();
  const rows = Object.entries(lines).flatMap(([code, qty]) => {
    for (const p of products) {
      const sku = p.skus.find((s) => s.code === code);
      if (sku) return [{ code, qty, name: `${p.name}, ${sku.name}`, total: sku.priceGrossHal * qty }];
    }
    return [];
  });
  const sum = rows.reduce((a, r) => a + r.total, 0);

  return (
    <section className="mx-auto max-w-3xl px-5 pt-10 md:px-8">
      <h1 className="text-4xl font-bold">Košík</h1>
      {rows.length === 0 ? (
        <div className="mt-6">
          <p className="text-lg text-muted">Košík je prázdný.</p>
          <Link to="/" className="btn btn-primary mt-6">
            Zpět do obchodu
          </Link>
        </div>
      ) : (
        <>
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {rows.map((r) => (
              <li key={r.code} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <span>
                  <span className="nums">{r.qty} ×</span> {r.name}
                </span>
                <span className="flex items-center gap-5">
                  <span className="nums font-semibold">{formatCzk(r.total)}</span>
                  <button type="button" className="link text-sm text-muted" onClick={() => remove(r.code)}>
                    Odebrat
                  </button>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-baseline justify-between">
            <span className="text-muted">Celkem včetně DPH</span>
            <span className="nums text-3xl font-bold">{formatCzk(sum)}</span>
          </div>
          <p className="mt-4 text-sm text-muted">Pokladnu teprve stavíme.</p>
        </>
      )}
    </section>
  );
}
