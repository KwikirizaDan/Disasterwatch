/**
 * Offline queue for report submissions (UI_SPEC.md §5 "Works with poor connectivity").
 * Stores pending reports in localStorage and retries them when the browser is back online.
 * Each entry keeps its Idempotency-Key so a retry can never create a duplicate report.
 */
const KEY = "afd.reportQueue.v1";

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

function write(items) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* Storage full or blocked: the in-page state still shows the report as unsent. */
  }
}

export function enqueue(entry) {
  write([...read().filter((e) => e.key !== entry.key), entry]);
}

export function pendingCount() {
  return read().length;
}

/**
 * Tries to send every queued report with `send(entry)`, which resolves to an apiFetch result.
 * Keeps entries that failed offline; drops sent ones and ones the server rejected.
 * Returns the list of `{ entry, result }` for sent or rejected entries.
 */
export async function flush(send) {
  const done = [];
  const keep = [];
  for (const entry of read()) {
    const result = await send(entry);
    if (result.offline) keep.push(entry);
    else done.push({ entry, result });
  }
  write(keep);
  return done;
}
