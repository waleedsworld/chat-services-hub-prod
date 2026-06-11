import Papa from "papaparse";

/**
 * Serialise an array of flat records to CSV and trigger a browser download.
 *
 * Kept framework-agnostic so any page (campaign numbers, contact lists, survey
 * results, …) can offer a one-click export without duplicating the Blob/anchor
 * plumbing. Uses the same `papaparse` dependency the CSV importers already rely
 * on, so no new packages are introduced.
 *
 * @param rows      Records to export. Column order follows the first row's keys.
 * @param filename  Suggested download name. `.csv` is appended when missing.
 */
export function exportToCsv<T extends Record<string, unknown>>(
  rows: T[],
  filename: string,
): void {
  if (!rows.length) return;

  const csv = Papa.unparse(rows);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();

  // Clean up the temporary anchor + object URL so we don't leak memory.
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
