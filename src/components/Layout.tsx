import { useEffect, useRef } from "react";
import { Link, NavLink, Outlet, ScrollRestoration } from "react-router";
import { useCart } from "../features/cart/CartContext";
import { Bag } from "./Icons";

function CartLink() {
  const { count, addedTick } = useCart();
  const badge = useRef<HTMLSpanElement>(null);

  // The count lands with a short scale on every add.
  useEffect(() => {
    const el = badge.current;
    if (!el || addedTick === 0) return;
    el.classList.remove("bump");
    void el.offsetWidth;
    el.classList.add("bump");
  }, [addedTick]);

  return (
    <Link to="/kosik" className="flex items-center gap-1.5 rounded-lg px-2 py-2 font-semibold hover:bg-surface sm:gap-2 sm:px-3" aria-label={`Košík, ${count} ks`}>
      <Bag />
      <span className="max-[380px]:sr-only">Košík</span>
      <span ref={badge} className={`nums grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-sm ${count > 0 ? "bg-brand text-white" : "bg-surface text-muted"}`}>
        {count}
      </span>
    </Link>
  );
}

const navCls = "rounded-lg px-2 py-2 hover:bg-surface sm:px-3";

export function Layout() {
  const { lastAdded, addedTick } = useCart();
  return (
    <div className="flex min-h-svh flex-col">
      <a href="#obsah" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-10 focus:z-50 focus:rounded-lg focus:bg-paper focus:px-4 focus:py-2">
        Přeskočit na obsah
      </a>
      <p className="bg-[#F2EDE7] px-4 py-1.5 text-center text-sm text-ink">Demo obchod. Nic se neprodává ani neodesílá.</p>
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-4 sm:gap-4 sm:px-5 md:px-8">
          <Link to="/" className="text-2xl font-bold tracking-tight md:text-[1.75rem]">
            Krámek
          </Link>
          <nav aria-label="Hlavní" className="flex items-center gap-1 text-[0.9375rem]">
            <NavLink to="/#kava" className={navCls}>
              Káva
            </NavLink>
            <NavLink to="/#vybaveni" className={navCls}>
              Vybavení
            </NavLink>
            <CartLink />
          </nav>
        </div>
      </header>
      <main id="obsah" className="flex-1">
        <Outlet />
      </main>
      <footer className="mt-24 border-t border-line bg-surface">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 text-[0.9375rem] md:grid-cols-[1.2fr_1fr_1fr] md:px-8">
          <div>
            <p className="text-xl font-bold">Krámek</p>
            <p className="mt-2 max-w-[36ch] text-muted">Káva, kterou si sami rádi uvaříme, a pár věcí na její přípravu. Demo obchod na ukázku.</p>
          </div>
          <div>
            <p className="font-semibold">Nákup</p>
            <ul className="mt-2 space-y-1 text-muted">
              <li>Výdej na výdejních místech Zásilkovny</li>
              <li>Platba převodem s QR kódem nebo kartou</li>
              <li>Ceny jsou včetně DPH</li>
            </ul>
          </div>
          <div>
            <p className="font-semibold">Fotografie</p>
            <p className="mt-2 text-muted">
              <a href="https://unsplash.com" className="link">
                Unsplash
              </a>{" "}
              · Alin Luna, Tina Guina, Ashkan Forouzani, Charlie Firth
            </p>
          </div>
        </div>
      </footer>
      <p className="sr-only" aria-live="polite">
        {addedTick > 0 && lastAdded ? `Přidáno do košíku: ${lastAdded}` : ""}
      </p>
      <ScrollRestoration />
    </div>
  );
}
