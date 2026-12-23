import { Link } from "react-router";
import type { CartLine } from "../../api/types";
import { PageMessage, PageWaiting } from "../../components/PageState";
import { formatCzk } from "../../lib/format";
import { cartErrorText, useCart, useRemoveLine, useSetQuantity } from "./api";

function Line({ line }: { line: CartLine }) {
  const setQuantity = useSetQuantity();
  const removeLine = useRemoveLine();
  const busy = setQuantity.isPending || removeLine.isPending;
  const name = `${line.productName}, ${line.skuName}`;
  const change = (quantity: number) => {
    removeLine.reset();
    setQuantity.mutate({ skuId: line.skuId, quantity });
  };
  // Stock can drop while the cart waits; say so here instead of only at checkout.
  const short = line.quantity > line.available;

  return (
    <li className="py-5">
      <div className="grid grid-cols-[1fr_auto] items-start gap-x-4 gap-y-3 sm:grid-cols-[1fr_auto_7rem] sm:items-center">
        <div>
          <p className="font-semibold">{line.productName}</p>
          <p className="text-sm text-muted">
            {line.skuName} · <span className="nums">{formatCzk(line.unitPriceHal)}</span> za kus
          </p>
          <button type="button" className="link mt-1 py-1 text-sm text-muted" disabled={busy} onClick={() => removeLine.mutate(line.skuId)} aria-label={`Odebrat ${name}`}>
            Odebrat
          </button>
        </div>
        <div className="flex items-center rounded-lg border border-line" role="group" aria-label={`Počet kusů: ${name}`}>
          <button type="button" className="h-11 w-11 text-xl disabled:text-line" disabled={busy || line.quantity <= 1} onClick={() => change(line.quantity - 1)} aria-label="Ubrat kus">
            −
          </button>
          <span className="nums min-w-8 text-center font-semibold" aria-live="polite">
            {line.quantity}
          </span>
          <button type="button" className="h-11 w-11 text-xl disabled:text-line" disabled={busy || line.quantity >= 99} onClick={() => change(line.quantity + 1)} aria-label="Přidat kus">
            +
          </button>
        </div>
        <p className="nums col-start-2 text-right font-bold sm:col-start-3">{formatCzk(line.lineTotalHal)}</p>
      </div>
      {(setQuantity.isError || removeLine.isError) && (
        <p role="alert" className="error-text mt-2">
          {cartErrorText(setQuantity.error ?? removeLine.error)}
        </p>
      )}
      {short && !setQuantity.isError && (
        <p className="error-text mt-2">{line.available > 0 ? `Skladem zbývá jen ${line.available} ks. Upravte prosím počet.` : "Mezitím se vyprodalo. Odeberte prosím tuto položku."}</p>
      )}
    </li>
  );
}

export function CartPage() {
  const { data: cart, isPending, isError, refetch } = useCart();
  if (isPending) return <PageWaiting label="Načítáme košík" />;
  if (isError) {
    return (
      <PageMessage title="Košík se nepodařilo načíst." text="Zboží v něm zůstalo. Zkuste to prosím znovu.">
        <button type="button" className="btn btn-primary" onClick={() => refetch()}>
          Načíst znovu
        </button>
      </PageMessage>
    );
  }
  if (cart.lines.length === 0) {
    return (
      <PageMessage title="Košík je prázdný." text="Vyberte si kávu, na kterou máte chuť.">
        <Link to="/#kava" className="btn btn-primary">
          Vybrat kávu
        </Link>
      </PageMessage>
    );
  }
  return (
    <section className="mx-auto max-w-3xl px-5 pt-10 md:px-8">
      <h1 className="text-4xl font-bold">Košík</h1>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {cart.lines.map((l) => (
          <Line key={l.skuId} line={l} />
        ))}
      </ul>
      <div className="mt-6 flex items-baseline justify-between">
        <span>
          Zboží celkem <span className="text-sm text-muted">včetně DPH, bez dopravy</span>
        </span>
        <span className="nums text-3xl font-bold">{formatCzk(cart.itemsTotalHal)}</span>
      </div>
      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Link to="/" className="btn btn-secondary">
          Pokračovat v nákupu
        </Link>
        <Link to="/pokladna" className="btn btn-primary">
          K pokladně
        </Link>
      </div>
    </section>
  );
}
