import { useState } from "react";
import { adminErrorText, useMe, useSetStock, useStock } from "./api";
import { LoadError } from "./ui";

type Row = { skuId: number; code: string; name: string; stockOnHand: number; stockReserved: number; available: number };

function StockRow({ row, readOnly }: { row: Row; readOnly: boolean }) {
  const save = useSetStock();
  const [value, setValue] = useState<string | null>(null);          // null = showing the saved number
  const typed = Number(value);
  const valid = value !== null && value.trim() !== "" && Number.isInteger(typed) && typed >= 0;
  return (
    <tr>
      <td className="py-3 pr-4">{row.name}<span className="block text-sm text-muted">{row.code}</span></td>
      <td className="py-3 pr-4">
        {readOnly ? <span className="nums">{row.stockOnHand}</span> : (
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (valid) save.mutate({ skuId: row.skuId, stockOnHand: typed }, { onSuccess: () => setValue(null) });
            }}
          >
            <input type="number" min={0} step={1} className="field nums w-24" aria-label={`On hand: ${row.name}`} value={value ?? row.stockOnHand} onChange={(e) => setValue(e.target.value)} />
            {value !== null && typed !== row.stockOnHand && <button type="submit" className="btn btn-primary btn-sm" disabled={!valid || save.isPending}>Save</button>}
          </form>
        )}
        {save.isError && <p role="alert" className="error-text mt-1">{adminErrorText(save.error)}</p>}
      </td>
      <td className="nums py-3 pr-4 text-right">{row.stockReserved}</td>
      <td className="nums py-3 text-right font-semibold">{row.available}</td>
    </tr>
  );
}

export function StockPage() {
  const { data: me } = useMe();
  const { data, isPending, isError, refetch } = useStock();
  return (
    <>
      <h1 className="text-3xl font-bold">Stock</h1>
      <p className="mt-2 max-w-[60ch] text-muted">Reserved pieces belong to orders still waiting for payment. On hand can't go below them.</p>
      {isPending ? <div className="waiting mt-8 h-64 rounded-xl bg-surface" aria-busy="true" aria-label="Loading stock" /> : isError ? <LoadError onRetry={() => refetch()} /> : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-[0.9375rem]">
            <thead className="border-b border-ink text-sm">
              <tr>
                <th scope="col" className="py-2 pr-4">Product</th>
                <th scope="col" className="py-2 pr-4">On hand</th>
                <th scope="col" className="py-2 pr-4 text-right">Reserved</th>
                <th scope="col" className="py-2 text-right">Available</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.map((r) => <StockRow key={r.skuId} row={r} readOnly={me?.readOnly ?? true} />)}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
