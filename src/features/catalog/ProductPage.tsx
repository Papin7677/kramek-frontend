import { Link, useParams } from "react-router";
import { ProductPhoto } from "../../components/ProductPhoto";
import { useProduct, useProducts } from "./api";
import { BuyBox } from "./BuyBox";
import { ProductGrid } from "./ProductGrid";
import type { Product } from "./types";

function Facts({ product }: { product: Product }) {
  const rows = [...product.details, { label: "DPH", value: `${product.vatRate} %` }];
  return (
    <dl className="mt-10 divide-y divide-line border-y border-line text-[0.9375rem]">
      {rows.map(({ label, value }) => (
        <div key={label} className="grid grid-cols-[8rem_1fr] gap-4 py-3">
          <dt className="text-muted">{label}</dt>
          <dd className="break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Message({ title, text, retry }: { title: string; text: string; retry?: () => void }) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24 md:px-8">
      <h1 className="text-4xl font-bold">{title}</h1>
      <p className="mt-3 max-w-[50ch] text-lg text-muted">{text}</p>
      {retry ? (
        <button type="button" className="btn btn-primary mt-8" onClick={retry}>
          Načíst znovu
        </button>
      ) : (
        <Link to="/" className="btn btn-primary mt-8">
          Zpět do obchodu
        </Link>
      )}
    </section>
  );
}

export function ProductPage() {
  const { slug = "" } = useParams();
  const { data: product, isPending, isError, refetch } = useProduct(slug);
  const { data: all } = useProducts();

  if (isPending) {
    return (
      <section className="mx-auto grid max-w-6xl gap-10 px-5 pt-8 md:grid-cols-2 md:px-8" aria-busy="true" aria-label="Načítáme produkt">
        <div className="waiting aspect-square rounded-xl bg-surface" />
        <div className="waiting space-y-4">
          <div className="h-12 w-3/4 rounded-lg bg-surface" />
          <div className="h-6 w-1/2 rounded-lg bg-surface" />
        </div>
      </section>
    );
  }
  if (isError) return <Message title="Produkt se nepodařilo načíst." text="Zkuste to prosím znovu." retry={() => refetch()} />;
  if (!product) return <Message title="Tohle zboží nemáme." text="Možná se změnil odkaz nebo jsme ho přestali prodávat." />;

  const others = (all ?? []).filter((p) => p.slug !== product.slug).slice(0, 3);

  return (
    <>
      <div className="mx-auto max-w-6xl px-5 pt-6 md:px-8">
        <nav aria-label="Drobečková navigace" className="text-sm text-muted">
          <ol className="flex flex-wrap gap-2">
            <li>
              <Link to="/" className="link">
                Obchod
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link to={`/#${product.category.slug}`} className="link">
                {product.category.name}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">
              {product.name}
            </li>
          </ol>
        </nav>
      </div>
      <section aria-labelledby="product-h" className="mx-auto grid max-w-6xl items-start gap-10 px-5 pt-6 md:grid-cols-2 md:gap-16 md:px-8">
        <ProductPhoto product={product} eager className="max-md:aspect-[16/10]" />
        <div>
          <h1 id="product-h" className="text-4xl font-bold leading-[1.05] md:text-5xl">
            {product.name}
          </h1>
          <p className="mt-4 max-w-[48ch] text-lg text-muted">{product.description}</p>
          <div className="mt-8">
            <BuyBox key={product.slug} product={product} showCode />
          </div>
          <Facts product={product} />
        </div>
      </section>
      {others.length > 0 && <ProductGrid id="dalsi" title="Mohlo by vás zajímat" products={others} showCount={false} />}
    </>
  );
}
