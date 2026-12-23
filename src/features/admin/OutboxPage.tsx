import { useState } from "react";
import { useOutbox } from "./api";
import { formatTime } from "./labels";
import { LoadError } from "./ui";

export function OutboxPage() {
  const { data, isPending, isError, refetch } = useOutbox();
  const [openId, setOpenId] = useState<number | null>(null);
  const open = data?.find((e) => e.id === openId) ?? data?.[0];
  return (
    <>
      <h1 className="text-3xl font-bold">Outbox</h1>
      <p className="mt-2 max-w-[60ch] text-muted">The public demo stores its emails here instead of sending them. When you run the shop locally, they go to Mailpit at localhost:8025.</p>
      {isPending ? <div className="waiting mt-8 h-64 rounded-xl bg-surface" aria-busy="true" aria-label="Loading emails" /> : isError ? <LoadError onRetry={() => refetch()} /> : !open ? (
        <p className="mt-10 text-muted">No stored emails.</p>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-[20rem_1fr]">
          <ul className="max-h-[36rem] divide-y divide-line overflow-y-auto border-y border-line">
            {data.map((e) => (
              <li key={e.id}>
                <button type="button" aria-current={e.id === open.id} className={`w-full px-3 py-3 text-left hover:bg-surface ${e.id === open.id ? "bg-surface" : ""}`} onClick={() => setOpenId(e.id)}>
                  <span className="block font-semibold">{e.subject}</span>
                  <span className="nums block text-sm text-muted">{e.recipient}, {formatTime(e.createdAt)}</span>
                </button>
              </li>
            ))}
          </ul>
          {/* sandbox: whatever is in the email can't run scripts or reach this page */}
          <iframe title={open.subject} sandbox="" srcDoc={open.html} className="h-[36rem] w-full rounded-xl border border-line" />
        </div>
      )}
    </>
  );
}
