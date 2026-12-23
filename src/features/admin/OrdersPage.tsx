import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import type { OrderStatus } from "../../api/types";
import { useMe, useOrders } from "./api";
import { formatMoney, formatTime, STATUSES, statusLabel } from "./labels";
import { LoadError, StatusBadge } from "./ui";

export function OrdersPage() {
  // Filters live in the address, so the back button returns to the same list.
  const [params, setParams] = useSearchParams();
  const status = (STATUSES as string[]).includes(params.get("status") ?? "") ? (params.get("status") as OrderStatus) : "";
  const q = params.get("q") ?? "";
  const page = Math.max(0, Number(params.get("page")) || 0);
  const [typed, setTyped] = useState(q);
  const { data: me } = useMe();
  const { data, isPending, isError, refetch, isPlaceholderData } = useOrders(status, q, page);

  const update = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries({ page: "", ...changes })) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setParams(next, { replace: true });
  };

  // Search once typing pauses.
  useEffect(() => {
    if (typed === q) return;
    const t = window.setTimeout(() => update({ q: typed }), 300);
    return () => window.clearTimeout(t);
  });

  const pages = data ? Math.max(1, Math.ceil(data.total / data.size)) : 1;
  return (
    <>
      <h1 className="text-3xl font-bold">Orders</h1>
      <div className="mt-5 flex flex-wrap gap-4">
        <div className="w-full sm:w-72">
          <label htmlFor="q" className="field-label">{me?.readOnly ? "Order number" : "Order number or email"}</label>
          <input id="q" type="search" className="field" value={typed} onChange={(e) => setTyped(e.target.value)} />
        </div>
        <div className="w-full sm:w-56">
          <label htmlFor="status" className="field-label">Status</label>
          <select id="status" className="field" value={status} onChange={(e) => update({ status: e.target.value })}>
            <option value="">All</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{statusLabel(s)}</option>
            ))}
          </select>
        </div>
      </div>
      {isPending ? (
        <div className="waiting mt-8 h-64 rounded-xl bg-surface" aria-busy="true" aria-label="Loading orders" />
      ) : isError ? (
        <LoadError onRetry={() => refetch()} />
      ) : data.items.length === 0 ? (
        <p className="mt-10 text-muted">{q || status ? "No orders match this filter." : "No orders yet. Place one in the shop and it shows up here."}</p>
      ) : (
        <>
          <div className={`mt-6 overflow-x-auto ${isPlaceholderData ? "opacity-60" : ""}`}>
            <table className="w-full min-w-[44rem] text-left text-[0.9375rem]">
              <thead className="border-b border-ink text-sm">
                <tr>
                  <th scope="col" className="py-2 pr-4">Order</th>
                  <th scope="col" className="py-2 pr-4">Status</th>
                  <th scope="col" className="py-2 pr-4">Placed</th>
                  <th scope="col" className="py-2 pr-4">Customer</th>
                  <th scope="col" className="py-2 pr-4">Payment</th>
                  <th scope="col" className="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.items.map((o) => (
                  <tr key={o.number} className="hover:bg-surface">
                    <td className="py-3 pr-4 font-semibold">
                      <Link to={`/admin/orders/${o.number}`} className="nums underline">{o.number}</Link>
                    </td>
                    <td className="py-3 pr-4"><StatusBadge status={o.status} /></td>
                    <td className="nums py-3 pr-4 whitespace-nowrap">{formatTime(o.createdAt)}</td>
                    <td className="py-3 pr-4">{o.email}</td>
                    <td className="py-3 pr-4">{o.paymentMethod === "CARD" ? "Card" : "Transfer"}</td>
                    <td className="nums py-3 text-right whitespace-nowrap">{formatMoney(o.totalGrossHal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-5 flex items-center gap-4 text-sm">
            <button type="button" className="btn btn-secondary btn-sm" disabled={page === 0} onClick={() => update({ page: page > 1 ? String(page - 1) : "" })}>Previous</button>
            <span className="nums">Page {page + 1} of {pages} · {data.total} {data.total === 1 ? "order" : "orders"}</span>
            <button type="button" className="btn btn-secondary btn-sm" disabled={page + 1 >= pages} onClick={() => update({ page: String(page + 1) })}>Next</button>
          </div>
        </>
      )}
    </>
  );
}
