/** CSV text from a header row and data rows. Every cell is quoted, so commas and quotes are safe. */
export function toCsv(header, rows) {
  const quote = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  // A leading = + - @ would run as a formula in a spreadsheet; prefix a quote mark to keep it text.
  const safe = (v) => (/^[=+\-@]/.test(String(v ?? "")) ? `'${v}` : v);
  return [header, ...rows].map((r) => r.map((v) => quote(safe(v))).join(",")).join("\r\n");
}

/** Save CSV text as a file in the browser. */
export function downloadCsv(filename, header, rows) {
  const url = URL.createObjectURL(new Blob([toCsv(header, rows)], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}

/** Today as YYYY-MM-DD, for file names. */
export const today = () => new Date().toISOString().slice(0, 10);
