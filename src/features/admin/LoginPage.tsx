import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { ApiError } from "../../api/client";
import { useLogin } from "./api";
import { useEnglishPage } from "./useEnglishPage";

export function LoginPage() {
  useEnglishPage();
  const login = useLogin();
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? "/admin/orders";
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const status = login.error instanceof ApiError ? login.error.status : 0;
  return (
    <main className="mx-auto max-w-sm px-5 py-16">
      <h1 className="text-3xl font-bold">Krámek admin</h1>
      <form
        className="mt-8 space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          login.mutate({ username, password }, { onSuccess: () => navigate(from, { replace: true }) });
        }}
      >
        <div>
          <label htmlFor="username" className="field-label">Email</label>
          <input id="username" type="email" required autoComplete="username" className="field" value={username} onChange={(e) => setUsername(e.target.value)} />
        </div>
        <div>
          <label htmlFor="password" className="field-label">Password</label>
          <input id="password" type="password" required autoComplete="current-password" className="field" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {login.isError && (
          <p role="alert" className="error-text">
            {status === 401 ? "Wrong email or password." : status === 429 ? "Too many attempts. Wait a minute and try again." : "Logging in didn't work. Please try again."}
          </p>
        )}
        <button type="submit" className="btn btn-primary w-full" disabled={login.isPending}>
          Log in
        </button>
      </form>
      <div className="mt-8 rounded-lg bg-surface p-4 text-[0.9375rem]">
        <p>Just looking? The demo login is read-only.</p>
        <p className="mt-1 text-muted">demo@kramek.example / demo</p>
        <button
          type="button"
          className="link mt-2 py-1"
          onClick={() => {
            setUsername("demo@kramek.example");
            setPassword("demo");
          }}
        >
          Fill it in
        </button>
      </div>
    </main>
  );
}
