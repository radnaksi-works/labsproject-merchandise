import type { SizeChart } from '../../types/catalog';

interface SizeChartTableProps {
  readonly chart: SizeChart;
}

export function SizeChartTable({ chart }: SizeChartTableProps) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-grotesk text-sm font-semibold">{chart.label}</span>
        <span className="font-mono-meta text-xs" style={{ color: 'var(--color-accent-cobalt)' }}>
          Measurement in cm · Tolerance {chart.toleranceCm}
        </span>
      </div>

      <div className="overflow-x-auto border" style={{ borderColor: 'var(--color-border-strong)' }}>
        <table className="font-mono-meta w-full border-collapse text-left text-xs tabular-nums">
          <thead>
            <tr
              style={{
                backgroundColor: 'var(--color-accent-cobalt)',
                color: 'var(--color-canvas)',
              }}
            >
              <th className="px-3 py-2 font-semibold uppercase">Size</th>
              <th className="px-3 py-2 font-semibold uppercase">Width</th>
              <th className="px-3 py-2 font-semibold uppercase">Length</th>
              {chart.hasSleeve ? (
                <th className="px-3 py-2 font-semibold uppercase">Sleeve</th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {chart.hasSleeve
              ? chart.rows.map((row) => (
                  <tr
                    key={row.size}
                    className="border-t border-[var(--color-border)] even:bg-[var(--color-canvas-alt)]"
                  >
                    <td className="px-3 py-2 font-semibold">{row.size}</td>
                    <td className="px-3 py-2">{row.widthCm}</td>
                    <td className="px-3 py-2">{row.lengthCm}</td>
                    <td className="px-3 py-2">{row.sleeveCm}</td>
                  </tr>
                ))
              : chart.rows.map((row) => (
                  <tr
                    key={row.size}
                    className="border-t border-[var(--color-border)] even:bg-[var(--color-canvas-alt)]"
                  >
                    <td className="px-3 py-2 font-semibold">{row.size}</td>
                    <td className="px-3 py-2">{row.widthCm}</td>
                    <td className="px-3 py-2">{row.lengthCm}</td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
