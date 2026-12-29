/**
 * Minimal client for the AFD FastAPI service (docs/SPECS.md §3).
 *
 * - Base path `/v1`, JSON, UTC timestamps.
 * - Sessions are cookie based (SuperTokens), so every call sends credentials.
 * - Errors follow `{ error: { code, message, details } }`.
 *
 * Auth wiring itself lives in `features/auth/`; this helper is for product endpoints only.
 */
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

/** Absolute address for a stored report photo: local storage returns a path on the API. */
export const photoSrc = (url) => (/^https?:\/\//.test(url) ? url : `${API_BASE_URL}${url}`);

/**
 * Calls the API and never throws. Returns `{ ok, status, data, error, offline }`.
 * `offline` is true when the request never reached the server (network failure).
 */
export async function apiFetch(path, { method = "GET", body, headers = {}, signal } = {}) {
  // FormData (file uploads) goes as multipart: the browser sets the Content-Type and boundary.
  const multipart = typeof FormData !== "undefined" && body instanceof FormData;
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      credentials: "include",
      signal,
      headers: {
        Accept: "application/json",
        ...(body !== undefined && !multipart ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : multipart ? body : JSON.stringify(body),
    });
    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        data: null,
        error: errorMessage(data) || `Request failed with status ${res.status}.`,
        offline: false,
      };
    }
    return { ok: true, status: res.status, data, error: null, offline: false };
  } catch (err) {
    if (err?.name === "AbortError") return { ok: false, status: 0, data: null, error: "Request cancelled.", offline: false };
    return { ok: false, status: 0, data: null, error: "Could not reach the server.", offline: true };
  }
}

/**
 * The API's explanation: `{ error: { message } }`, FastAPI's `{ detail: "..." }`, or its
 * validation list `{ detail: [{ msg }] }`, which is joined into one sentence.
 */
function errorMessage(data) {
  if (data?.error?.message) return data.error.message;
  const detail = data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((d) => String(d?.msg ?? "").replace(/^Value error, /, ""))
      .filter(Boolean)
      .map((m) => m.charAt(0).toUpperCase() + m.slice(1).replace(/\.?$/, "."))
      .join(" ");
  }
  return "";
}

/** Random key for the `Idempotency-Key` header on POST requests (SPECS.md §3). */
export function newIdempotencyKey() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}
