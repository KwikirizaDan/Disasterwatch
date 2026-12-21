/**
 * The current situation shown in the header's situation rail.
 * Sample data until the alerts API is wired in: `sample: true` keeps the "Sample data" label
 * visible. Readings come from sensors or verified staff, never from AI (AGENTS.md).
 */
export const CURRENT_SITUATION = {
  hazard: "flood",
  severity: "watch", // watch | warning | critical (lib/vocab.js SEVERITY)
  place: "Kampala",
  summary: "Nakivubo channel at 3.2 m and rising",
  updatedAt: "2026-12-18T12:00:00Z",
  href: "/alerts",
  sample: true,
};
