import { lazy, Suspense } from "react";

// Loaded on demand: customers never download the admin.
const AdminRoutes = lazy(() => import("./AdminRoutes"));

export function AdminApp() {
  return (
    <Suspense fallback={<p className="p-8">Loading…</p>}>
      <AdminRoutes />
    </Suspense>
  );
}
