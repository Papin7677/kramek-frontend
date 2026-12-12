import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

// A local stand-in for the guide's cart API (Step 17): lines keyed by SKU code.
type Lines = Record<string, number>;
type Cart = {
  lines: Lines;
  count: number;
  /** Increments on every add, so the header can replay its landing. */
  addedTick: number;
  lastAdded: string | null;
  add: (skuCode: string, label: string) => void;
  remove: (skuCode: string) => void;
};

const CartContext = createContext<Cart | null>(null);
const KEY = "kramek.cart";

function read(): Lines {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Lines;
  } catch {
    return {};
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Lines>(read);
  const [addedTick, setAddedTick] = useState(0);
  const [lastAdded, setLastAdded] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines]);

  const add = useCallback((skuCode: string, label: string) => {
    setLines((l) => ({ ...l, [skuCode]: (l[skuCode] ?? 0) + 1 }));
    setAddedTick((t) => t + 1);
    setLastAdded(label);
  }, []);

  const remove = useCallback((skuCode: string) => {
    setLines((l) => {
      const next = { ...l };
      delete next[skuCode];
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      lines,
      count: Object.values(lines).reduce((a, b) => a + b, 0),
      addedTick,
      lastAdded,
      add,
      remove,
    }),
    [lines, addedTick, lastAdded, add, remove],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const c = useContext(CartContext);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}
