import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type ComponentProps } from "react";
import { useForm, useWatch, type FieldError } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { api, ApiError, unwrap } from "../../api/client";
import type { Cart } from "../../api/types";
import { PageMessage, PageWaiting } from "../../components/PageState";
import { formatCzk } from "../../lib/format";
import { EMPTY_CART, useCart } from "../cart/api";
import { PickupPointPicker } from "./PickupPointPicker";
import { checkoutSchema, toRequest, type CheckoutForm } from "./schema";

function Field({ label, error, hint, ...input }: { label: string; error?: FieldError; hint?: string } & ComponentProps<"input">) {
  const id = `field-${input.name}`;
  const described = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ");
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <input {...input} id={id} className="field" aria-invalid={error ? true : undefined} aria-describedby={described || undefined} />
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="error-text mt-1">
          {error.message}
        </p>
      )}
    </div>
  );
}

function submitErrorText(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 409) return "Některé zboží se mezitím vyprodalo. Upravte prosím košík a objednejte znovu.";
    if (error.status === 422) return "Košík je prázdný, není co objednat.";
    if (error.status === 429) return "Příliš mnoho pokusů za sebou. Počkejte minutu a zkuste to znovu.";
    if (error.status === 400) return "Některý údaj se nám nezdá. Zkontrolujte prosím formulář a výdejní místo.";
  }
  return "Objednávku se nepodařilo odeslat. Zkuste to prosím znovu; objednávka se nevytvoří dvakrát.";
}

export function CheckoutPage() {
  const { data: cart, isPending, isError } = useCart();
  if (isPending) return <PageWaiting label="Načítáme pokladnu" />;
  if (isError) return <PageMessage title="Pokladnu se nepodařilo načíst." text="Obnovte prosím stránku. Zboží v košíku zůstalo." />;
  return <CheckoutContent cart={cart} />;
}

