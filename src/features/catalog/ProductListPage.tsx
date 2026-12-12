import { useEffect } from "react";
import { Link, useLocation } from "react-router";
import { Qr, Truck } from "../../components/Icons";
import { ProductPhoto } from "../../components/ProductPhoto";
import { useProducts } from "./api";
import { BuyBox } from "./BuyBox";
import { GridWaiting, ProductGrid } from "./ProductGrid";
import type { Product } from "./types";

function Hero({ product }: { product: Product }) {
  return (
    <section aria-labelledby="hero-h" className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-10 md:grid-cols-2 md:gap-16 md:px-8 md:pt-14">
      <div>
        <h1 id="hero-h" className="text-5xl font-bold leading-[1.02] md:text-6xl">
          <Link to={`/produkt/${product.slug}`} className="hover:underline">
            {product.name}
          </Link>
        </h1>
        <p className="mt-4 max-w-[48ch] text-lg text-muted">{product.description}</p>
        <div className="mt-8">
          <BuyBox product={product} />
        </div>
      </div>
      <Link to={`/produkt/${product.slug}`} className="group block rounded-xl">
        <ProductPhoto product={product} eager className="max-md:aspect-[16/10]" />
      </Link>
    </section>
  );
}

function ShopFacts() {
  const items = [
    { icon: <Truck />, text: "Výdej na výdejních místech Zásilkovny" },
    { icon: <Qr />, text: "Platba převodem s QR kódem nebo kartou online" },
  ];
  return (
    <div className="mx-auto mt-14 max-w-6xl px-5 md:px-8">
      <ul className="flex flex-col gap-3 border-y border-line py-4 text-[0.9375rem] sm:flex-row sm:flex-wrap sm:gap-x-10">
        {items.map((i) => (
          <li key={i.text} className="flex items-center gap-2.5">
            <span className="text-brand">{i.icon}</span>
            {i.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

function HeroWaiting() {
  return (
    <section className="mx-auto grid max-w-6xl gap-10 px-5 pt-10 md:grid-cols-2 md:gap-16 md:px-8 md:pt-14" aria-busy="true" aria-label="Načítáme nabídku">
      <div className="waiting order-2 space-y-4 self-center md:order-1">
        <div className="h-14 w-3/4 rounded-lg bg-surface" />
        <div className="h-6 w-1/2 rounded-lg bg-surface" />
        <div className="h-12 w-48 rounded-lg bg-surface" />
      </div>
      <div className="waiting order-1 aspect-square rounded-xl bg-surface md:order-2" />
    </section>
  );
}

export function ProductListPage() {
  const { data, isPending, isError, refetch } = useProducts();
  const { hash } = useLocation();

  useEffect(() => {
    if (!data || !hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
  }, [data, hash]);

  if (isPending) {
    return (
      <>
        <HeroWaiting />
        <GridWaiting />
      </>
    );
  }

  if (isError) {
    return (
      <section className="mx-auto max-w-6xl px-5 py-24 md:px-8">
        <h1 className="text-4xl font-bold">Nabídku se nepodařilo načíst.</h1>
        <p className="mt-3 max-w-[50ch] text-lg text-muted">Zkuste to prosím znovu. Pokud chyba trvá, je problém na naší straně.</p>
        <button type="button" className="btn btn-primary mt-8" onClick={() => refetch()}>
          Načíst znovu
        </button>
      </section>
    );
  }

  const featured = data.find((p) => p.featured) ?? data.find((p) => p.category.slug === "kava");
  const coffee = data.filter((p) => p.category.slug === "kava");
  const gear = data.filter((p) => p.category.slug === "vybaveni");

  return (
    <>
      {featured && <Hero product={featured} />}
      <ShopFacts />
      <ProductGrid id="kava" title="Káva" products={coffee} />
      <ProductGrid id="vybaveni" title="Vybavení" products={gear} />
    </>
  );
}
