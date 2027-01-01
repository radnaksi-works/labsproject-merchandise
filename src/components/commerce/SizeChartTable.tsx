import type { SizeChart } from '../../types/catalog';

interface SizeChartTableProps {
  readonly chart: SizeChart;
}

export function SizeChartTable({ chart }: SizeChartTableProps) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-medium text-[#1A2C5E]">{chart.label}</span>
        <span className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
          Measurements in cm · Tolerance {chart.toleranceCm}
        </span>
      </div>

      <div className="overflow-x-auto border border-[var(--color-border)]">
        <table className="font-mono-meta w-full border-collapse text-left text-xs">
          <thead>
            <tr className="bg-[#1A2C5E] text-[#FFFFFF]">
              <th className="px-4 py-3 font-medium">Size</th>
              <th className="px-4 py-3 font-medium">Width</th>
              <th className="px-4 py-3 font-medium">Length</th>
              {chart.hasSleeve ? (
                <th className="px-4 py-3 font-medium">Sleeve</th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {chart.hasSleeve
              ? chart.rows.map((row) => (
                  <tr
                    key={row.size}
                    className="border-t border-[var(--color-border)] bg-[#FFFFFF] text-[#1A2C5E] even:bg-[#F4F4F2]"
                  >
                    <td className="px-4 py-3 font-semibold">{row.size}</td>
                    <td className="px-4 py-3">{row.widthCm}</td>
                    <td className="px-4 py-3">{row.lengthCm}</td>
                    <td className="px-4 py-3">{row.sleeveCm}</td>
                  </tr>
                ))
              : chart.rows.map((row) => (
                  <tr
                    key={row.size}
                    className="border-t border-[var(--color-border)] bg-[#FFFFFF] text-[#1A2C5E] even:bg-[#F4F4F2]"
                  >
                    <td className="px-4 py-3 font-semibold">{row.size}</td>
                    <td className="px-4 py-3">{row.widthCm}</td>
                    <td className="px-4 py-3">{row.lengthCm}</td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
