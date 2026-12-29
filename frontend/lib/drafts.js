"use client";
import { useSyncExternalStore } from "react";

/**
 * Form drafts kept in this browser only (localStorage). Nothing is sent to the server until the
 * form is submitted, and a draft is deleted once its form is saved. Keep secrets and phone
 * numbers out of drafts: anyone using the same browser profile can read them.
 */
const PREFIX = "afd:draft:";
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

function subscribe(listener) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readRaw(key) {
  try {
    return window.localStorage.getItem(PREFIX + key);
  } catch {
    return null;
  }
}

export function loadDraft(key) {
  const raw = readRaw(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Saves `data` with a timestamp. Returns false when the browser refuses (private mode, full). */
export function saveDraft(key, data) {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify({ ...data, savedAt: new Date().toISOString() }));
    emit();
    return true;
  } catch {
    return false;
  }
}

export function clearDraft(key) {
  try {
    window.localStorage.removeItem(PREFIX + key);
  } catch {
    /* nothing stored */
  }
  emit();
}

/** The saved draft for `key`, or null. Renders null on the server, then the stored value. */
export function useDraft(key) {
  const raw = useSyncExternalStore(subscribe, () => readRaw(key), () => null);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export const savedAtText = (iso) =>
  iso ? new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "";
