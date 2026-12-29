import { apiQuery, withParams } from "@/lib/query";

/**
 * Staff console calls for TanStack Query. The API checks every role again
 * (backend/app/dependencies.py); the console only hides what a role cannot use.
 */
export const adminApi = {
  list: (path, params) => apiQuery(withParams(path, params)),
  create: (path, body) => apiQuery(path, { method: "POST", body }),
  update: (path, body) => apiQuery(path, { method: "PATCH", body }),
  remove: (path) => apiQuery(path, { method: "DELETE" }),
};

/** The fields of `next` that differ from `previous`, so a PATCH sends only real changes. */
export function changedFields(previous, next) {
  const out = {};
  for (const [key, value] of Object.entries(next)) {
    if ((previous?.[key] ?? null) !== (value ?? null)) out[key] = value;
  }
  return out;
}

/** Query keys: every list of a resource starts with its key, so one invalidation refreshes all. */
export const keys = {
  categories: ["categories"],
  districts: ["districts"],
  users: ["users"],
  events: ["events"],
  reports: ["reports"],
  assignments: (eventId) => ["assignments", eventId],
  apiKeys: ["api-keys"],
};
