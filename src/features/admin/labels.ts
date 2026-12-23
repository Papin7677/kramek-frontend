import type { AdminAction, OrderStatus } from "../../api/types";

export const STATUS: Record<OrderStatus, { label: string; tone: string }> = {
  PENDING_PAYMENT: { label: "Awaiting payment", tone: "bg-[#fbeed3] text-[#6b4700]" },
  PAID: { label: "Paid", tone: "bg-[#dcefdf] text-[#1f5429]" },
  PACKED: { label: "Packed", tone: "bg-[#e3e9f6] text-[#2a4379]" },
  SHIPPED: { label: "Shipped", tone: "bg-[#e3e9f6] text-[#2a4379]" },
  DELIVERED: { label: "Delivered", tone: "bg-surface text-ink" },
  CANCELLED: { label: "Cancelled", tone: "bg-[#f7e1dd] text-[#8a2116]" },
  EXPIRED: { label: "Expired", tone: "bg-surface text-muted" },
};

export const STATUSES = Object.keys(STATUS) as OrderStatus[];
export const statusLabel = (s: OrderStatus) => STATUS[s].label;

export const ACTIONS: Record<AdminAction, string> = {
  MARK_PAID: "Mark as paid",
  MARK_PACKED: "Mark as packed",
  MARK_SHIPPED: "Mark as shipped",
  MARK_DELIVERED: "Mark as delivered",
  CANCEL: "Cancel order",
};

const time = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Prague" });
export const formatTime = (iso: string) => time.format(new Date(iso));

const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "CZK", currencyDisplay: "code" });
export const formatMoney = (hal: number) => money.format(hal / 100);
