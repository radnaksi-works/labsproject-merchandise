import { SeoHead } from '../components/editorial/SeoHead';
import { LOOKBOOK_FRAMES } from '../data/lookbook';
import { PRODUCT_BY_SLUG } from '../data/products';
import { formatIdr } from '../lib/currency';
import { useOverlay } from '../state/overlay';

export function LookbookPage() {
  const { openProduct } = useOverlay();

  return (
    <>
      <SeoHead
        title="Visual Catalog · WISPERIA Merchandise"
        description="Editorial visual journal for LABSPROJECT 2027 WISPERIA Drop 01."
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
        <header className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[#1A2C5E] pb-6">
          <div className="space-y-2">
            <p className="font-mono-meta text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
              Visual Journal · Drop 01
            </p>
            <h1 className="text-4xl font-semibold uppercase tracking-[0.1em] text-[#1A2C5E] sm:text-5xl">
              Visual Catalog
            </h1>
          </div>
          <p className="max-w-sm text-sm font-light leading-relaxed text-[var(--color-ink-muted)]">
            Four editorial plates shot in twilight studio light. Select any garment credit to inspect fabric specs and centimeter sizing.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {LOOKBOOK_FRAMES.map((frame, index) => {
            const featured = PRODUCT_BY_SLUG[frame.featuredSlug];
            const isWide = index === LOOKBOOK_FRAMES.length - 1;
            return (
              <figure
                key={frame.id}
                className={`flex flex-col border border-[#1A2C5E] bg-[#F4F4F2] p-4 sm:p-5 ${isWide ? 'md:col-span-3' : ''}`}
              >
                <div className="overflow-hidden border border-[#1A2C5E] bg-[#FFFFFF]">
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
                  <div className="space-y-1.5">
                    <span className="font-mono-meta text-xs font-medium uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                      {frame.plate} · {frame.location}
                    </span>
                    <h2 className="text-xl font-semibold uppercase tracking-[0.08em] text-[#1A2C5E]">
                      {frame.title}
                    </h2>
                    <p className="text-sm font-light text-[var(--color-ink-muted)]">
                      {frame.caption}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openProduct(featured.slug)}
                    className={`font-mono-meta inline-flex items-center justify-between gap-3 border border-[#1A2C5E] bg-[#FFFFFF] px-3.5 py-2.5 text-left text-xs font-medium uppercase tracking-[0.08em] text-[#1A2C5E] transition-colors hover:bg-[#1A2C5E] hover:text-[#FFFFFF] ${
                      isWide ? '' : 'w-full'
                    }`}
                  >
                    <span className="truncate">{featured.name}</span>
                    <span className="shrink-0 whitespace-nowrap">
                      {formatIdr(featured.retailPriceIdr)} ↗
                    </span>
                  </button>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </section>
    </>
  );
}
