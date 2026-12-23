import type { ReactNode } from "react";

/** A whole-page message: something is missing, empty or failed, and here is what to do. */
export function PageMessage({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 md:px-8">
      <h1 className="text-4xl font-bold">{title}</h1>
      {text && <p className="mt-3 max-w-[50ch] text-lg text-muted">{text}</p>}
      {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
    </section>
  );
}

export function PageWaiting({ label }: { label: string }) {
  return (
    <section className="mx-auto max-w-6xl px-5 pt-10 md:px-8" aria-busy="true" aria-label={label}>
      <div className="waiting h-10 w-56 rounded-lg bg-surface" />
      <div className="waiting mt-8 h-40 rounded-xl bg-surface" />
    </section>
  );
}
