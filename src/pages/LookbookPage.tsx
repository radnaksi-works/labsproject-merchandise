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
        <header
          className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b pb-6"
          style={{ borderColor: 'var(--color-border-strong)' }}
        >
          <div className="space-y-1.5">
            <p
              className="font-mono-meta text-xs font-semibold uppercase tracking-[0.14em]"
              style={{ color: 'var(--color-accent-cobalt)' }}
            >
              Visual Journal · Drop 01
            </p>
            <h1 className="font-display text-5xl font-bold uppercase tracking-tight sm:text-6xl">
              Visual Catalog
            </h1>
          </div>
          <p className="max-w-sm text-sm" style={{ color: 'var(--color-ink-muted)' }}>
            Four editorial plates shot in warm cream, midnight navy, cobalt, and magenta light. Select any garment credit to inspect its specs.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {LOOKBOOK_FRAMES.map((frame, index) => {
            const featured = PRODUCT_BY_SLUG[frame.featuredSlug];
            const isWide = index === LOOKBOOK_FRAMES.length - 1;
            return (
              <figure
                key={frame.id}
                className={`dots flex flex-col border p-4 sm:p-5 ${isWide ? 'md:col-span-3' : ''}`}
                style={{ borderColor: 'var(--color-border-strong)' }}
              >
                <div
                  className="overflow-hidden border"
                  style={{ borderColor: 'var(--color-border-strong)' }}
                >
                  <img
                    src={frame.src}
                    alt={frame.alt}
                    className={`w-full object-cover ${isWide ? 'aspect-[16/9]' : 'aspect-[3/4]'}`}
                    loading="lazy"
                  />
                </div>

                <figcaption className="mt-4 flex flex-wrap items-end justify-between gap-4">
                  <div className="space-y-1">
                    <span
                      className="font-mono-meta text-xs font-semibold uppercase tracking-widest"
                      style={{ color: 'var(--color-accent-cobalt)' }}
                    >
                      {frame.plate} · {frame.location}
                    </span>
                    <h2 className="font-display text-2xl font-bold uppercase">
                      {frame.title}
                    </h2>
                    <p className="text-sm" style={{ color: 'var(--color-ink-muted)' }}>
                      {frame.caption}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openProduct(featured.slug)}
                    className="font-mono-meta border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-ink)] transition-colors hover:bg-[var(--color-ink)] hover:text-[var(--color-canvas)]"
                  >
                    {featured.name} · {formatIdr(featured.retailPriceIdr)} ↗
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
