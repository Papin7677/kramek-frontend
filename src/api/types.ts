import type { components } from "./schema";

type S = components["schemas"];

// The generator marks every field as present. These are the ones that can be null.
export type Sku = Omit<S["SkuView"], "netGrams"> & { netGrams: number | null };
export type Product = Omit<S["ProductView"], "skus"> & { skus: Sku[] };
export type Cart = S["CartView"];
export type CartLine = S["CartLineView"];
export type PickupPoint = S["PickupPoint"];
export type CheckoutRequest = S["CheckoutRequest"];
export type OrderStatus = S["OrderView"]["status"];
type Nullable<T, K extends keyof T> = Omit<T, K> & { [P in K]: T[P] | null };
export type Order = Nullable<S["OrderView"], "token" | "packetaPointId" | "packetaPointName" | "street" | "city" | "zip" | "paidAt">;
export type CustomerOrder = Omit<S["CustomerOrder"], "order" | "bankTransfer"> & {
  order: Order;
  bankTransfer: S["BankTransfer"] | null;
};
export type AdminAction = S["AdminOrder"]["allowedActions"][number];
export type StatusChange = Nullable<S["StatusChange"], "from" | "reason">;
export type AdminOrder = Omit<S["AdminOrder"], "order" | "shipment" | "history"> & {
  order: Order;
  shipment: S["ShipmentView"] | null;
  history: StatusChange[];
};
