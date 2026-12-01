import { getStockStatus } from '@/lib/format';
import type { Ingredient, StockLog, StockStatus } from '@/types/domain';

export type ReportType = 'valuation' | 'low-stock' | 'movement';
export type ReportRange = 'today' | 'last7' | 'last30' | 'custom';

export interface ReportOption<T extends string> {
  value: T;
  label: string;
}

export const REPORT_TYPE_OPTIONS: ReportOption<ReportType>[] = [
  { value: 'valuation', label: 'Stock Valuation' },
  { value: 'low-stock', label: 'Low & Out of Stock' },
  { value: 'movement', label: 'Stock Movement Summary' },
];

export const REPORT_RANGE_OPTIONS: ReportOption<ReportRange>[] = [
  { value: 'today', label: 'Today' },
  { value: 'last7', label: 'Last 7 Days' },
  { value: 'last30', label: 'Last 30 Days' },
  { value: 'custom', label: 'Custom' },
];

export const REPORT_STATUS_LABELS: Record<StockStatus, string> = {
  out: 'Out of stock',
  low: 'Low stock',
  healthy: 'Healthy',
};

export interface ReportWindow {
  from: Date;
  to: Date;
  label: string;
}

export interface IngredientMovement {
  restockedQty: number;
  usedQty: number;
  restockValue: number;
  usageValue: number;
  movementValue: number;
  logCount: number;
}

export interface MovementSummary {
  totals: Omit<IngredientMovement, 'restockedQty' | 'usedQty' | 'logCount'>;
  byIngredient: Map<string, IngredientMovement>;
}

export interface ReportRow {
  ingredient: Ingredient;
  totalValue: number;
  movement: IngredientMovement | null;
}

function startOfDay(date: Date): Date {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function parseDateInput(value: string, endOfDay: boolean): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    endOfDay ? 23 : 0,
    endOfDay ? 59 : 0,
    endOfDay ? 59 : 0,
    endOfDay ? 999 : 0,
  );

  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatReportDateRange(from: Date, to: Date): string {
  const dateFormat = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  });
  const withYear = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  if (from.toDateString() === to.toDateString()) return withYear.format(from);
  if (from.getFullYear() !== to.getFullYear()) {
    return `${withYear.format(from)} – ${withYear.format(to)}`;
  }
  return `${dateFormat.format(from)} – ${withYear.format(to)}`;
}

export function getReportWindow(
  range: ReportRange,
  customFrom: string,
  customTo: string,
): ReportWindow {
  const now = new Date();
  const from = startOfDay(now);
  const to = new Date(now);

  if (range === 'last7') from.setDate(from.getDate() - 6);
  if (range === 'last30') from.setDate(from.getDate() - 29);

  if (range === 'custom') {
    let customStart = parseDateInput(customFrom, false) ?? startOfDay(now);
    let customEnd = parseDateInput(customTo, true) ?? new Date(now);
    if (customStart > customEnd) [customStart, customEnd] = [customEnd, customStart];

    return {
      from: customStart,
      to: customEnd,
      label: formatReportDateRange(customStart, customEnd),
    };
  }

  const presetLabel = REPORT_RANGE_OPTIONS.find((option) => option.value === range)?.label
    ?? 'Today';

  return {
    from,
    to,
    label: `${presetLabel} · ${formatReportDateRange(from, to)}`,
  };
}

export function formatReportTimestamp(value: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-PH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(value);
}

export function toDateInputValue(value: Date = new Date()): string {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function summariseMovements(
  logs: StockLog[],
  ingredients: Ingredient[],
  category: string,
): MovementSummary {
  const ingredientById = new Map(ingredients.map((ingredient) => [ingredient.id, ingredient]));
  const byIngredient = new Map<string, IngredientMovement>();

  for (const log of logs) {
    const ingredient = ingredientById.get(log.ingredient_id);
    if (!ingredient) continue;
    if (category !== 'All Categories' && ingredient.category !== category) continue;

    const change = Number(log.change_amount);
    if (!Number.isFinite(change) || change === 0) continue;

    const value = Math.abs(change) * ingredient.cost_per_unit;
    const current = byIngredient.get(ingredient.id) ?? {
      restockedQty: 0,
      usedQty: 0,
      restockValue: 0,
      usageValue: 0,
      movementValue: 0,
      logCount: 0,
    };

    if (change > 0) {
      current.restockedQty += change;
      current.restockValue += value;
    } else {
      current.usedQty += Math.abs(change);
      current.usageValue += value;
    }
    current.movementValue += value;
    current.logCount += 1;
    byIngredient.set(ingredient.id, current);
  }

  let restockValue = 0;
  let usageValue = 0;
  for (const movement of byIngredient.values()) {
    restockValue += movement.restockValue;
    usageValue += movement.usageValue;
  }

  return {
    totals: { restockValue, usageValue, movementValue: restockValue + usageValue },
    byIngredient,
  };
}

export function buildReportRows(
  reportType: ReportType,
  ingredients: Ingredient[],
  movement: MovementSummary,
): ReportRow[] {
  const rows = ingredients.map<ReportRow>((ingredient) => ({
    ingredient,
    totalValue: ingredient.current_stock * ingredient.cost_per_unit,
    movement: movement.byIngredient.get(ingredient.id) ?? null,
  }));

  if (reportType === 'low-stock') {
    return rows
      .filter(({ ingredient }) => ingredient.current_stock <= ingredient.reorder_level)
      .sort((a, b) => {
        const aRatio = a.ingredient.current_stock / Math.max(a.ingredient.reorder_level, 1);
        const bRatio = b.ingredient.current_stock / Math.max(b.ingredient.reorder_level, 1);
        return aRatio - bRatio;
      });
  }

  if (reportType === 'movement') {
    return rows
      .filter((row) => row.movement && row.movement.logCount > 0)
      .sort((a, b) => (b.movement?.movementValue ?? 0) - (a.movement?.movementValue ?? 0));
  }

  return rows.sort((a, b) => b.totalValue - a.totalValue);
}

export function getReportStatusLabel(ingredient: Ingredient): string {
  return REPORT_STATUS_LABELS[getStockStatus(ingredient)];
}
