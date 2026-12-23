import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ApiError, unwrap } from "../../api/client";
import type { Cart } from "../../api/types";

const KEY = ["cart"];
export const EMPTY_CART: Cart = { lines: [], itemsTotalHal: 0 };

export function useCart() {
  return useQuery({ queryKey: KEY, queryFn: async () => unwrap(await api.GET("/api/cart")) });
}

export const countItems = (cart: Cart | undefined) => cart?.lines.reduce((n, l) => n + l.quantity, 0) ?? 0;

export function useSetQuantity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ skuId, quantity }: { skuId: number; quantity: number }) =>
      unwrap(await api.PUT("/api/cart/lines/{skuId}", { params: { path: { skuId } }, body: { quantity } })),
    onSuccess: (cart) => queryClient.setQueryData(KEY, cart),
  });
}

/** "Do košíku" adds one more piece to whatever is in the cart already. */
export function useAddToCart() {
  const queryClient = useQueryClient();
  const setQuantity = useSetQuantity();
  return {
    ...setQuantity,
    add: (skuId: number, onSuccess?: () => void) => {
      const inCart = queryClient.getQueryData<Cart>(KEY)?.lines.find((l) => l.skuId === skuId)?.quantity ?? 0;
      setQuantity.mutate({ skuId, quantity: inCart + 1 }, { onSuccess });
    },
  };
}

export function useRemoveLine() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (skuId: number) =>
      unwrap(await api.DELETE("/api/cart/lines/{skuId}", { params: { path: { skuId } } })),
    onSuccess: (cart) => queryClient.setQueryData(KEY, cart),
  });
}

/** The API explains problems in English; the shop speaks Czech. */
export function cartErrorText(error: unknown) {
  if (error instanceof ApiError && error.status === 409) {
    const left = Number(error.problem.detail?.match(/\d+/)?.[0] ?? 0);
    return left > 0 ? `Víc kusů skladem nemáme. Můžete mít nejvýš ${left}.` : "Tohle zboží se mezitím vyprodalo.";
  }
  return "Košík se nepodařilo změnit. Zkuste to prosím znovu.";
}
