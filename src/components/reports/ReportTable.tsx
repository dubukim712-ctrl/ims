import { StockStatusBadge } from '@/components/inventory/StockStatusBadge';
import { Card } from '@/components/ui/Card';
import { formatMoney, formatNumber, formatQuantity } from '@/lib/format';
import type { ReportRow, ReportType } from '@/lib/reports';

interface ReportTableProps {
  rows: ReportRow[];
  reportType: ReportType;
}

const MONEY_HEADERS = ['Unit cost', 'Total value'];

export function ReportTable({ rows, reportType }: ReportTableProps) {
  const includeMovement = reportType === 'movement';

  return (
    <>
      <Card className="print-table hidden overflow-hidden md:block print:block">
        <div className="overflow-x-auto print:overflow-visible">
          <table className="w-full min-w-[820px] text-left text-sm print:min-w-0">
            <thead className="border-b border-espresso-100 bg-cream-50">
              <tr className="text-[10px] font-bold uppercase tracking-[0.12em] text-espresso-300">
                <th className="px-5 py-3.5">Item name</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Current stock</th>
                <th className="px-4 py-3.5">Reorder level</th>
                {MONEY_HEADERS.map((header) => (
                  <th key={header} className="px-4 py-3.5">
                    {header} (₱)
                  </th>
                ))}
                {includeMovement ? <th className="px-4 py-3.5">Period movement</th> : null}
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-espresso-100">
              {rows.map(({ ingredient, totalValue, movement }) => (
                <tr key={ingredient.id} className="transition hover:bg-cream-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-espresso-900">{ingredient.name}</p>
                    <p className="mt-0.5 text-[11px] text-espresso-300">
                      {ingredient.supplier || 'No supplier'}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-espresso-500">{ingredient.category}</td>
                  <td className="px-4 py-3.5 text-xs font-semibold text-espresso-800">
                    {formatQuantity(ingredient.current_stock, ingredient.unit)}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-espresso-500">
                    {formatQuantity(ingredient.reorder_level, ingredient.unit)}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-espresso-500">
                    {formatMoney(ingredient.cost_per_unit)}
                    <span className="text-espresso-300">/{ingredient.unit}</span>
                  </td>
                  <td className="px-4 py-3.5 text-xs font-semibold text-espresso-900">
                    {formatMoney(totalValue)}
                  </td>
                  {includeMovement ? (
                    <td className="px-4 py-3.5 text-xs">
                      {movement ? (
                        <>
                          <p className="font-semibold text-espresso-900">
                            {formatMoney(movement.movementValue)}
                          </p>
                          <p className="mt-0.5 text-[11px] text-espresso-300">
                            +{formatNumber(movement.restockedQty)} in · −
                            {formatNumber(movement.usedQty)} out
                          </p>
                        </>
                      ) : (
                        <span className="text-espresso-300">—</span>
                      )}
                    </td>
                  ) : null}
                  <td className="px-5 py-3.5">
                    <StockStatusBadge ingredient={ingredient} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 md:hidden print:hidden">
        {rows.map(({ ingredient, totalValue, movement }) => (
          <Card key={ingredient.id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-semibold text-espresso-900">{ingredient.name}</p>
                <p className="mt-0.5 text-[11px] text-espresso-300">{ingredient.category}</p>
              </div>
              <StockStatusBadge ingredient={ingredient} />
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-espresso-100 pt-3 text-xs">
              <ReportFact
                label="Current stock"
                value={formatQuantity(ingredient.current_stock, ingredient.unit)}
              />
              <ReportFact
                label="Reorder level"
                value={formatQuantity(ingredient.reorder_level, ingredient.unit)}
              />
              <ReportFact
                label="Unit cost"
                value={`${formatMoney(ingredient.cost_per_unit)}/${ingredient.unit}`}
              />
              <ReportFact label="Total value" value={formatMoney(totalValue)} />
            </dl>

            {includeMovement ? (
              <div className="mt-3 rounded-xl bg-cream-50 px-3 py-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-espresso-500">Period movement</span>
                  <span className="font-semibold text-espresso-900">
                    {movement ? formatMoney(movement.movementValue) : '—'}
                  </span>
                </div>
                {movement ? (
                  <p className="mt-1 text-[11px] text-espresso-300">
                    +{formatNumber(movement.restockedQty)} in · −{formatNumber(movement.usedQty)} out
                  </p>
                ) : null}
              </div>
            ) : null}
          </Card>
        ))}
      </div>
    </>
  );
}

function ReportFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold uppercase tracking-[0.1em] text-espresso-300">
        {label}
      </dt>
      <dd className="mt-0.5 font-semibold text-espresso-800">{value}</dd>
    </div>
  );
}
