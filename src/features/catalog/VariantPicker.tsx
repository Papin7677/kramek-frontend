import { useId } from "react";
import type { Sku } from "./types";

export function VariantPicker({ skus, value, onChange }: { skus: Sku[]; value: string; onChange: (code: string) => void }) {
  const name = useId();
  if (skus.length < 2) return null;
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">Balení</legend>
      <div className="flex flex-wrap gap-2">
        {skus.map((s) => (
          <label key={s.code} className="opt">
            <input
              type="radio"
              name={name}
              value={s.code}
              checked={value === s.code}
              disabled={s.available === 0}
              onChange={() => onChange(s.code)}
            />
            {s.name}
            {s.available === 0 && <span className="sr-only">(vyprodáno)</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function firstAvailable(skus: Sku[]) {
  return (skus.find((s) => s.available > 0) ?? skus[0]).code;
}
