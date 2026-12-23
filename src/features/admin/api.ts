import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ApiError, ensureCsrfToken, unwrap } from "../../api/client";
import type { AdminAction, AdminOrder, OrderStatus } from "../../api/types";

export function useMe() {
  return useQuery({
    queryKey: ["admin", "me"],
    queryFn: async () => unwrap(await api.GET("/api/admin/me")),
    retry: (n, e) => !(e instanceof ApiError) && n < 2,
    staleTime: 60_000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (form: { username: string; password: string }) => {
      const token = await ensureCsrfToken();
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", "X-XSRF-TOKEN": token ?? "" },
        body: new URLSearchParams(form),
      });
      if (!res.ok) throw new ApiError(res.status, null);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin"] }),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const token = await ensureCsrfToken();
      await fetch("/api/admin/logout", { method: "POST", headers: { "X-XSRF-TOKEN": token ?? "" } });
    },
    onSuccess: () => queryClient.removeQueries({ queryKey: ["admin"] }),
  });
}

export function useOrders(status: OrderStatus | "", q: string, page: number) {
  return useQuery({
    queryKey: ["admin", "orders", status, q, page],
    queryFn: async () => unwrap(await api.GET("/api/admin/orders", { params: { query: { status: status || undefined, q, page } } })),
    placeholderData: (previous) => previous,
  });
}

export function useOrder(number: string) {
  return useQuery({
    queryKey: ["admin", "order", number],
    queryFn: async () => unwrap(await api.GET("/api/admin/orders/{number}", { params: { path: { number } } })) as AdminOrder,
    // Packets and refunds are created in the background moments after an action.
    refetchInterval: (query) => {
      const o = query.state.data;
      return o && ["PACKED", "SHIPPED"].includes(o.order.status) && !o.shipment ? 2000 : false;
    },
  });
}

export function useOrderAction(number: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (action: AdminAction) =>
      unwrap(await api.POST("/api/admin/orders/{number}/actions/{action}", { params: { path: { number, action } } })) as AdminOrder,
    onSuccess: (order) => {
      queryClient.setQueryData(["admin", "order", number], order);
      // Once more shortly after, to pick up the payment state and packet written by listeners.
      window.setTimeout(() => queryClient.invalidateQueries({ queryKey: ["admin"] }), 1500);
    },
    onError: () => queryClient.invalidateQueries({ queryKey: ["admin", "order", number] }),
  });
}

export function useStock() {
  return useQuery({ queryKey: ["admin", "stock"], queryFn: async () => unwrap(await api.GET("/api/admin/stock")) });
}

export function useSetStock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ skuId, stockOnHand }: { skuId: number; stockOnHand: number }) =>
      unwrap(await api.PUT("/api/admin/stock/{skuId}", { params: { path: { skuId } }, body: { stockOnHand } })),
    onSuccess: (stock) => queryClient.setQueryData(["admin", "stock"], stock),
  });
}

export function useOutbox() {
  return useQuery({ queryKey: ["admin", "outbox"], queryFn: async () => unwrap(await api.GET("/api/admin/outbox")) });
}

/** The API's own sentence is already English, like the admin. */
export const adminErrorText = (e: unknown) =>
  (e instanceof ApiError && e.problem.detail) || "That didn't work. Please try again.";
