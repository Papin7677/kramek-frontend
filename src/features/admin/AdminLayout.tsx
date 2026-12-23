import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { ApiError } from "../../api/client";
import { useLogout, useMe } from "./api";
import { useEnglishPage } from "./useEnglishPage";

const tab = ({ isActive }: { isActive: boolean }) => `rounded-lg px-3 py-2 hover:bg-surface ${isActive ? "bg-surface font-semibold" : ""}`;

/** Everything behind the login. The server checks every request again; this only decides what to show. */
export function AdminLayout() {
  useEnglishPage();
  const me = useMe();
  const logout = useLogout();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  if (me.isPending) return <p className="p-8">Loading…</p>;
  if (me.isError) {
    if (me.error instanceof ApiError && me.error.status === 401) return <Navigate to="/admin/login" replace state={{ from: pathname }} />;
    return (
      <p role="alert" className="p-8">
        The admin is unreachable right now. <button type="button" className="underline" onClick={() => me.refetch()}>Try again</button>
      </p>
    );
  }
  return (
    <div className="min-h-svh">
      {me.data.readOnly && <p className="bg-[#F2EDE7] px-4 py-1.5 text-center text-sm">Demo login: you can look around, but not change anything. Personal data is hidden.</p>}
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3 md:px-8">
          <Link to="/admin" className="text-xl font-bold">
            Krámek admin
          </Link>
          <nav aria-label="Admin" className="flex flex-wrap gap-1 text-[0.9375rem]">
            <NavLink to="/admin/orders" className={tab}>Orders</NavLink>
            <NavLink to="/admin/stock" className={tab}>Stock</NavLink>
            <NavLink to="/admin/outbox" className={tab}>Outbox</NavLink>
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm text-muted">
            <span className="max-sm:hidden">{me.data.email}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => logout.mutate(undefined, { onSuccess: () => navigate("/admin/login") })}>
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8 md:px-8">
        <Outlet />
      </main>
    </div>
  );
}
