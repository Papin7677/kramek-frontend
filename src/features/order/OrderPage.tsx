import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useParams } from "react-router";
import { api, ApiError, unwrap } from "../../api/client";
import type { CustomerOrder, Order } from "../../api/types";
import { PageMessage, PageWaiting } from "../../components/PageState";
import { formatCzk, formatDeadline } from "../../lib/format";

function headline(o: Order): { title: string; text: string } {
  switch (o.status) {
    case "PENDING_PAYMENT":
      return o.paymentMethod === "BANK_TRANSFER"
        ? { title: "Děkujeme, zbývá zaplatit", text: `Zboží pro vás držíme do ${formatDeadline(o.reservedUntil)}.` }
        : { title: "Čekáme na platbu", text: `Zboží pro vás držíme do ${formatDeadline(o.reservedUntil)}. Jakmile brána platbu potvrdí, stránka se sama změní.` };
    case "PAID":
      return { title: "Zaplaceno, děkujeme!", text: "Objednávku teď balíme. Až ji předáme Zásilkovně, pošleme vám e-mail." };
    case "PACKED":
      return { title: "Zabaleno", text: "Balíček je připravený a brzy ho předáme Zásilkovně." };
    case "SHIPPED":
      return { title: "Zásilka je na cestě", text: "Předali jsme ji Zásilkovně." };
    case "DELIVERED":
      return { title: "Doručeno", text: "Ať vám chutná!" };
    case "EXPIRED":
      return { title: "Rezervace vypršela", text: "Platba nedorazila včas, tak jsme zboží uvolnili ostatním. Pokud jste už zaplatili, objednávku dokončíme, nebo vám peníze vrátíme." };
    case "CANCELLED":
      return { title: "Objednávka je zrušená", text: "Pokud jste už zaplatili, peníze vám vrátíme." };
  }
}

function Copyable({ label, value, copy = value }: { label: string; value: string; copy?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="py-3">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="flex items-center justify-between gap-3">
        <span className="nums text-lg font-semibold">{value}</span>
        <button
        type="button"
        className="btn btn-secondary btn-sm"
        aria-label={`Kopírovat: ${label}`}
        onClick={() =>
          navigator.clipboard?.writeText(copy).then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
          })
        }
      >
        {copied ? "Zkopírováno" : "Kopírovat"}
        </button>
      </dd>
    </div>
  );
}

function TransferDetails({ token, transfer }: { token: string; transfer: NonNullable<CustomerOrder["bankTransfer"]> }) {
  return (
    <section aria-labelledby="pay-h" className="mt-8 grid gap-8 rounded-xl bg-surface p-6 sm:grid-cols-[14rem_1fr] sm:items-center">
      <div>
        <img src={`/api/orders/by-token/${token}/qr.svg`} alt="QR platba" width={224} height={224} className="w-56 rounded-lg" />
        <p className="mt-2 max-w-56 text-sm text-muted">Naskenujte v bankovní aplikaci. Je to demo, platbu prosím nepotvrzujte.</p>
      </div>
      <div>
        <h2 id="pay-h" className="text-xl font-bold">
          Údaje k platbě
        </h2>
        <dl className="mt-2 divide-y divide-line">
          <Copyable label="Číslo účtu" value={transfer.accountNumber} />
          <Copyable label="Částka" value={formatCzk(transfer.amountHal)} copy={(transfer.amountHal / 100).toFixed(2)} />
          <Copyable label="Variabilní symbol" value={transfer.variableSymbol} />
        </dl>
      </div>
    </section>
  );
}

function PayAgain({ token }: { token: string }) {
  const pay = useMutation({
    mutationFn: async () => unwrap(await api.POST("/api/orders/by-token/{token}/pay", { params: { path: { token } } })),
    onSuccess: (r) => window.location.assign(r.gatewayUrl),
  });
  return (
    <div className="mt-8">
      <button type="button" className="btn btn-primary" disabled={pay.isPending || pay.isSuccess} onClick={() => pay.mutate()}>
        {pay.isPending ? "Otevíráme bránu…" : "Zaplatit kartou"}
      </button>
      {pay.isError && (
        <p role="alert" className="error-text mt-2">
          Platební brána teď neodpovídá. Objednávka platí dál, zkuste to za chvíli.
        </p>
      )}
    </div>
  );
}

export function OrderPage() {
  const { token = "" } = useParams();
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["order", token],
    queryFn: async () => unwrap(await api.GET("/api/orders/by-token/{token}", { params: { path: { token } } })) as CustomerOrder,
    refetchInterval: (q) => (q.state.data?.order.status === "PENDING_PAYMENT" ? 3000 : false),
    retry: (n, e) => !(e instanceof ApiError && e.status < 500) && n < 2,
  });

  if (isPending) return <PageWaiting label="Načítáme objednávku" />;
  if (!data) {
    const missing = error instanceof ApiError && (error.status === 404 || error.status === 400);
    return missing ? (
      <PageMessage title="Tuhle objednávku nemáme." text="Zkontrolujte odkaz z e-mailu. Demo objednávky po 7 dnech mažeme.">
        <Link to="/" className="btn btn-primary">
          Zpět do obchodu
        </Link>
      </PageMessage>
    ) : (
      <PageMessage title="Objednávku se nepodařilo načíst." text="Nic se s ní nestalo, jen ji teď neumíme zobrazit.">
        <button type="button" className="btn btn-primary" onClick={() => refetch()}>
          Načíst znovu
        </button>
      </PageMessage>
    );
  }

  const { order, bankTransfer, canPay } = data;
  const { title, text } = headline(order);
  return (
    <section className="mx-auto max-w-3xl px-5 pt-10 md:px-8">
      <div aria-live="polite">
        <h1 className="text-4xl font-bold">{title}</h1>
        <p className="mt-3 max-w-[60ch] text-lg text-muted">{text}</p>
      </div>
      {bankTransfer && <TransferDetails token={token} transfer={bankTransfer} />}
      {canPay && <PayAgain token={token} />}

      <h2 className="mt-12 text-2xl font-bold">
        Objednávka <span className="nums">{order.number}</span>
      </h2>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {order.lines.map((l) => (
          <li key={l.skuId} className="flex justify-between gap-4 py-3">
            <span>
              <span className="nums">{l.quantity} ×</span> {l.name}
            </span>
            <span className="nums shrink-0">{formatCzk(l.lineGrossHal)}</span>
          </li>
        ))}
        <li className="flex justify-between py-3">
          <span>Doprava</span>
          <span className="nums">{order.shippingGrossHal === 0 ? "Zdarma" : formatCzk(order.shippingGrossHal)}</span>
        </li>
      </ul>
      <p className="mt-4 flex items-baseline justify-between">
        <span className="font-bold">Celkem včetně DPH</span>
        <span className="nums text-2xl font-bold">{formatCzk(order.totalGrossHal)}</span>
      </p>
      <h3 className="mt-8 font-semibold">{order.shippingMethod === "PACKETA_PICKUP" ? "Výdejní místo" : "Doručení na adresu"}</h3>
      <p className="mt-1 text-muted">
        {order.shippingMethod === "PACKETA_PICKUP" ? order.packetaPointName : `${order.firstName} ${order.lastName}, ${order.street}, ${order.zip} ${order.city}`}
      </p>
    </section>
  );
}
