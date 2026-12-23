import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, Link } from "react-router";
import { RouterProvider } from "react-router/dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import { ApiError } from "./api/client";
import { Layout } from "./components/Layout";
import { PageMessage } from "./components/PageState";
import { AdminApp } from "./features/admin/AdminApp";
import { CartPage } from "./features/cart/CartPage";
import { ProductListPage } from "./features/catalog/ProductListPage";
import { ProductPage } from "./features/catalog/ProductPage";
import { CheckoutPage } from "./features/checkout/CheckoutPage";
import { PrivacyPage } from "./features/legal/PrivacyPage";
import { OrderPage } from "./features/order/OrderPage";

const backToShop = (
  <Link to="/" className="btn btn-primary">
    Zpět do obchodu
  </Link>
);

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <ProductListPage /> },
      { path: "produkt/:slug", element: <ProductPage /> },
      { path: "kosik", element: <CartPage /> },
      { path: "pokladna", element: <CheckoutPage /> },
      { path: "objednavka/:token", element: <OrderPage /> },
      { path: "soukromi", element: <PrivacyPage /> },
      { path: "*", element: <PageMessage title="Tahle stránka neexistuje.">{backToShop}</PageMessage> },
    ],
  },
  { path: "/admin/*", element: <AdminApp /> },
]);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: (failures, error) => !(error instanceof ApiError && error.status < 500) && failures < 2 },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
