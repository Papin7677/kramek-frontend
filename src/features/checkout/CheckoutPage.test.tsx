import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { CheckoutPage } from "./CheckoutPage";

const cart = {
  lines: [{ skuId: 1, code: "E", productName: "Ethiopia", skuName: "250 g", unitPriceHal: 28900, quantity: 1, lineTotalHal: 28900, available: 9 }],
  itemsTotalHal: 28900,
};
let checkouts: { key: string | null; body: unknown }[];
let answer: () => Response;

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

beforeEach(() => {
  checkouts = [];
  answer = () => json({ orderNumber: "1", token: "tok", paymentMethod: "BANK_TRANSFER", gatewayUrl: null }, 201);
  document.cookie = "XSRF-TOKEN=t";
  vi.stubGlobal("fetch", async (input: Request | string) => {
    const req = input instanceof Request ? input : new Request(new URL(input, "http://localhost"));
    const path = new URL(req.url).pathname;
    if (path === "/api/cart") return json(cart);
    if (path === "/api/shipping/config") return json({ mode: "mock", widgetApiKey: "" });
    if (path === "/api/shipping/points") return json([{ id: "9001", name: "Z-BOX", street: "T 1", city: "Praha", zip: "110 00" }]);
    if (path === "/api/checkout/shipping-options") {
      return json([{ method: "PACKETA_PICKUP", priceHal: 7900, freeFromHal: 150000 }, { method: "PACKETA_HOME", priceHal: 11900, freeFromHal: 200000 }]);
    }
    if (path === "/api/checkout") {
      checkouts.push({ key: req.headers.get("Idempotency-Key"), body: await req.json() });
      return answer();
    }
    return json({}, 404);
  });
});
afterEach(() => vi.unstubAllGlobals());

function open() {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={["/pokladna"]}>
        <Routes>
          <Route path="/pokladna" element={<CheckoutPage />} />
          <Route path="/objednavka/:token" element={<p>order page</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

async function fill(user: ReturnType<typeof userEvent.setup>) {
  await user.type(await screen.findByLabelText("Jméno"), "Jana");
  await user.type(screen.getByLabelText("Příjmení"), "Nováková");
  await user.type(screen.getByLabelText("E-mail"), "jana@example.cz");
  await user.clear(screen.getByLabelText("Telefon"));
  await user.type(screen.getByLabelText("Telefon"), "+420777123456");
  await user.click(await screen.findByRole("option"));
}

it("explains what is missing and sends nothing", async () => {
  const user = open();
  await user.click(await screen.findByRole("button", { name: "Objednat" }));
  expect(await screen.findByText("Vyplňte jméno")).toBeVisible();
  expect(screen.getByText("Vyberte výdejní místo")).toBeVisible();
  expect(screen.getByLabelText("Jméno")).toHaveAttribute("aria-invalid", "true");
  expect(checkouts).toHaveLength(0);
});

it("shows the full price including the chosen delivery before ordering", async () => {
  const user = open();
  await waitFor(() => expect(screen.getByText(/368\sKč/)).toBeVisible());
  await user.click(screen.getByLabelText(/Doručení na adresu/));
  expect(screen.getByText(/408\sKč/)).toBeVisible();
});

it("retries with the same key after a failure, then opens the order", async () => {
  const user = open();
  await fill(user);
  answer = () => json({ detail: "boom" }, 500);
  await user.click(screen.getByRole("button", { name: "Objednat" }));
  expect(await screen.findByText(/objednávka se nevytvoří dvakrát/)).toBeVisible();
  answer = () => json({ orderNumber: "1", token: "tok", paymentMethod: "BANK_TRANSFER", gatewayUrl: null }, 201);
  await user.click(screen.getByRole("button", { name: "Objednat" }));
  expect(await screen.findByText("order page")).toBeVisible();
  expect(checkouts).toHaveLength(2);
  expect(checkouts[0].key).toBeTruthy();
  expect(checkouts[1].key).toBe(checkouts[0].key);
  expect(checkouts[1].body).toMatchObject({ packetaPointId: "9001" });
});

it("points back to the cart when something sold out meanwhile", async () => {
  const user = open();
  await fill(user);
  answer = () => json({ detail: "x", skuIds: [1] }, 409);
  await user.click(screen.getByRole("button", { name: "Objednat" }));
  expect(await screen.findByRole("link", { name: "Upravit košík" })).toHaveAttribute("href", "/kosik");
});
