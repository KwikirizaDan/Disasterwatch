"use client";

import { useSyncExternalStore } from "react";

/**
 * Current time in ms, refreshed every minute. Returns `null` during the server render and
 * hydration so relative labels ("2 hours ago") never cause a hydration mismatch.
 */
let now = null;
const listeners = new Set();
let timer = null;

function subscribe(cb) {
  listeners.add(cb);
  if (!timer) {
    now = Date.now();
    timer = setInterval(() => {
      now = Date.now();
      listeners.forEach((l) => l());
    }, 60_000);
  }
  return () => {
    listeners.delete(cb);
    if (listeners.size === 0) {
      clearInterval(timer);
      timer = null;
    }
  };
}

export function useNow() {
  return useSyncExternalStore(
    subscribe,
    () => now,
    () => null
  );
}

/** `navigator.onLine` as a hook; `true` on the server. */
function subscribeOnline(cb) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}

export function useOnline() {
  return useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true
  );
}