function CheckoutContent({ cart }: { cart: Cart }) {
  // One key per visit: a double click or a retry after a network error can never create a second order.
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [leaving, setLeaving] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: options } = useQuery({
    queryKey: ["shipping", "options"],
    queryFn: async () => unwrap(await api.GET("/api/checkout/shipping-options")),
  });
  const { register, handleSubmit, control, setValue, formState } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      email: "", phone: "+420 ", firstName: "", lastName: "", street: "", city: "", zip: "",
      packetaPointId: "", packetaPointName: "", shippingMethod: "PACKETA_PICKUP", paymentMethod: "BANK_TRANSFER",
    },
  });
  const { errors } = formState;
  const [method, pointId, pointName] = useWatch({ control, name: ["shippingMethod", "packetaPointId", "packetaPointName"] });
  const shippingFor = (m: CheckoutForm["shippingMethod"]) => {
    const o = options?.find((x) => x.method === m);
    return o ? (cart.itemsTotalHal >= o.freeFromHal ? 0 : o.priceHal) : null;
  };
  const priceText = (hal: number | null) => (hal === null ? "" : hal === 0 ? "Zdarma" : formatCzk(hal));
  const shipping = shippingFor(method);

  const placeOrder = useMutation({
    mutationFn: async (form: CheckoutForm) =>
      unwrap(
        await api.POST("/api/checkout", {
          params: { header: { "Idempotency-Key": idempotencyKey } },
          body: toRequest(form),
        }),
      ),
    onSuccess: (result) => {
      setLeaving(true);
      queryClient.setQueryData(["cart"], EMPTY_CART);
      queryClient.invalidateQueries({ queryKey: ["products"] });
      if (result.gatewayUrl) window.location.assign(result.gatewayUrl);
      else navigate(`/objednavka/${result.token}`, { replace: true });
    },
    onError: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });

  if (leaving) return <PageWaiting label="Otevíráme platbu" />;
  if (cart.lines.length === 0) {
    return (
      <PageMessage title="Košík je prázdný." text="Nejdřív do něj něco přidejte.">
        <Link to="/" className="btn btn-primary">
          Zpět do obchodu
        </Link>
      </PageMessage>
    );
  }

  return (
    <form onSubmit={handleSubmit((f) => placeOrder.mutate(f))} noValidate className="mx-auto max-w-6xl px-5 pt-10 md:px-8">
      <h1 className="text-4xl font-bold">Pokladna</h1>
      <div className="mt-8 grid items-start gap-12 lg:grid-cols-[1fr_22rem] lg:gap-16">
        <div className="space-y-12">
          <section aria-labelledby="contact-h">
            <h2 id="contact-h" className="text-2xl font-bold">
              Kontakt
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field label="Jméno" autoComplete="given-name" error={errors.firstName} {...register("firstName")} />
              <Field label="Příjmení" autoComplete="family-name" error={errors.lastName} {...register("lastName")} />
              <Field label="E-mail" type="email" autoComplete="email" error={errors.email} {...register("email")} />
              <Field label="Telefon" type="tel" autoComplete="tel" error={errors.phone} {...register("phone")} />
            </div>
          </section>

          <section>
            <fieldset>
              <legend className="text-2xl font-bold">Doprava</legend>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <label className="choice">
                  <input type="radio" value="PACKETA_PICKUP" {...register("shippingMethod")} />
                  <span className="flex-1 font-semibold">Výdejní místo Zásilkovny</span>
                  <span className="nums">{priceText(shippingFor("PACKETA_PICKUP"))}</span>
                </label>
                <label className="choice">
                  <input type="radio" value="PACKETA_HOME" {...register("shippingMethod")} />
                  <span className="flex-1 font-semibold">Doručení na adresu</span>
                  <span className="nums">{priceText(shippingFor("PACKETA_HOME"))}</span>
                </label>
              </div>
            </fieldset>
            <div className="mt-5">
              {method === "PACKETA_PICKUP" ? (
                <PickupPointPicker
                  value={{ id: pointId, name: pointName }}
                  error={errors.packetaPointId?.message}
                  onPick={(p) => {
                    setValue("packetaPointId", p.id, { shouldValidate: true });
                    setValue("packetaPointName", p.name);
                  }}
                />
              ) : (
                <div className="grid gap-5 sm:grid-cols-[1fr_8rem]">
                  <div className="sm:col-span-2">
                    <Field label="Ulice a číslo domu" autoComplete="street-address" error={errors.street} {...register("street")} />
                  </div>
                  <Field label="Město" autoComplete="address-level2" error={errors.city} {...register("city")} />
                  <Field label="PSČ" inputMode="numeric" autoComplete="postal-code" error={errors.zip} {...register("zip")} />
                </div>
              )}
            </div>
          </section>

          <section>
            <fieldset>
              <legend className="text-2xl font-bold">Platba</legend>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <label className="choice">
                  <input type="radio" value="BANK_TRANSFER" {...register("paymentMethod")} />
                  <span>
                    <span className="block font-semibold">Bankovním převodem</span>
                    <span className="text-sm text-muted">QR kód dostanete hned po objednání</span>
                  </span>
                </label>
                <label className="choice">
                  <input type="radio" value="CARD" {...register("paymentMethod")} />
                  <span>
                    <span className="block font-semibold">Kartou online</span>
                    <span className="text-sm text-muted">Přesměrujeme vás na bránu GoPay</span>
                  </span>
                </label>
              </div>
            </fieldset>
          </section>
        </div>

        <aside aria-labelledby="summary-h" className="rounded-xl bg-surface p-6 lg:sticky lg:top-6">
          <h2 id="summary-h" className="text-xl font-bold">
            Vaše objednávka
          </h2>
          <ul className="mt-4 space-y-3 text-[0.9375rem]">
            {cart.lines.map((l) => (
              <li key={l.skuId} className="flex justify-between gap-4">
                <span>
                  <span className="nums">{l.quantity} ×</span> {l.productName}, {l.skuName}
                </span>
                <span className="nums shrink-0">{formatCzk(l.lineTotalHal)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-line pt-4 text-[0.9375rem]">
            <div className="flex justify-between">
              <dt>Doprava</dt>
              <dd className="nums">{priceText(shipping) || "…"}</dd>
            </div>
            <div className="flex items-baseline justify-between pt-2">
              <dt className="font-bold">Celkem včetně DPH</dt>
              <dd className="nums text-2xl font-bold">{shipping === null ? "…" : formatCzk(cart.itemsTotalHal + shipping)}</dd>
            </div>
          </dl>
          {placeOrder.isError && (
            <p role="alert" className="error-text mt-5">
              {submitErrorText(placeOrder.error)}{" "}
              {placeOrder.error instanceof ApiError && placeOrder.error.status === 409 && (
                <Link to="/kosik" className="underline">
                  Upravit košík
                </Link>
              )}
            </p>
          )}
          {formState.isSubmitted && !formState.isValid && (
            <p className="error-text mt-5">Formulář ještě není kompletní. Opravte prosím označená pole.</p>
          )}
          <button type="submit" className="btn btn-primary mt-5 w-full" disabled={placeOrder.isPending}>
            {placeOrder.isPending ? "Odesíláme…" : "Objednat"}
          </button>
          <p className="mt-3 text-sm text-muted">
            Demo obchod: nic neposíláme a nic neplatíte.{" "}
            <Link to="/soukromi" className="link">
              Co se děje s vašimi údaji
            </Link>
          </p>
        </aside>
      </div>
    </form>
  );
}
