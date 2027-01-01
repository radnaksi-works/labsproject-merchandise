import type { SizeChart } from '../../types/catalog';

interface SizeChartTableProps {
  readonly chart: SizeChart;
}

export function SizeChartTable({ chart }: SizeChartTableProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-semibold uppercase tracking-[0.08em] text-[#1A2C5E]">
          {chart.label}
        </span>
        <span className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
          Measurement in cm · Tolerance {chart.toleranceCm}
        </span>
      </div>

      <div className="overflow-x-auto border border-[#1A2C5E]">
        <table className="font-mono-meta w-full border-collapse text-left text-xs">
          <thead>
            <tr className="bg-[#1A2C5E] text-[#FFFFFF]">
              <th className="px-3.5 py-2.5 font-semibold uppercase tracking-[0.1em]">Size</th>
              <th className="px-3.5 py-2.5 font-semibold uppercase tracking-[0.1em]">Width</th>
              <th className="px-3.5 py-2.5 font-semibold uppercase tracking-[0.1em]">Length</th>
              {chart.hasSleeve ? (
                <th className="px-3.5 py-2.5 font-semibold uppercase tracking-[0.1em]">Sleeve</th>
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
                    <td className="px-3.5 py-2.5 font-semibold">{row.size}</td>
                    <td className="px-3.5 py-2.5">{row.widthCm}</td>
                    <td className="px-3.5 py-2.5">{row.lengthCm}</td>
                    <td className="px-3.5 py-2.5">{row.sleeveCm}</td>
                  </tr>
                ))
              : chart.rows.map((row) => (
                  <tr
                    key={row.size}
                    className="border-t border-[var(--color-border)] bg-[#FFFFFF] text-[#1A2C5E] even:bg-[#F4F4F2]"
                  >
                    <td className="px-3.5 py-2.5 font-semibold">{row.size}</td>
                    <td className="px-3.5 py-2.5">{row.widthCm}</td>
                    <td className="px-3.5 py-2.5">{row.lengthCm}</td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
