import type { ReactNode } from "react";
import { Link, useParams } from "react-router";
import { ApiError } from "../../api/client";
import type { AdminAction } from "../../api/types";
import { adminErrorText, useMe, useOrder, useOrderAction } from "./api";
import { ACTIONS, formatMoney, formatTime, statusLabel } from "./labels";
import { LoadError, StatusBadge } from "./ui";

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export function OrderDetailPage() {
  const { number = "" } = useParams();
  const { data: me } = useMe();
  const { data, isPending, error, refetch } = useOrder(number);
  const act = useOrderAction(number);

  if (isPending) return <div className="waiting h-64 rounded-xl bg-surface" aria-busy="true" aria-label="Loading order" />;
  if (!data) {
    return error instanceof ApiError && error.status === 404 ? (
      <p>There is no order {number}. <Link to="/admin/orders" className="underline">Back to orders</Link></p>
    ) : (
      <LoadError onRetry={() => refetch()} />
    );
  }

  const { order: o, vat, payments, shipment, history, allowedActions } = data;
  function run(action: AdminAction) {
    const warning = o.status === "PAID"
      ? "Cancel this paid order? The goods return to stock and a card payment is refunded."
      : "Cancel this order? Its reserved stock is released.";
    if (action === "CANCEL" && !window.confirm(warning)) return;
    act.mutate(action);
  }

  return (
    <>
      <Link to="/admin/orders" className="link text-sm">Orders</Link>
      <div className="mt-2 flex flex-wrap items-center gap-4">
        <h1 className="nums text-3xl font-bold">{o.number}</h1>
        <StatusBadge status={o.status} />
      </div>
      <p className="mt-2 text-muted">Placed {formatTime(o.createdAt)}{o.status === "PENDING_PAYMENT" && `, stock held until ${formatTime(o.reservedUntil)}`}</p>

      {me && !me.readOnly && allowedActions.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-3">
          {allowedActions.map((a, i) => (
            <button key={a} type="button" className={`btn btn-sm ${i === 0 && a !== "CANCEL" ? "btn-primary" : "btn-secondary"}`} disabled={act.isPending} onClick={() => run(a)}>
              {ACTIONS[a]}
            </button>
          ))}
        </div>
      )}
      {act.isError && <p role="alert" className="error-text mt-3">{adminErrorText(act.error)}</p>}

      <div className="grid gap-x-16 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <Block title="Items">
            <table className="w-full text-left text-[0.9375rem]">
              <thead className="sr-only">
                <tr><th scope="col">Item</th><th scope="col">Price</th></tr>
              </thead>
              <tbody className="divide-y divide-line border-y border-line">
                {o.lines.map((l) => (
                  <tr key={l.skuId}>
                    <td className="py-2.5 pr-4"><span className="nums">{l.quantity} ×</span> {l.name} <span className="block text-sm text-muted">{l.skuCode}</span></td>
                    <td className="nums py-2.5 text-right whitespace-nowrap">{formatMoney(l.lineGrossHal)}</td>
                  </tr>
                ))}
                <tr><td className="py-2.5">Shipping</td><td className="nums py-2.5 text-right">{formatMoney(o.shippingGrossHal)}</td></tr>
                <tr className="font-bold"><td className="py-2.5">Total incl. VAT</td><td className="nums py-2.5 text-right">{formatMoney(o.totalGrossHal)}</td></tr>
                {vat.map((v) => (
                  <tr key={v.rate} className="text-sm text-muted">
                    <td className="py-2">of which VAT {v.rate}% <span className="nums">(from {formatMoney(v.grossHal)})</span></td>
                    <td className="nums py-2 text-right">{formatMoney(v.vatHal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Block>
          <Block title="Payments">
            {payments.length === 0 ? <p className="text-muted">No payment was started.</p> : (
              <ul className="space-y-4">
                {payments.map((p, i) => (
                  <li key={i}>
                    <p>
                      <strong>{p.provider === "GOPAY" ? "GoPay card" : "Bank transfer"}</strong> · {p.state.toLowerCase().replaceAll("_", " ")} · <span className="nums">{formatMoney(p.amountHal)}</span>
                    </p>
                    {p.state === "REFUND_DUE" && <p className="error-text">Send this transfer back to the customer by hand.</p>}
                    {p.events.length > 0 && (
                      <ol className="mt-1 text-sm text-muted">
                        {p.events.map((e, j) => <li key={j} className="nums">{formatTime(e.receivedAt)}: GoPay said {e.state}</li>)}
                      </ol>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Block>
        </div>
        <div>
          <Block title="Customer">
            <p>{o.firstName} {o.lastName}</p>
            <p>{o.email}</p>
            <p className="nums">{o.phone}</p>
          </Block>
          <Block title="Delivery">
            <p>{o.shippingMethod === "PACKETA_PICKUP" ? o.packetaPointName : `${o.street}, ${o.zip} ${o.city}`}</p>
            {shipment ? (
              <p className="mt-2">
                Packet <strong>{shipment.packetId}</strong><span className="block text-sm text-muted">Barcode {shipment.barcode}</span>
                {!me?.readOnly && !shipment.packetId.startsWith("MOCK-") && (
                  <a className="link" href={`/api/admin/orders/${o.number}/label.pdf`} target="_blank" rel="noreferrer">Print label</a>
                )}
              </p>
            ) : (
              <p className="mt-2 text-sm text-muted">{["PACKED", "SHIPPED"].includes(o.status) ? "Creating the packet…" : "The packet is created when the order is packed."}</p>
            )}
          </Block>
          <Block title="History">
            <ol className="space-y-3 border-l border-line pl-4">
              {history.map((h, i) => (
                <li key={i}>
                  <span className="font-semibold">{statusLabel(h.to)}</span>
                  <span className="nums block text-sm text-muted">{formatTime(h.changedAt)}{h.reason && `, ${h.reason}`}</span>
                </li>
              ))}
            </ol>
          </Block>
        </div>
      </div>
    </>
  );
}
