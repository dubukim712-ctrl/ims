import {
  REPORT_TYPE_OPTIONS,
  formatReportTimestamp,
  getReportStatusLabel,
  toDateInputValue,
  type ReportRow,
  type ReportType,
} from "@/lib/reports";

export function buildReportCsv({
  branchName,
  reportType,
  rangeLabel,
  generatedAt,
  rows,
  includeMovement,
}: {
  branchName: string;
  reportType: ReportType;
  rangeLabel: string;
  generatedAt: Date;
  rows: ReportRow[];
  includeMovement: boolean;
}): string {
  const reportLabel =
    REPORT_TYPE_OPTIONS.find((option) => option.value === reportType)?.label ??
    "Inventory Report";
  const headers = [
    "Item Name",
    "Category",
    "Current Stock",
    "Unit",
    "Reorder Level",
    "Unit Cost (₱)",
    "Total Value (₱)",
    "Status",
  ];
  if (includeMovement) {
    headers.push("Restocked Qty", "Used Qty", "Movement Value (₱)");
  }

  const lines = [
    csvRow(["J.CRESCENT CAFE & EATERY"]),
    csvRow(["Inventory Report"]),
    csvRow(["Branch", branchName]),
    csvRow(["Report Type", reportLabel]),
    csvRow(["Period", rangeLabel]),
    csvRow(["Generated", formatReportTimestamp(generatedAt)]),
    "",
    csvRow(headers),
    ...rows.map(({ ingredient, totalValue, movement }) => {
      const cells: Array<string | number> = [
        ingredient.name,
        ingredient.category,
        ingredient.current_stock,
        ingredient.unit,
        ingredient.reorder_level,
        ingredient.cost_per_unit,
        totalValue,
        getReportStatusLabel(ingredient),
      ];
      if (includeMovement) {
        cells.push(
          movement?.restockedQty ?? 0,
          movement?.usedQty ?? 0,
          movement?.movementValue ?? 0,
        );
      }
      return csvRow(cells);
    }),
  ];

  return `\uFEFF${lines.join("\r\n")}`;
}

export function getReportFilename(value: Date = new Date()): string {
  return `jcrescent-inventory-report-${toDateInputValue(value)}.csv`;
}

export function downloadCsv(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function csvRow(cells: Array<string | number>): string {
  return cells.map(csvCell).join(",");
}

function csvCell(value: string | number): string {
  if (typeof value === "number") return String(value);

  const safeValue = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safeValue.replace(/"/g, '""')}"`;
}
