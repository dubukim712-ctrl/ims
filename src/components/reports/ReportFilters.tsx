import { CalendarDays, Loader2, Store } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import {
  REPORT_RANGE_OPTIONS,
  REPORT_TYPE_OPTIONS,
  type ReportRange,
  type ReportType,
} from '@/lib/reports';

interface ReportFiltersProps {
  reportType: ReportType;
  onReportTypeChange: (value: ReportType) => void;
  range: ReportRange;
  onRangeChange: (value: ReportRange) => void;
  customFrom: string;
  customTo: string;
  onCustomFromChange: (value: string) => void;
  onCustomToChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  categories: string[];
  branchName: string;
  rangeLabel: string;
  isFetching: boolean;
}

export function ReportFilters({
  reportType,
  onReportTypeChange,
  range,
  onRangeChange,
  customFrom,
  customTo,
  onCustomFromChange,
  onCustomToChange,
  category,
  onCategoryChange,
  categories,
  branchName,
  rangeLabel,
  isFetching,
}: ReportFiltersProps) {
  return (
    <Card className="no-print space-y-3 p-3 sm:p-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Field label="Report type" htmlFor="report-type">
          <Select
            id="report-type"
            value={reportType}
            onChange={(event) => onReportTypeChange(event.target.value as ReportType)}
          >
            {REPORT_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Date range" htmlFor="report-range">
          <Select
            id="report-range"
            value={range}
            onChange={(event) => onRangeChange(event.target.value as ReportRange)}
          >
            {REPORT_RANGE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Category" htmlFor="report-category">
          <Select
            id="report-category"
            value={category}
            onChange={(event) => onCategoryChange(event.target.value)}
          >
            <option value="All Categories">All Categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Active branch">
          <div className="flex h-11 items-center gap-2 rounded-xl border border-espresso-100 bg-cream-50 px-3.5 text-sm font-semibold text-espresso-800">
            <Store className="h-4 w-4 shrink-0 text-caramel-600" aria-hidden="true" />
            <span className="truncate">{branchName}</span>
          </div>
        </Field>
      </div>

      {range === 'custom' ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="From date" htmlFor="report-from">
            <Input
              id="report-from"
              type="date"
              value={customFrom}
              max={customTo || undefined}
              onChange={(event) => onCustomFromChange(event.target.value)}
            />
          </Field>
          <Field label="To date" htmlFor="report-to">
            <Input
              id="report-to"
              type="date"
              value={customTo}
              min={customFrom || undefined}
              onChange={(event) => onCustomToChange(event.target.value)}
            />
          </Field>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-espresso-100 pt-3 text-xs text-espresso-500">
        <p className="inline-flex items-center gap-1.5">
          <CalendarDays className="h-3.5 w-3.5 text-espresso-300" aria-hidden="true" />
          <span className="font-semibold text-espresso-700">{rangeLabel}</span>
        </p>
        {isFetching ? (
          <span className="inline-flex items-center gap-1.5 text-espresso-300">
            <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
            Updating movement totals
          </span>
        ) : null}
      </div>
    </Card>
  );
}
