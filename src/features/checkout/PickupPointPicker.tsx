import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api, unwrap } from "../../api/client";
import { loadPacketaScript } from "./packeta";

type Props = { value: { id: string; name: string }; onPick: (p: { id: string; name: string }) => void; error?: string };

export function PickupPointPicker({ value, onPick, error }: Props) {
  const { data: config, isError, refetch } = useQuery({ queryKey: ["shipping", "config"], queryFn: async () => unwrap(await api.GET("/api/shipping/config")) });
  return (
    <div>
      {isError ? (
        <p className="error-text">
          Výdejní místa se nepodařilo načíst.{" "}
          <button type="button" className="underline" onClick={() => refetch()}>
            Zkusit znovu
          </button>
        </p>
      ) : !config ? (
        <div className="waiting h-24 rounded-lg bg-surface" aria-label="Načítáme výdejní místa" />
      ) : config.mode === "live" ? (
        <WidgetPicker apiKey={config.widgetApiKey} value={value} onPick={onPick} />
      ) : (
        <ListPicker value={value} onPick={onPick} />
      )}
      {error && (
        <p id="point-error" role="alert" className="error-text mt-2">
          {error}
        </p>
      )}
    </div>
  );
}

/** Live mode: Packeta's own map. It calls back with null when the customer closes it. */
function WidgetPicker({ apiKey, value, onPick }: Props & { apiKey: string }) {
  const [failed, setFailed] = useState(false);
  async function open() {
    setFailed(false);
    try {
      await loadPacketaScript();
      window.Packeta!.Widget.pick(apiKey, (p) => p && onPick({ id: String(p.id), name: p.name }), { language: "cs", country: "cz,sk" });
    } catch {
      setFailed(true);
    }
  }
  return (
    <div className="space-y-3">
      {value.id && (
        <p>
          Vybrané místo: <strong>{value.name}</strong>
        </p>
      )}
      <button type="button" className="btn btn-secondary" onClick={open}>
        {value.id ? "Změnit výdejní místo" : "Vybrat na mapě"}
      </button>
      {failed && (
        <p role="alert" className="error-text">
          Mapu se nepodařilo otevřít. Zkuste to znovu, nebo zvolte doručení na adresu.
        </p>
      )}
    </div>
  );
}

/** Mock mode: a short made-up list. Arrow keys move through it like through any list. */
function ListPicker({ value, onPick }: Props) {
  const { data: points = [] } = useQuery({ queryKey: ["shipping", "points"], queryFn: async () => unwrap(await api.GET("/api/shipping/points")) });
  const selected = points.findIndex((p) => p.id === value.id);

  function onKeyDown(e: React.KeyboardEvent<HTMLUListElement>) {
    const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const options = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="option"]')];
    const next = options.indexOf(document.activeElement as HTMLElement) + step;
    if (options[next]) {
      options[next].focus();
      onPick(points[next]);
    }
  }

  return (
    <ul role="listbox" aria-label="Výdejní místa" onKeyDown={onKeyDown} className="space-y-2">
      {points.map((p, i) => (
        <li
          key={p.id}
          role="option"
          aria-selected={i === selected}
          tabIndex={i === Math.max(selected, 0) ? 0 : -1}
          className="choice"
          onClick={() => onPick(p)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onPick(p);
            }
          }}
        >
          <span>
            <span className="block font-semibold">{p.name}</span>
            <span className="text-sm text-muted">
              {p.street}, {p.zip} {p.city}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
