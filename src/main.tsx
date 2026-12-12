import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import { Layout } from "./components/Layout";
import { Link } from "react-router";
import { CartProvider } from "./features/cart/CartContext";
import { CartPage } from "./features/cart/CartPage";
import { ProductListPage } from "./features/catalog/ProductListPage";
import { ProductPage } from "./features/catalog/ProductPage";

function NotFound() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24 md:px-8">
      <h1 className="text-4xl font-bold">Tahle stránka neexistuje.</h1>
      <Link to="/" className="btn btn-primary mt-8">
        Zpět do obchodu
      </Link>
    </section>
  );
}

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <ProductListPage /> },
      { path: "produkt/:slug", element: <ProductPage /> },
      { path: "kosik", element: <CartPage /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <RouterProvider router={router} />
      </CartProvider>
    </QueryClientProvider>
  </StrictMode>,
);
