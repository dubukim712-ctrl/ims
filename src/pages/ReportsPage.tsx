import { useEffect, useMemo, useState } from "react";
import { Download, FileSpreadsheet, Printer } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { StatCard } from "@/components/ui/StatCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { ReportFilters } from "@/components/reports/ReportFilters";
import { ReportTable } from "@/components/reports/ReportTable";
import { useBranches } from "@/context/BranchContext";
import { useIngredients } from "@/hooks/useIngredients";
import { useStockLogsForRange } from "@/hooks/useStock";
import { getErrorMessage } from "@/lib/errors";
import { formatMoney } from "@/lib/format";
import {
  buildReportCsv,
  downloadCsv,
  getReportFilename,
} from "@/lib/reportCsv";
import {
  REPORT_TYPE_OPTIONS,
  buildReportRows,
  formatReportTimestamp,
  getReportWindow,
  summariseMovements,
  toDateInputValue,
  type ReportRange,
  type ReportType,
} from "@/lib/reports";

export function ReportsPage() {
  const { selectedBranch } = useBranches();
  const ingredientsQuery = useIngredients();
  const [reportType, setReportType] = useState<ReportType>("valuation");
  const [range, setRange] = useState<ReportRange>("last30");
  const [customFrom, setCustomFrom] = useState(() =>
    toDateInputValue(new Date(Date.now() - 29 * 24 * 60 * 60 * 1000)),
  );
  const [customTo, setCustomTo] = useState(() => toDateInputValue());
  const [category, setCategory] = useState("All Categories");
  const [generatedAt, setGeneratedAt] = useState(() => new Date());

  const dateWindow = useMemo(
    () => getReportWindow(range, customFrom, customTo),
    [range, customFrom, customTo],
  );
  const logsQuery = useStockLogsForRange(
    dateWindow.from.toISOString(),
    dateWindow.to.toISOString(),
  );

  const ingredients = ingredientsQuery.data ?? [];
  const categories = useMemo(
    () => [...new Set(ingredients.map((item) => item.category))].sort(),
    [ingredients],
  );

  useEffect(() => {
    if (category !== "All Categories" && !categories.includes(category)) {
      setCategory("All Categories");
    }
  }, [categories, category]);

  const scopedIngredients = useMemo(
    () =>
      category === "All Categories"
        ? ingredients
        : ingredients.filter((item) => item.category === category),
    [ingredients, category],
  );

  const movement = useMemo(
    () => summariseMovements(logsQuery.data ?? [], ingredients, category),
    [logsQuery.data, ingredients, category],
  );

  const rows = useMemo(
    () => buildReportRows(reportType, scopedIngredients, movement),
    [reportType, scopedIngredients, movement],
  );

  const stats = useMemo(() => {
    const totalValue = scopedIngredients.reduce(
      (total, item) => total + item.current_stock * item.cost_per_unit,
      0,
    );
    const outOfStock = scopedIngredients.filter(
      (item) => item.current_stock <= 0,
    ).length;
    const lowOrOut = scopedIngredients.filter(
      (item) => item.current_stock <= item.reorder_level,
    ).length;

    return { totalValue, outOfStock, lowOrOut };
  }, [scopedIngredients]);

  const reportLabel =
    REPORT_TYPE_OPTIONS.find((option) => option.value === reportType)?.label ??
    "Inventory Report";
  const branchName = selectedBranch?.name ?? "No branch selected";
  const isMovementReport = reportType === "movement";

  const handleExport = () => {
    const exportedAt = new Date();
    const csv = buildReportCsv({
      branchName,
      reportType,
      rangeLabel: dateWindow.label,
      generatedAt: exportedAt,
      rows,
      includeMovement: isMovementReport,
    });
    downloadCsv(getReportFilename(exportedAt), csv);
  };

  const handlePrint = () => {
    setGeneratedAt(new Date());
    window.setTimeout(() => window.print(), 0);
  };

  const emptyCopy = isMovementReport
    ? {
        title: "No stock movements in this period",
        description:
          "Try a wider date range or a different category to see movement activity.",
      }
    : reportType === "low-stock"
      ? {
          title: "All stock looks healthy",
          description:
            "No items in this view are at or below their reorder level.",
        }
      : {
          title: "No inventory items found",
          description:
            "Add ingredients to this branch to generate a stock valuation.",
        };

  return (
    <div className="space-y-5">
      <div className="no-print">
        <PageHeader
          title="Inventory Reports"
          description="Generate stock valuation, reorder lists, and movement summaries."
          actions={
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleExport}
                disabled={ingredientsQuery.isLoading || !selectedBranch}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Export CSV
              </Button>
              <Button onClick={handlePrint} disabled={!selectedBranch}>
                <Printer className="h-4 w-4" aria-hidden="true" />
                Print / PDF
              </Button>
            </div>
          }
        />
      </div>

      <div className="print-only">
        <p className="font-display text-2xl text-espresso-900">
          J.CRESCENT CAFE &amp; EATERY
        </p>
        <h1 className="mt-1 font-display text-xl text-espresso-900">
          Inventory Report · {reportLabel}
        </h1>
        <div className="mt-2 grid gap-1 text-xs text-espresso-500 sm:grid-cols-2">
          <p>
            <span className="font-semibold text-espresso-800">Branch:</span>{" "}
            {branchName}
          </p>
          <p>
            <span className="font-semibold text-espresso-800">Period:</span>{" "}
            {dateWindow.label}
          </p>
          <p>
            <span className="font-semibold text-espresso-800">Category:</span>{" "}
            {category}
          </p>
          <p>
            <span className="font-semibold text-espresso-800">Generated:</span>{" "}
            {formatReportTimestamp(generatedAt)}
          </p>
        </div>
      </div>

      <ReportFilters
        reportType={reportType}
        onReportTypeChange={setReportType}
        range={range}
        onRangeChange={setRange}
        customFrom={customFrom}
        customTo={customTo}
        onCustomFromChange={setCustomFrom}
        onCustomToChange={setCustomTo}
        category={category}
        onCategoryChange={setCategory}
        categories={categories}
        branchName={branchName}
        rangeLabel={dateWindow.label}
        isFetching={logsQuery.isFetching}
      />

      <div className="print-kpis grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Total items"
          value={String(scopedIngredients.length)}
          hint={`${categories.length} categor${categories.length === 1 ? "y" : "ies"} tracked`}
        />
        <StatCard
          label="Total stock value"
          value={formatMoney(stats.totalValue)}
          hint="At current unit cost"
        />
        <StatCard
          label="Low / out of stock"
          value={String(stats.lowOrOut)}
          hint={`${stats.outOfStock} out of stock`}
        />
        <StatCard
          label="Period usage / restock"
          value={formatMoney(movement.totals.movementValue)}
          hint={`${formatMoney(movement.totals.restockValue)} in · ${formatMoney(movement.totals.usageValue)} out`}
        />
      </div>

      {logsQuery.isError ? (
        <div className="no-print rounded-xl border border-berry-300 bg-berry-50 px-4 py-3 text-xs text-berry-700">
          Movement totals could not be loaded.{" "}
          {getErrorMessage(logsQuery.error)}
        </div>
      ) : null}

      <SectionHeading
        title="Report detail"
        description={`${branchName} · ${reportLabel} · ${dateWindow.label}`}
        action={<Badge variant="neutral">{rows.length} rows</Badge>}
      />

      {ingredientsQuery.isLoading ? (
        <LoadingState label="Loading inventory data…" />
      ) : ingredientsQuery.isError ? (
        <ErrorState
          message={getErrorMessage(ingredientsQuery.error)}
          onRetry={() => void ingredientsQuery.refetch()}
        />
      ) : isMovementReport && logsQuery.isLoading ? (
        <LoadingState label="Loading stock movements…" />
      ) : isMovementReport && logsQuery.isError ? (
        <ErrorState
          message={getErrorMessage(logsQuery.error)}
          onRetry={() => void logsQuery.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          title={emptyCopy.title}
          description={emptyCopy.description}
          icon={FileSpreadsheet}
          action={
            isMovementReport ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRange("last30")}
              >
                Show last 30 days
              </Button>
            ) : undefined
          }
        />
      ) : (
        <ReportTable rows={rows} reportType={reportType} />
      )}
    </div>
  );
}
