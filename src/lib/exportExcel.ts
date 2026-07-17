import * as XLSX from 'xlsx';

/**
 * Exports an array of flat row objects to a downloaded .xlsx file.
 * `columns` controls column order/labels; only these keys are included.
 */
export function exportToExcel<T>(
  rows: T[],
  columns: { key: keyof T; header: string }[],
  filename: string,
  sheetName = 'Sheet1'
): void {
  const data = rows.map((row) => {
    const out: Record<string, unknown> = {};
    for (const col of columns) {
      out[col.header] = row[col.key] ?? '';
    }
    return out;
  });

  const worksheet = XLSX.utils.json_to_sheet(data, {
    header: columns.map((c) => c.header),
  });
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31));

  const safeFilename = filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`;
  XLSX.writeFile(workbook, safeFilename);
}
