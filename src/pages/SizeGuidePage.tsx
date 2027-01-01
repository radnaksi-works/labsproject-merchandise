import { ArrowUpRight, Ruler } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SizeChartTable } from '../components/commerce/SizeChartTable';
import { SeoHead } from '../components/editorial/SeoHead';
import { PRODUCTS } from '../data/products';
import { SIZE_CHARTS } from '../data/sizeCharts';
import { useOverlay } from '../state/overlay';

const SILHOUETTE_DETAILS = [
  {
    key: 'boxy-hoodie',
    index: '01',
    fitNote:
      'Wide dropped shoulders with a cropped waist for a structured boxy silhouette in 280gsm cotton fleece.',
  },
  {
    key: 'baby-tee',
    index: '02',
    fitNote:
      'Body-skimming cropped cut in 24s combed biowash cotton with short fitted sleeves.',
  },
  {
    key: 'regular-tee',
    index: '03',
    fitNote:
      'Balanced unisex everyday block in 24s combed cotton spanning sizes XS through 3XL.',
  },
] as const;

function FlatLayDiagram() {
  return (
    <svg
      viewBox="0 0 300 240"
      className="h-auto w-full max-w-[280px]"
      role="img"
      aria-label="Flat-lay garment measuring diagram showing chest width, body length, and sleeve length"
    >
      <path
        d="M112 28 Q150 44 188 28 L226 42 L262 84 L232 108 L210 88 L210 212 L90 212 L90 88 L68 108 L38 84 L74 42 Z"
        fill="#FFFFFF"
        stroke="#1A2C5E"
        strokeWidth="2"
        strokeLinejoin="miter"
      />
      <path
        d="M116 30 Q150 52 184 30"
        fill="none"
        stroke="#1A2C5E"
        strokeWidth="1.5"
        strokeDasharray="3 3"
      />

      <line
        x1="92"
        y1="108"
        x2="208"
        y2="108"
        stroke="#1A2C5E"
        strokeWidth="1.75"
        strokeDasharray="5 4"
      />
      <polygon points="92,108 99,104 99,112" fill="#1A2C5E" />
      <polygon points="208,108 201,104 201,112" fill="#1A2C5E" />
      <rect x="137" y="96" width="26" height="22" fill="#FBE773" stroke="#1A2C5E" strokeWidth="1.5" />
      <text
        x="150"
        y="111"
        textAnchor="middle"
        fill="#1A2C5E"
        fontSize="12"
        fontWeight="600"
        fontFamily="IBM Plex Mono, monospace"
      >
        A
      </text>

      <line
        x1="176"
        y1="34"
        x2="176"
        y2="210"
        stroke="#1A2C5E"
        strokeWidth="1.75"
        strokeDasharray="5 4"
      />
      <polygon points="176,34 172,41 180,41" fill="#1A2C5E" />
      <polygon points="176,210 172,203 180,203" fill="#1A2C5E" />
      <rect x="163" y="142" width="26" height="22" fill="#FBE773" stroke="#1A2C5E" strokeWidth="1.5" />
      <text
        x="176"
        y="157"
        textAnchor="middle"
        fill="#1A2C5E"
        fontSize="12"
        fontWeight="600"
        fontFamily="IBM Plex Mono, monospace"
      >
        B
      </text>

      <line
        x1="230"
        y1="38"
        x2="266"
        y2="78"
        stroke="#1A2C5E"
        strokeWidth="1.75"
        strokeDasharray="4 3"
      />
      <rect x="242" y="34" width="24" height="22" fill="#FBE773" stroke="#1A2C5E" strokeWidth="1.5" />
      <text
        x="254"
        y="49"
        textAnchor="middle"
        fill="#1A2C5E"
        fontSize="12"
        fontWeight="600"
        fontFamily="IBM Plex Mono, monospace"
      >
        C
      </text>
    </svg>
  );
}

