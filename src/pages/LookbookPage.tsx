import { ArrowUpRight } from 'lucide-react';
import { SeoHead } from '../components/editorial/SeoHead';
import { formatIdr } from '../lib/currency';
import { useOverlay } from '../state/overlay';
import { useStorefront } from '../state/storefront';

export function LookbookPage() {
  const { config, getProductBySlug, visibleProducts } = useStorefront();
  const { openProduct } = useOverlay();
  const fallbackProduct = visibleProducts[0];

  return (
    <>
      <SeoHead
        title="Visual Catalog · WISPERIA Merchandise"
        description="Editorial visual journal for LABSPROJECT 2027 WISPERIA PO 1."
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
        <header className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-border)] pb-6">
          <div className="space-y-1">
            <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
              Visual journal · PO 1
            </p>
            <h1 className="text-3xl font-semibold tracking-[-0.02em] text-[#1A2C5E] sm:text-4xl">
              Visual catalog
            </h1>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[var(--color-ink-muted)]">
            Editorial plates shot in twilight studio light. Select any garment credit to inspect fabric specs and centimeter sizing.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {config.lookbookFrames.map((frame, index) => {
            const featured = getProductBySlug(frame.featuredSlug) ?? fallbackProduct;
            const isWide =
              config.lookbookFrames.length >= 4 &&
              index === config.lookbookFrames.length - 1;
            return (
              <figure
                key={frame.id}
                className={`flex flex-col border border-[var(--color-border)] bg-[#F4F4F2] p-4 sm:p-5 ${isWide ? 'md:col-span-3' : ''}`}
              >
                <div className="overflow-hidden bg-[#FFFFFF]">
                  <img
                    src={frame.src}
                    alt={frame.alt}
                    className={`w-full object-cover ${isWide ? 'aspect-[16/9]' : 'aspect-[3/4]'}`}
                    loading="lazy"
                  />
                </div>

                <figcaption
                  className={`mt-5 flex flex-1 gap-4 ${
                    isWide
                      ? 'flex-wrap items-end justify-between'
                      : 'flex-col justify-between'
                  }`}
                >
                  <div className="space-y-1">
                    <span className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                      {frame.plate} · {frame.location}
                    </span>
                    <h2 className="text-lg font-semibold text-[#1A2C5E]">
                      {frame.title}
                    </h2>
                    <p className="text-sm text-[var(--color-ink-muted)]">
                      {frame.caption}
                    </p>
                  </div>

                  {featured ? (
                    <button
                      type="button"
                      onClick={() => openProduct(featured.slug)}
                      className={`inline-flex h-10 items-center justify-between gap-3 border border-[var(--color-border-hover)] bg-[#FFFFFF] px-4 text-left text-xs font-medium text-[#1A2C5E] transition-colors duration-150 hover:border-[#1A2C5E] hover:bg-[#1A2C5E] hover:text-[#FFFFFF] ${
                        isWide ? '' : 'w-full'
                      }`}
                    >
                      <span className="truncate">{featured.name}</span>
                      <span className="font-mono-meta inline-flex shrink-0 items-center gap-1 whitespace-nowrap">
                        <span>{formatIdr(featured.retailPriceIdr)}</span>
                        <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                      </span>
                    </button>
                  ) : null}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </section>
    </>
  );
}
