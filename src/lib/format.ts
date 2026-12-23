// All prices arrive in haléře and are formatted in one place.
const czk = new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "CZK" });
const czkWhole = new Intl.NumberFormat("cs-CZ", {
  style: "currency",
  currency: "CZK",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** 28900 → "289 Kč", 11560 → "115,60 Kč". Whole crowns drop the ",00". */
export const formatCzk = (hal: number) => (hal % 100 === 0 ? czkWhole : czk).format(hal / 100);

/** Price per 100 g, the unit price Czech shops show for goods sold by weight. */
export const pricePer100g = (hal: number, netGrams: number) =>
  formatCzk(Math.round((hal * 100) / netGrams));

/** Czech plural for pieces: 1 kus, 2–4 kusy, 5+ kusů. */
export function kusu(n: number) {
  if (n === 1) return "Poslední kus";
  if (n >= 2 && n <= 4) return `Poslední ${n} kusy`;
  return `Posledních ${n} kusů`;
}

const dateTime = new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit", timeZone: "Europe/Prague" });

/** "2026-12-28T09:30:00Z" → "28. prosince v 10:30" */
export const formatDeadline = (iso: string) => dateTime.format(new Date(iso));
