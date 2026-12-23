import { Navigate, useRoutes } from "react-router";
import { AdminLayout } from "./AdminLayout";
import { LoginPage } from "./LoginPage";
import { OrderDetailPage } from "./OrderDetailPage";
import { OrdersPage } from "./OrdersPage";
import { OutboxPage } from "./OutboxPage";
import { StockPage } from "./StockPage";

export default function AdminRoutes() {
  return useRoutes([
  { path: "login", element: <LoginPage /> },
  {
    element: <AdminLayout />,
    children: [
      { index: true, element: <Navigate to="/admin/orders" replace /> },
      { path: "orders", element: <OrdersPage /> },
      { path: "orders/:number", element: <OrderDetailPage /> },
      { path: "stock", element: <StockPage /> },
      { path: "outbox", element: <OutboxPage /> },
      { path: "*", element: <Navigate to="/admin/orders" replace /> },
    ],
  },
  ]);
}
