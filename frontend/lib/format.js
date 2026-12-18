/**
 * Formatting helpers. Dates are formatted in UTC with a fixed locale so the server render
 * and the browser render always match (no hydration mismatch).
 */
const DATE_TIME = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "UTC",
});
const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const NUMBER = new Intl.NumberFormat("en-GB");

/** "14 Mar, 14:00" */
export function formatDateTime(iso) {
  return DATE_TIME.format(new Date(iso)).replace(" at ", ", ");
}

/** "14 Mar 2026" */
export function formatDate(iso) {
  return DATE.format(new Date(iso));
}

export function formatNumber(n) {
  return n == null ? "–" : NUMBER.format(n);
}

/** "2 hours ago", relative to `now` (ms). */
export function formatRelative(iso, now) {
  const diff = Math.max(0, now - new Date(iso).getTime());
  const min = Math.round(diff / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 48) return `${h} ${h === 1 ? "hour" : "hours"} ago`;
  const d = Math.round(h / 24);
  return `${d} days ago`;
}
