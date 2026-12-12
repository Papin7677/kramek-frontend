import { kusu } from "../../lib/format";
import { LOW_STOCK, type Sku } from "./types";

export function StockNote({ sku }: { sku: Sku }) {
  if (sku.available === 0) return <p className="text-sm text-muted">Momentálně vyprodáno</p>;
  if (sku.available <= LOW_STOCK) return <p className="text-sm font-semibold text-brand">{kusu(sku.available)} skladem</p>;
  return (
    <p className="flex items-center gap-1.5 text-sm text-ok">
      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-ok" />
      Skladem
    </p>
  );
}
