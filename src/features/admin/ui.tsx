import type { OrderStatus } from "../../api/types";
import { STATUS } from "./labels";

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`inline-block whitespace-nowrap rounded-md px-2 py-1 text-sm font-semibold ${STATUS[status].tone}`}>{STATUS[status].label}</span>;
}

export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <p role="alert" className="mt-8">
      This didn't load.{" "}
      <button type="button" className="underline" onClick={onRetry}>
        Try again
      </button>
    </p>
  );
}
