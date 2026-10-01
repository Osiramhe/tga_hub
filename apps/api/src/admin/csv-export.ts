const FORMULA_PREFIX = /^[=+\-@\t\r]/;

export function sanitizeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  const raw = String(value);
  const needsQuote =
    raw.includes(",") || raw.includes('"') || raw.includes("\n") || raw.includes("\r");
  let safe = raw;
  if (FORMULA_PREFIX.test(safe)) {
    safe = `'${safe}`;
  }
  if (needsQuote) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildCsv(
  headers: string[],
  rows: (string | number | null | undefined)[][],
): string {
  const lines = [
    headers.map((h) => sanitizeCsvCell(h)).join(","),
    ...rows.map((row) => row.map((cell) => sanitizeCsvCell(cell)).join(",")),
  ];
  return `${lines.join("\r\n")}\r\n`;
}
