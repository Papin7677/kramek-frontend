import { z } from "zod";

// Mirrors the server's rules (CheckoutRequest.java), so mistakes show before anything is sent.
export const checkoutSchema = z
  .object({
    email: z.email("Zadejte e-mail ve tvaru jana@example.cz"),
    phone: z.string().trim().regex(/^\+42[01] ?\d{3} ?\d{3} ?\d{3}$/, "Zadejte telefon ve tvaru +420 777 123 456"),
    firstName: z.string().trim().min(1, "Vyplňte jméno").max(100, "Jméno je příliš dlouhé"),
    lastName: z.string().trim().min(1, "Vyplňte příjmení").max(100, "Příjmení je příliš dlouhé"),
    shippingMethod: z.enum(["PACKETA_PICKUP", "PACKETA_HOME"]),
    packetaPointId: z.string(),
    packetaPointName: z.string(),
    street: z.string().trim(),
    city: z.string().trim(),
    zip: z.string().trim(),
    paymentMethod: z.enum(["CARD", "BANK_TRANSFER"]),
  })
  .superRefine((v, ctx) => {
    const need = (path: "packetaPointId" | "street" | "city" | "zip", ok: boolean, message: string) => {
      if (!ok) ctx.addIssue({ code: "custom", path: [path], message });
    };
    if (v.shippingMethod === "PACKETA_PICKUP") {
      need("packetaPointId", v.packetaPointId !== "", "Vyberte výdejní místo");
    } else {
      need("street", v.street !== "", "Vyplňte ulici a číslo domu");
      need("city", v.city !== "", "Vyplňte město");
      need("zip", /^\d{3} ?\d{2}$/.test(v.zip), "Zadejte PSČ ve tvaru 118 00");
    }
  });

export type CheckoutForm = z.infer<typeof checkoutSchema>;

/** Sends only what belongs to the chosen delivery, so a hidden half-filled field can't fail the order. */
export function toRequest(f: CheckoutForm) {
  const { packetaPointId, packetaPointName, street, city, zip, ...rest } = f;
  return f.shippingMethod === "PACKETA_PICKUP" ? { ...rest, packetaPointId, packetaPointName } : { ...rest, street, city, zip };
}
