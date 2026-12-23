import { describe, expect, it } from "vitest";
import { checkoutSchema, toRequest, type CheckoutForm } from "./schema";

const form: CheckoutForm = {
  email: "jana@example.cz", phone: "+420 777 123 456", firstName: "Jana", lastName: "Nováková",
  shippingMethod: "PACKETA_HOME", packetaPointId: "", packetaPointName: "",
  street: "Letenská 1", city: "Praha", zip: "118 00", paymentMethod: "BANK_TRANSFER",
};
const problems = (f: Partial<CheckoutForm>) =>
  checkoutSchema.safeParse({ ...form, ...f }).error?.issues.map((i) => i.path.join(".")) ?? [];

describe("checkout form", () => {
  it("accepts a complete form", () => expect(problems({})).toEqual([]));
  it("asks for the address only for home delivery", () => {
    expect(problems({ street: "", city: "", zip: "1" })).toEqual(["street", "city", "zip"]);
    expect(problems({ shippingMethod: "PACKETA_PICKUP", street: "", city: "", zip: "" })).toEqual(["packetaPointId"]);
  });
  it("rejects foreign phones and broken e-mails like the server does", () => {
    expect(problems({ phone: "777123456" })).toEqual(["phone"]);
    expect(problems({ email: "jana@" })).toEqual(["email"]);
  });
  it("never sends the fields of the delivery that wasn't chosen", () => {
    expect(toRequest(form)).not.toHaveProperty("packetaPointId");
    const pickup = toRequest({ ...form, shippingMethod: "PACKETA_PICKUP", packetaPointId: "9001", zip: "half" });
    expect(pickup).not.toHaveProperty("zip");
    expect(pickup).toHaveProperty("packetaPointId", "9001");
  });
});
