import createClient from "openapi-fetch";
import type { paths } from "./schema";

export const api = createClient<paths>({ baseUrl: window.location.origin, fetch: (request) => fetch(request) });

function csrfToken() {
  const cookie = document.cookie.split("; ").find((c) => c.startsWith("XSRF-TOKEN="));
  return cookie ? decodeURIComponent(cookie.slice("XSRF-TOKEN=".length)) : null;
}

/** Every request that changes data must echo this cookie. Fetched when missing, e.g. right after a login. */
export async function ensureCsrfToken() {
  if (!csrfToken()) await fetch("/api/csrf", { credentials: "same-origin" });
  return csrfToken();
}

api.use({
  async onRequest({ request }) {
    if (request.method !== "GET") {
      const token = await ensureCsrfToken();
      if (token) request.headers.set("X-XSRF-TOKEN", token);
    }
    return request;
  },
});

/** An error answer from the API with its status, so pages can explain it in their own words. */
export class ApiError extends Error {
  readonly status: number;
  readonly problem: { detail?: string; skuIds?: number[] };

  constructor(status: number, problem: unknown) {
    super(`API answered ${status}`);
    this.status = status;
    this.problem = typeof problem === "object" && problem !== null ? problem : {};
  }
}

/** Unwraps an openapi-fetch result: returns the data or throws an ApiError. */
export function unwrap<T>(result: { data?: T; error?: unknown; response: Response }): T {
  if (!result.response.ok) throw new ApiError(result.response.status, result.error);
  return result.data as T;
}
