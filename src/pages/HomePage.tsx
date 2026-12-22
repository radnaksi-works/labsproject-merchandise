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

      <section className="border-b" style={{ borderColor: 'var(--color-border-strong)' }}>
        <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12">
          <div
            className="dots relative flex flex-col justify-between gap-6 px-4 py-8 sm:px-8 sm:py-10 lg:col-span-7 lg:border-r"
            style={{ borderColor: 'var(--color-border-strong)' }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <span
                  className="font-mono-meta inline-block border px-2.5 py-1 text-xs font-medium uppercase tracking-[0.1em]"
                  style={{
                    backgroundColor: 'var(--color-canvas)',
                    borderColor: 'var(--color-border-strong)',
                    color: 'var(--color-accent-cobalt)',
                  }}
                >
                  LABSPROJECT 2027 · WISPERIA
                </span>
                <h1 className="font-display text-5xl font-bold uppercase leading-[0.92] tracking-[-0.02em] sm:text-6xl xl:text-7xl">
                  Where reality{' '}
                  <span
                    className="font-serif-editorial font-normal lowercase italic"
                    style={{ color: 'var(--color-accent-cobalt)' }}
                  >
                    fades
                  </span>
                </h1>
              </div>

              <CornerStamp label="DROP 01" className="hidden shrink-0 sm:inline-flex" />
            </div>

            <div className="relative flex items-stretch gap-3">
              <span
                className="vertical-label font-mono-meta hidden shrink-0 select-none text-xs uppercase tracking-[0.16em] lg:block"
                style={{ color: 'var(--color-ink-muted)' }}
              >
                WISPERIA WONDERLAND · {BRAND.instagramHandle.toUpperCase()}
              </span>
              <div
                className="relative flex-1 overflow-hidden border"
                style={{ borderColor: 'var(--color-border-strong)' }}
              >
                <img
                  src="/images/editorial/hero-campaign.jpg"
                  alt="Two models in a Jakarta twilight studio wearing the WISPERIA hoodie and navy tee"
                  width={1344}
                  height={756}
                  className="aspect-[16/10] w-full object-cover"
                />
                <span
                  className="font-mono-meta absolute bottom-3 left-3 border px-2 py-0.5 text-xs uppercase"
                  style={{
                    backgroundColor: 'var(--color-canvas)',
                    borderColor: 'var(--color-border-strong)',
                  }}
                >
                  280gsm Fleece and 24s Combed
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="max-w-md text-sm" style={{ color: 'var(--color-ink-muted)' }}>
                A whimsical wonderland awaits in LABSPROJECT 2027. Five cut-and-sew pieces built for daily rotation.
              </p>
              <a
                href="#selected"
                className="font-mono-meta inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider underline underline-offset-4"
                style={{ color: 'var(--color-accent-cobalt)' }}
              >
                Scroll to drop
                <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div
            className="flex flex-col justify-between gap-5 border-t px-4 py-8 sm:px-8 sm:py-10 lg:col-span-5 lg:border-t-0"
            style={{
              backgroundColor: 'var(--color-canvas)',
              borderColor: 'var(--color-border-strong)',
            }}
          >
            <div className="space-y-4">
              <div
                className="font-mono-meta flex items-center justify-between border-b pb-2.5 text-xs uppercase tracking-wider"
                style={{ borderColor: 'var(--color-border)' }}
              >
                <span>Live Drop Manifest</span>
                <span
                  className="font-semibold tabular-nums"
                  style={{ color: 'var(--color-accent-cobalt)' }}
                >
                  {activeProduct.index} / 05
                </span>
              </div>

              <div
                className="grid grid-cols-12 gap-4 border p-3.5"
                style={{
                  borderColor: 'var(--color-border-strong)',
                  backgroundColor: 'var(--color-canvas)',
                }}
              >
                <button
                  type="button"
                  onClick={() => openProduct(activeProduct.slug)}
                  className="dots-mat col-span-5 flex aspect-square items-center justify-center border p-2.5"
                  style={{ borderColor: 'var(--color-border)' }}
                  aria-label={`Open ${activeProduct.name} details`}
                >
                  <img
                    src={activeImage.src}
                    alt={activeImage.alt}
                    className="max-h-full w-full object-contain drop-shadow-[0_2px_6px_rgba(24,34,58,0.12)]"
                  />
                </button>

                <div className="col-span-7 flex flex-col justify-between gap-2">
                  <div className="space-y-1">
                    <span
                      className="font-mono-meta text-xs uppercase"
                      style={{ color: 'var(--color-accent-cobalt)' }}
                    >
                      {activeProduct.category} · {activeProduct.fitLabel}
                    </span>
                    <h2 className="font-grotesk text-base font-bold leading-snug">
                      {activeProduct.name}
                    </h2>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--color-ink-muted)' }}>
                      {activeProduct.fabric}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="font-mono-meta text-base font-bold tabular-nums">
                      {formatIdr(activeProduct.retailPriceIdr)}
                    </span>
                    <button
                      type="button"
                      onClick={() => openProduct(activeProduct.slug)}
                      className="font-mono-meta text-xs font-semibold underline underline-offset-4"
                      style={{ color: 'var(--color-accent-cobalt)' }}
                    >
                      Inspect ↗
                    </button>
                  </div>
                </div>
              </div>

              <div
                className="divide-y border"
                style={{ borderColor: 'var(--color-border-strong)' }}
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
                      className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors"
                      style={{
                        borderColor: 'var(--color-border)',
                        backgroundColor: selected
                          ? 'var(--color-ink)'
                          : 'var(--color-canvas)',
                        color: selected
                          ? 'var(--color-canvas)'
                          : 'var(--color-ink)',
                      }}
                    >
                      <span className="flex min-w-0 items-center gap-2.5 text-xs font-medium sm:text-sm">
                        <span className="font-mono-meta shrink-0 opacity-75">
                          {product.index}
                        </span>
                        <span className="truncate">{product.name}</span>
                      </span>
                      <span className="font-mono-meta shrink-0 text-xs font-semibold tabular-nums">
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
                className="font-display inline-flex flex-1 items-center justify-center gap-2 border border-[var(--color-border-strong)] bg-[var(--color-accent-magenta)] px-5 py-3 text-xl font-bold uppercase tracking-wider text-[var(--color-ink)] transition-opacity hover:opacity-90"
              >
                View Collection
                <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link
                to="/brand-story"
                className="font-mono-meta inline-flex items-center justify-center border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-ink)] transition-colors hover:bg-[var(--color-canvas-alt)]"
              >
                Our Story
              </Link>
            </div>
          </div>
        </div>
      </section>

      <MarqueeStrip />

      <section
        id="selected"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-24"
      >
        <div
          className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b pb-4"
          style={{ borderColor: 'var(--color-border-strong)' }}
        >
          <div className="space-y-1">
            <p
              className="font-mono-meta text-xs font-semibold uppercase tracking-[0.12em]"
              style={{ color: 'var(--color-accent-cobalt)' }}
            >
              Selected Collection
            </p>
            <h2 className="font-display text-4xl font-bold uppercase tracking-tight sm:text-5xl">
              Drop 01 Lineup
            </h2>
          </div>
          <Link
            to="/katalog"
            className="font-mono-meta text-xs font-semibold uppercase tracking-wider underline underline-offset-4"
          >
            See full collection ↗
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <ProductCard product={FLAGSHIP_PRODUCT} featured />
          {CORE_PRODUCTS.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>

        <p
          className="font-mono-meta mt-6 text-xs"
          style={{ color: 'var(--color-ink-muted)' }}
        >
          Prices are placeholder Indonesian Rupiah figures. Select any garment for fabric specs and centimeter size charts.
        </p>
      </section>

      <section
        className="dots border-y"
        style={{ borderColor: 'var(--color-border-strong)' }}
      >
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-8 sm:py-24">
          <div className="space-y-6">
            <p
              className="font-mono-meta text-xs font-semibold uppercase tracking-[0.14em]"
              style={{ color: 'var(--color-accent-cobalt)' }}
            >
              Manifesto · WISPERIA 2027
            </p>

            <h2 className="font-display text-4xl font-bold uppercase leading-[1.02] tracking-tight sm:text-6xl">
              A whimsical{' '}
              <span
                className="font-serif-editorial font-normal lowercase italic"
                style={{ color: 'var(--color-accent-cobalt)' }}
              >
                wonderland
              </span>{' '}
              cut into heavy fleece and combed cotton.
            </h2>

            <div className="grid grid-cols-1 gap-6 pt-2 text-base leading-relaxed sm:grid-cols-2">
              <p style={{ color: 'var(--color-ink-muted)' }}>
                WISPERIA starts from the LABSPROJECT 2027 moonlit key visual. Pastel chalk motifs meet heavyweight 280gsm fleece and 24s combed cotton built for Jakarta evenings.
              </p>
              <p style={{ color: 'var(--color-ink-muted)' }}>
                Every piece runs in a small batch with embroidered hoodie sleeves and 8-color screen prints on the regular tees. No filler garments, only five core silhouettes.
              </p>
            </div>

            <div className="pt-2">
              <Link
                to="/brand-story"
                className="font-mono-meta inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider underline underline-offset-4"
                style={{ color: 'var(--color-accent-cobalt)' }}
              >
                Know our story ↗
              </Link>
            </div>

            <div
              className="font-mono-meta mt-8 border-t pt-6 text-center text-xs uppercase tracking-[0.22em]"
              style={{
                borderColor: 'var(--color-border-strong)',
                color: 'var(--color-ink)',
              }}
            >
              ✦ imagination · craft · wonderland ✦
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-24">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-12">
          <div
            className="dots border p-4 sm:p-6 md:col-span-6"
            style={{ borderColor: 'var(--color-border-strong)' }}
          >
            <img
              src={previewLook.src}
              alt={previewLook.alt}
              width={864}
              height={1152}
              className="aspect-[3/4] w-full border object-cover"
              style={{ borderColor: 'var(--color-border-strong)' }}
              loading="lazy"
              decoding="async"
            />
          </div>

          <div className="space-y-5 md:col-span-6">
            <p
              className="font-mono-meta text-xs font-semibold uppercase tracking-[0.14em]"
              style={{ color: 'var(--color-accent-cobalt)' }}
            >
              Visual Catalog
            </p>
            <h2 className="font-display text-4xl font-bold uppercase leading-[0.98] tracking-tight sm:text-5xl">
              Shot on warm cream, cobalt, and dusk light.
            </h2>
            <p className="max-w-md text-base leading-relaxed" style={{ color: 'var(--color-ink-muted)' }}>
              Four campaign frames showing how the misty-white boxy hoodie, white crop baby tees, and navy and cream regular tees wear under blue-hour light.
            </p>
            <Link
              to="/lookbook"
              className="font-display inline-flex items-center gap-2 border border-[var(--color-border-strong)] bg-[var(--color-accent-magenta)] px-6 py-3 text-xl font-bold uppercase tracking-wider text-[var(--color-ink)] transition-opacity hover:opacity-90"
            >
              Open visual catalog ↗
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
