import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/commerce/ProductCard';
import { CornerStamp } from '../components/editorial/CornerStamp';
import { MarqueeStrip } from '../components/editorial/MarqueeStrip';
import { SeoHead } from '../components/editorial/SeoHead';
import { BRAND } from '../data/brand';
import { LOOKBOOK_FRAMES } from '../data/lookbook';
import {
  CORE_PRODUCTS,
  FLAGSHIP_PRODUCT,
  PRODUCT_BY_SLUG,
  PRODUCTS,
} from '../data/products';
import { formatIdr } from '../lib/currency';
import { useOverlay } from '../state/overlay';
import type { ProductSlug } from '../types/catalog';

export function HomePage() {
  const { openProduct } = useOverlay();
  const [activeSlug, setActiveSlug] = useState<ProductSlug>(FLAGSHIP_PRODUCT.slug);
  const activeProduct = PRODUCT_BY_SLUG[activeSlug];
  const activeImage = activeProduct.images[0];
  const previewLook = LOOKBOOK_FRAMES[0];

  return (
    <>
      <SeoHead
        title="LABSPROJECT 2027 WISPERIA Merchandise"
        description="Official LABSPROJECT 2027 WISPERIA Drop 01 storefront. Boxy hoodie, baby tees, and regular tees priced in Rp."
      />

      <section className="border-b border-[#1A2C5E] bg-[#FFFFFF]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-8 px-4 py-10 sm:px-8 sm:py-12 lg:col-span-7 lg:border-r lg:border-[#1A2C5E]">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-3">
                <span className="font-mono-meta inline-block border border-[#1A2C5E] bg-[#FBE773] px-2.5 py-1 text-xs font-medium uppercase tracking-[0.14em] text-[#1A2C5E]">
                  LABSPROJECT 2027 · WISPERIA
                </span>
                <h1 className="text-4xl font-semibold uppercase leading-[1.02] tracking-[0.08em] text-[#1A2C5E] sm:text-5xl xl:text-6xl">
                  Where reality fades
                </h1>
              </div>

              <CornerStamp label="DROP 01" className="hidden shrink-0 sm:inline-flex" />
            </div>

            <div className="relative flex items-stretch gap-3">
              <span className="vertical-label font-mono-meta hidden shrink-0 select-none text-[11px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)] lg:block">
                WISPERIA WONDERLAND · {BRAND.instagramHandle.toUpperCase()}
              </span>
              <div className="relative flex-1 overflow-hidden border border-[#1A2C5E] bg-[#F4F4F2]">
                <img
                  src="/images/editorial/hero-campaign.jpg"
                  alt="Two models in a Jakarta twilight studio wearing the WISPERIA hoodie and navy tee"
                  width={1344}
                  height={756}
                  className="aspect-[16/10] w-full object-cover"
                />
                <span className="font-mono-meta absolute bottom-3 left-3 border border-[#1A2C5E] bg-[#FFFFFF] px-2.5 py-1 text-xs uppercase tracking-[0.1em] text-[#1A2C5E]">
                  280gsm Fleece and 24s Combed
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="max-w-md text-sm font-light leading-relaxed text-[var(--color-ink-muted)]">
                A whimsical wonderland awaits in LABSPROJECT 2027. Five cut-and-sew essentials designed for everyday rotation.
              </p>
              <a
                href="#selected"
                className="font-mono-meta inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#1A2C5E] underline underline-offset-4 transition-opacity hover:opacity-75"
              >
                <span>Scroll to drop</span>
                <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 border-t border-[#1A2C5E] bg-[#FFFFFF] px-4 py-10 sm:px-8 sm:py-12 lg:col-span-5 lg:border-t-0">
            <div className="space-y-4">
              <div className="font-mono-meta flex items-center justify-between border-b border-[var(--color-border)] pb-3 text-xs uppercase tracking-[0.14em] text-[#1A2C5E]">
                <span>Live Drop Manifest</span>
                <span className="font-semibold">
                  {activeProduct.index} / 05
                </span>
              </div>

              <div className="grid grid-cols-12 gap-4 border border-[#1A2C5E] bg-[#FFFFFF] p-4">
                <button
                  type="button"
                  onClick={() => openProduct(activeProduct.slug)}
                  className="relative col-span-5 aspect-square overflow-hidden border border-[var(--color-border)] bg-[#F4F4F2]"
                  aria-label={`Open ${activeProduct.name} details`}
                >
                  <img
                    src={activeImage.src}
                    alt={activeImage.alt}
                    className="absolute inset-0 h-full w-full object-contain p-3 drop-shadow-[0_6px_14px_rgba(26,44,94,0.12)]"
                  />
                </button>

                <div className="col-span-7 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <span className="font-mono-meta text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--color-ink-muted)]">
                      {activeProduct.category} · {activeProduct.fitLabel}
                    </span>
                    <h2 className="text-base font-semibold uppercase tracking-[0.06em] leading-snug text-[#1A2C5E]">
                      {activeProduct.name}
                    </h2>
                    <p className="text-xs font-light leading-relaxed text-[var(--color-ink-muted)]">
                      {activeProduct.fabric}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="font-mono-meta text-base font-semibold text-[#1A2C5E]">
                      {formatIdr(activeProduct.retailPriceIdr)}
                    </span>
                    <button
                      type="button"
                      onClick={() => openProduct(activeProduct.slug)}
                      className="font-mono-meta text-xs font-medium uppercase tracking-[0.1em] text-[#1A2C5E] underline underline-offset-4 transition-opacity hover:opacity-75"
                    >
                      Inspect ↗
                    </button>
                  </div>
                </div>
              </div>

              <div
                className="divide-y divide-[var(--color-border)] border border-[#1A2C5E]"
                role="group"
                aria-label="Drop 01 garment manifest"
              >
                {PRODUCTS.map((product) => {
                  const selected = product.slug === activeSlug;
                  return (
                    <button
                      key={product.slug}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setActiveSlug(product.slug)}
                      className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
                        selected
                          ? 'bg-[#1A2C5E] text-[#FFFFFF]'
                          : 'bg-[#FFFFFF] text-[#1A2C5E] hover:bg-[#F4F4F2]'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-3 text-xs font-medium uppercase tracking-[0.08em] sm:text-[13px]">
                        <span className="font-mono-meta shrink-0 opacity-75">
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

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/katalog"
                className="inline-flex flex-1 items-center justify-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] px-5 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF] transition-colors hover:bg-[#FBE773] hover:text-[#1A2C5E]"
              >
                <span>View Collection</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/size-guide"
                className="inline-flex items-center justify-center border border-[#1A2C5E] bg-[#FFFFFF] px-4 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#1A2C5E] transition-colors hover:bg-[#F4F4F2]"
              >
                Size Guide
              </Link>
            </div>
          </div>
        </div>
      </section>

      <MarqueeStrip />

      <section
        id="selected"
        className="mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-28"
      >
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[#1A2C5E] pb-5">
          <div className="space-y-2">
            <p className="font-mono-meta text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
              Selected Collection
            </p>
            <h2 className="text-3xl font-semibold uppercase tracking-[0.1em] text-[#1A2C5E] sm:text-4xl">
              Drop 01 Lineup
            </h2>
          </div>
          <Link
            to="/katalog"
            className="font-mono-meta text-xs font-medium uppercase tracking-[0.14em] text-[#1A2C5E] underline underline-offset-4 transition-opacity hover:opacity-75"
          >
            See full collection ↗
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <ProductCard product={FLAGSHIP_PRODUCT} featured />
          {CORE_PRODUCTS.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>

        <p className="font-mono-meta mt-8 text-xs text-[var(--color-ink-muted)]">
          Prices are placeholder Indonesian Rupiah figures. Select any garment for fabric specs and centimeter size charts.
        </p>
      </section>

      <section className="border-y border-[#1A2C5E] bg-[#F4F4F2]">
        <div className="mx-auto max-w-5xl px-4 py-20 sm:px-8 sm:py-28">
          <div className="space-y-8">
            <p className="font-mono-meta text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
              Manifesto · WISPERIA 2027
            </p>

            <h2 className="text-3xl font-semibold uppercase leading-[1.12] tracking-[0.08em] text-[#1A2C5E] sm:text-5xl">
              A whimsical wonderland cut into heavy fleece and combed cotton.
            </h2>

            <div className="grid grid-cols-1 gap-8 pt-2 text-base font-light leading-relaxed text-[var(--color-ink-muted)] sm:grid-cols-2">
              <p>
                WISPERIA starts from the LABSPROJECT 2027 moonlit key visual. Pastel chalk motifs meet heavyweight 280gsm fleece and 24s combed cotton built for Jakarta evenings.
              </p>
              <p>
                Every piece runs in a focused batch with embroidered hoodie sleeves and 8-color screen prints on the regular tees. No filler garments, only five core silhouettes.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <Link
                to="/brand-story"
                className="inline-flex items-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF] transition-colors hover:bg-[#FBE773] hover:text-[#1A2C5E]"
              >
                <span>About WISPERIA</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/info"
                className="font-mono-meta text-xs font-medium uppercase tracking-[0.14em] text-[#1A2C5E] underline underline-offset-4 transition-opacity hover:opacity-75"
              >
                Order &amp; Care Info ↗
              </Link>
            </div>

            <div className="font-mono-meta mt-8 border-t border-[var(--color-border)] pt-6 text-center text-xs uppercase tracking-[0.24em] text-[#1A2C5E]">
              ✦ imagination · craft · wonderland ✦
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-28">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-14">
          <div className="border border-[#1A2C5E] bg-[#F4F4F2] p-4 sm:p-6 md:col-span-6">
            <img
              src={previewLook.src}
              alt={previewLook.alt}
              width={864}
              height={1152}
              className="aspect-[3/4] w-full border border-[#1A2C5E] object-cover"
              loading="lazy"
              decoding="async"
            />
          </div>

          <div className="space-y-6 md:col-span-6">
            <p className="font-mono-meta text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
              Visual Catalog
            </p>
            <h2 className="text-3xl font-semibold uppercase leading-[1.08] tracking-[0.08em] text-[#1A2C5E] sm:text-4xl">
              Shot under moonlit navy and dusk studio light.
            </h2>
            <p className="max-w-md text-base font-light leading-relaxed text-[var(--color-ink-muted)]">
              Four campaign plates capturing how the misty-white boxy hoodie, cropped baby tees, and navy and cream regular tees drape in motion.
            </p>
            <Link
              to="/lookbook"
              className="inline-flex items-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF] transition-colors hover:bg-[#FBE773] hover:text-[#1A2C5E]"
            >
              <span>Open Visual Catalog</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
