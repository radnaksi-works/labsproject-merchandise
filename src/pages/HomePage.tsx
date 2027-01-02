import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/commerce/ProductCard';
import { MarqueeStrip } from '../components/editorial/MarqueeStrip';
import { SeoHead } from '../components/editorial/SeoHead';
import { formatIdr } from '../lib/currency';
import { useOverlay } from '../state/overlay';
import { useStorefront } from '../state/storefront';
import type { ProductSlug } from '../types/catalog';

export function HomePage() {
  const { config, visibleProducts } = useStorefront();
  const { openProduct } = useOverlay();
  const firstProduct = visibleProducts[0];
  const [activeSlug, setActiveSlug] = useState<ProductSlug>(firstProduct?.slug ?? '');

  if (!firstProduct) {
    return null;
  }

  const activeProduct =
    visibleProducts.find((p) => p.slug === activeSlug) ?? firstProduct;
  const activeImage = activeProduct.images[0];
  const restProducts = visibleProducts.slice(1);
  const previewLook = config.lookbookFrames[0];
  const totalCountLabel = String(visibleProducts.length).padStart(2, '0');

  return (
    <>
      <SeoHead
        title="LABSPROJECT 2027 WISPERIA Merchandise"
        description="Official LABSPROJECT 2027 WISPERIA PO 1 storefront. Boxy hoodie, baby tees, and regular tees priced in Rp."
      />

      {!config.poOpen ? (
        <div className="border-b border-[#1A2C5E] bg-[#FBE773] px-4 py-3 text-center text-xs font-medium text-[#1A2C5E] sm:px-8">
          {config.poClosedMessage}
        </div>
      ) : null}

      <section className="border-b border-[var(--color-border)] bg-[#FFFFFF]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-8 px-4 py-12 sm:px-8 lg:col-span-7 lg:border-r lg:border-[var(--color-border)]">
            <div className="space-y-3">
              <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                {config.hero.eyebrow}
              </p>
              <h1 className="text-4xl font-semibold leading-[1.05] tracking-[-0.02em] text-[#1A2C5E] sm:text-5xl xl:text-6xl">
                {config.hero.title}
              </h1>
              <p className="max-w-lg text-base leading-relaxed text-[var(--color-ink-muted)]">
                {config.hero.subtitle}
              </p>
            </div>

            <div className="overflow-hidden border border-[var(--color-border)] bg-[#F4F4F2]">
              <img
                src={config.hero.imageSrc}
                alt={config.hero.imageAlt}
                width={1344}
                height={756}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                {config.hero.captionLeft}
              </p>
              <a
                href="#selected"
                className="inline-flex items-center gap-2 text-xs font-medium text-[#1A2C5E] underline underline-offset-4 transition-opacity duration-150 hover:opacity-75"
              >
                <span>Scroll to lineup</span>
                <ArrowDownRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-8 border-t border-[var(--color-border)] bg-[#FFFFFF] px-4 py-12 sm:px-8 lg:col-span-5 lg:border-t-0">
            <div className="space-y-6">
              <div className="font-mono-meta flex items-center justify-between border-b border-[var(--color-border)] pb-3 text-xs text-[var(--color-ink-muted)]">
                <span>PO 1 garment manifest</span>
                <span className="font-medium text-[#1A2C5E]">
                  {activeProduct.index} / {totalCountLabel}
                </span>
              </div>

              <div className="grid grid-cols-12 items-center gap-4">
                <button
                  type="button"
                  onClick={() => openProduct(activeProduct.slug)}
                  className="group relative col-span-5 aspect-square overflow-hidden border border-[var(--color-border)] bg-[#F4F4F2] transition-colors duration-150 hover:bg-[var(--color-mat-hover)]"
                  aria-label={`Open ${activeProduct.name} details`}
                >
                  <img
                    src={activeImage.src}
                    alt={activeImage.alt}
                    className="absolute inset-0 h-full w-full object-contain p-3 drop-shadow-[0_4px_10px_rgba(0,0,0,0.08)]"
                  />
                </button>

                <div className="col-span-7 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <span className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                      {activeProduct.category} · {activeProduct.fitLabel}
                    </span>
                    <h2 className="text-lg font-medium leading-snug text-[#1A2C5E]">
                      {activeProduct.name}
                    </h2>
                    <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
                      {activeProduct.fabric}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="font-mono-meta text-base font-medium text-[#1A2C5E]">
                      {formatIdr(activeProduct.retailPriceIdr)}
                    </span>
                    <button
                      type="button"
                      onClick={() => openProduct(activeProduct.slug)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1A2C5E] underline underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                    >
                      <span>Inspect</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              <div
                className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]"
                role="group"
                aria-label="PO 1 garment manifest"
              >
                {visibleProducts.map((product) => {
                  const selected = product.slug === activeProduct.slug;
                  return (
                    <button
                      key={product.slug}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setActiveSlug(product.slug)}
                      className={`flex h-11 w-full items-center justify-between gap-3 px-3 text-left transition-colors duration-150 ${
                        selected
                          ? 'bg-[#1A2C5E] text-[#FFFFFF]'
                          : 'bg-[#FFFFFF] text-[#1A2C5E] hover:bg-[#F4F4F2]'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-3 text-sm font-medium">
                        <span className="font-mono-meta shrink-0 text-xs opacity-70">
                          {product.index}
                        </span>
                        <span className="truncate">{product.name}</span>
                      </span>
                      <span className="font-mono-meta shrink-0 text-xs font-medium">
                        {formatIdr(product.retailPriceIdr)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/katalog"
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] px-5 text-sm font-medium text-[#FFFFFF] transition-colors duration-150 hover:bg-[#FBE773] hover:text-[#1A2C5E]"
              >
                <span>View collection</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              </Link>
              <Link
                to="/size-guide"
                className="inline-flex h-12 items-center justify-center border border-[var(--color-border-hover)] bg-[#FFFFFF] px-5 text-sm font-medium text-[#1A2C5E] transition-colors duration-150 hover:border-[#1A2C5E] hover:bg-[#F4F4F2]"
              >
                Size guide
              </Link>
            </div>
          </div>
        </div>
      </section>

      <MarqueeStrip />

      <section
        id="selected"
        className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-8 sm:pt-20 sm:pb-12"
      >
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-border)] pb-5">
          <div className="space-y-1">
            <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
              Selected collection
            </p>
            <h2 className="text-3xl font-semibold tracking-[-0.01em] text-[#1A2C5E] sm:text-4xl">
              PO 1 lineup
            </h2>
          </div>
          <Link
            to="/katalog"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#1A2C5E] underline underline-offset-4 transition-opacity duration-150 hover:opacity-75"
          >
            <span>See all {visibleProducts.length} pieces</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <ProductCard product={firstProduct} featured />
          {restProducts.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>

        <p className="font-mono-meta mt-6 text-xs text-[var(--color-ink-muted)]">
          PO 1 prices in Indonesian Rupiah. Select any garment for fabric specs and centimeter size charts.
        </p>
      </section>

      <section className="border-y border-[var(--color-border)] bg-[#F4F4F2]">
        <div className="mx-auto max-w-5xl px-4 py-20 sm:px-8 sm:py-24">
          <div className="space-y-8">
            <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
              Manifesto · WISPERIA 2027
            </p>

            <h2 className="text-3xl font-semibold leading-[1.12] tracking-[-0.02em] text-[#1A2C5E] sm:text-5xl">
              Moonlit pastel graphics cut into heavy fleece and combed cotton
            </h2>

            <div className="grid grid-cols-1 gap-8 pt-2 text-base leading-relaxed text-[var(--color-ink-muted)] sm:grid-cols-2">
              <p>
                WISPERIA starts from the LABSPROJECT 2027 moonlit key visual. Hand-drawn chalk motifs meet heavyweight 280gsm fleece and 24s combed cotton built for daily rotation.
              </p>
              <p>
                Every piece runs in a focused PO 1 batch with embroidered hoodie sleeves, soft-hand plascharge baby tees, and 8-color screen prints on the regular tees.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <Link
                to="/brand-story"
                className="inline-flex h-12 items-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] px-6 text-sm font-medium text-[#FFFFFF] transition-colors duration-150 hover:bg-[#FBE773] hover:text-[#1A2C5E]"
              >
                <span>About WISPERIA</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              </Link>
              <Link
                to="/info"
                className="inline-flex items-center gap-1 text-sm font-medium text-[#1A2C5E] underline underline-offset-4 transition-opacity duration-150 hover:opacity-75"
              >
                <span>Order &amp; care info</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {previewLook ? (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-24">
          <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-12">
            <div className="border border-[var(--color-border)] bg-[#F4F4F2] p-4 sm:p-6 md:col-span-6">
              <img
                src={previewLook.src}
                alt={previewLook.alt}
                width={864}
                height={1152}
                className="aspect-[3/4] w-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="space-y-6 md:col-span-6">
              <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                Visual catalog
              </p>
              <h2 className="text-3xl font-semibold leading-[1.1] tracking-[-0.02em] text-[#1A2C5E] sm:text-4xl">
                Shot under moonlit navy and dusk studio light
              </h2>
              <p className="max-w-md text-base leading-relaxed text-[var(--color-ink-muted)]">
                {config.lookbookFrames.length} campaign plates capturing how the misty-white boxy hoodie, cropped baby tees, and navy and cream regular tees drape in motion.
              </p>
              <Link
                to="/lookbook"
                className="inline-flex h-12 items-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] px-6 text-sm font-medium text-[#FFFFFF] transition-colors duration-150 hover:bg-[#FBE773] hover:text-[#1A2C5E]"
              >
                <span>Open visual catalog</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