export function SizeGuidePage() {
  const { openProduct } = useOverlay();

  return (
    <>
      <SeoHead
        title="Size Guide · WISPERIA Merchandise"
        description="Complete centimeter size charts for LABSPROJECT 2027 WISPERIA Boxy Fit Hoodie, Women Crop Fitted Baby Tee, and Regular T-Shirt with flat-lay measuring guide."
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
        <header className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[#1A2C5E] pb-6">
          <div className="space-y-2">
            <p className="font-mono-meta text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
              Sizing Reference · Drop 01
            </p>
            <h1 className="text-4xl font-semibold uppercase tracking-[0.1em] text-[#1A2C5E] sm:text-5xl">
              Size Guide
            </h1>
          </div>
          <p className="font-mono-meta text-xs uppercase tracking-[0.12em] text-[#1A2C5E]">
            All measurements in cm · Tolerance 1-2 cm
          </p>
        </header>

        <div className="mb-14 grid grid-cols-1 border border-[#1A2C5E] bg-[#F4F4F2] lg:grid-cols-12">
          <div className="flex flex-col items-center justify-center border-b border-[#1A2C5E] p-8 lg:col-span-5 lg:border-b-0 lg:border-r">
            <FlatLayDiagram />
            <p className="font-mono-meta mt-4 text-xs uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
              Flat-lay measurement points
            </p>
          </div>

          <div className="flex flex-col justify-between gap-6 bg-[#FFFFFF] p-6 sm:p-8 lg:col-span-7">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Ruler className="h-4 w-4 text-[#1A2C5E]" aria-hidden="true" />
                <h2 className="text-lg font-semibold uppercase tracking-[0.14em] text-[#1A2C5E]">
                  How to Measure Flat
                </h2>
              </div>
              <p className="text-sm font-light leading-relaxed text-[var(--color-ink-muted)]">
                Lay a well-fitting garment from your wardrobe flat on a smooth surface. Measure straight across without stretching the fabric, then match the numbers to the charts below.
              </p>

              <dl className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
                <div className="border border-[var(--color-border)] bg-[#F4F4F2] p-4">
                  <dt className="font-mono-meta text-xs font-semibold uppercase tracking-[0.12em] text-[#1A2C5E]">
                    A · Width
                  </dt>
                  <dd className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                    Measured straight across the chest from 2 cm below the left armpit seam to the right armpit seam.
                  </dd>
                </div>

                <div className="border border-[var(--color-border)] bg-[#F4F4F2] p-4">
                  <dt className="font-mono-meta text-xs font-semibold uppercase tracking-[0.12em] text-[#1A2C5E]">
                    B · Length
                  </dt>
                  <dd className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                    Measured vertically from the highest point of the shoulder next to the collar down to the bottom hem.
                  </dd>
                </div>

                <div className="border border-[var(--color-border)] bg-[#F4F4F2] p-4">
                  <dt className="font-mono-meta text-xs font-semibold uppercase tracking-[0.12em] text-[#1A2C5E]">
                    C · Sleeve
                  </dt>
                  <dd className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                    Measured from the top outer shoulder seam straight down to the edge of the sleeve cuff on baby tees.
                  </dd>
                </div>
              </dl>
            </div>

            <div className="border border-[#1A2C5E] bg-[#FBE773] px-4 py-3 text-xs leading-relaxed text-[#1A2C5E]">
              <span className="font-mono-meta font-semibold uppercase tracking-[0.12em]">
                Tolerance 1-2 cm —
              </span>{' '}
              Allow a 1 to 2 cm variance due to cut-and-sew stitching and biowash finishing. Between sizes on regular tees or hoodies, size up for a relaxed drape.
            </div>
          </div>
        </div>

        <div className="space-y-10">
          {SILHOUETTE_DETAILS.map((item) => {
            const chart = SIZE_CHARTS[item.key];
            const matchingProducts = PRODUCTS.filter((p) => p.silhouette === item.key);
            return (
              <section
                key={item.key}
                className="border border-[#1A2C5E] bg-[#FFFFFF] p-6 sm:p-8"
              >
                <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-[var(--color-border)] pb-5">
                  <div className="space-y-1.5">
                    <span className="font-mono-meta text-xs font-medium uppercase tracking-[0.16em] text-[var(--color-ink-muted)]">
                      Silhouette {item.index}
                    </span>
                    <h2 className="text-2xl font-semibold uppercase tracking-[0.1em] text-[#1A2C5E]">
                      {chart.label}
                    </h2>
                    <p className="max-w-xl text-sm font-light leading-relaxed text-[var(--color-ink-muted)]">
                      {item.fitNote}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {matchingProducts.map((product) => (
                      <button
                        key={product.slug}
                        type="button"
                        onClick={() => openProduct(product.slug)}
                        className="font-mono-meta inline-flex items-center gap-1.5 border border-[#1A2C5E] bg-[#FFFFFF] px-3 py-2 text-xs font-medium uppercase tracking-[0.08em] text-[#1A2C5E] transition-colors hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
                      >
                        <span>{product.name}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>

                <SizeChartTable chart={chart} />
              </section>
            );
          })}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border border-[#1A2C5E] bg-[#F4F4F2] p-6 sm:p-8">
          <div className="space-y-1">
            <p className="text-base font-semibold uppercase tracking-[0.12em] text-[#1A2C5E]">
              Ready to pick your size?
            </p>
            <p className="text-sm font-light text-[var(--color-ink-muted)]">
              Explore all five pieces or check fabric care instructions before ordering.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/info#care"
              className="border border-[#1A2C5E] bg-[#FFFFFF] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#1A2C5E] transition-colors hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
            >
              Care Instructions
            </Link>
            <Link
              to="/katalog"
              className="inline-flex items-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#FFFFFF] transition-colors hover:bg-[#FBE773] hover:text-[#1A2C5E]"
            >
              <span>Browse Products</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
