"use client";
import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

/** One QueryClient per browser tab. Staff data is fresh for 30 s, then refetched on focus. */
export function QueryProvider({ children }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: true },
          mutations: { retry: 0 },
        },
      }),
  );
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

/**
 * apiFetch for TanStack Query: resolves with the data, rejects with an Error whose message is
 * the API's own explanation, so `error.message` can be shown as is.
 */
export async function apiQuery(path, init) {
  const res = await apiFetch(path, init);
  if (!res.ok) throw new Error(res.error || "Request failed.");
  return res.data;
}

/** Builds `path?query` from an object, leaving out empty values. */
export function withParams(path, params = {}) {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""),
  ).toString();
  return query ? `${path}?${query}` : path;
}
