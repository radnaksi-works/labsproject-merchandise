import { ArrowUpRight, Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatIdr } from '../../lib/currency';
import { useCart } from '../../state/cart';
import { useOverlay } from '../../state/overlay';
import { useStorefront } from '../../state/storefront';
import type { Product, SizeCode } from '../../types/catalog';

interface ProductCardProps {
  readonly product: Product;
  readonly featured?: boolean;
}

export function ProductCard({ product, featured = false }: ProductCardProps) {
  const { config } = useStorefront();
  const { addItem } = useCart();
  const { openProduct, openCart } = useOverlay();
  const [addedSize, setAddedSize] = useState<SizeCode | null>(null);

  useEffect(() => {
    if (!addedSize) {
      return;
    }
    const timer = window.setTimeout(() => setAddedSize(null), 1400);
    return () => window.clearTimeout(timer);
  }, [addedSize]);

  const primaryImage = product.images[0];
  const soldOutSet = new Set(product.soldOutSizes ?? []);
  const isProductSoldOut =
    Boolean(product.soldOut) || product.sizes.every((s) => soldOutSet.has(s));
  const orderingBlocked = !config.poOpen || isProductSoldOut;

  const handleQuickAdd = (size: SizeCode) => {
    if (orderingBlocked || soldOutSet.has(size)) {
      return;
    }
    addItem(product.slug, size);
    setAddedSize(size);
  };

  if (featured) {
    return (
      <article className="grid grid-cols-1 border border-[var(--color-border)] bg-[#FFFFFF] transition-colors duration-150 hover:border-[var(--color-border-hover)] md:col-span-2 md:grid-cols-12">
        <button
          type="button"
          onClick={() => openProduct(product.slug)}
          className="group relative flex items-center justify-center border-b border-[var(--color-border)] bg-[#F4F4F2] p-8 transition-colors duration-150 hover:bg-[var(--color-mat-hover)] md:col-span-6 md:border-b-0 md:border-r"
          aria-label={`Inspect ${product.name}`}
        >
          {isProductSoldOut ? (
            <span className="font-mono-meta absolute left-4 top-4 z-10 border border-[#1A2C5E] bg-[#1A2C5E] px-2.5 py-1 text-xs font-medium text-[#FFFFFF]">
              Sold out
            </span>
          ) : null}
          <img
            src={primaryImage.src}
            alt={primaryImage.alt}
            className="max-h-72 w-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.08)]"
            loading="lazy"
          />
        </button>

        <div className="flex flex-col justify-center gap-6 p-6 sm:p-8 md:col-span-6">
          <div className="space-y-2">
            <div className="font-mono-meta flex items-center justify-between gap-2 text-xs">
              <span className="text-[var(--color-ink-muted)]">
                {product.index} · Flagship piece
              </span>
              <span className="font-medium text-[#1A2C5E]">
                {formatIdr(product.retailPriceIdr)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => openProduct(product.slug)}
              className="text-left hover:underline underline-offset-4"
            >
              <h3 className="text-2xl font-semibold text-[#1A2C5E] sm:text-3xl">
                {product.name}
              </h3>
            </button>

            <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
              {product.colorLabel} · {product.fitLabel} · {product.fabric}. {product.craftMethod}.
            </p>
            <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
              {product.artworkNote}
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                {isProductSoldOut
                  ? 'Currently sold out'
                  : !config.poOpen
                    ? 'PO currently closed'
                    : 'Quick-add size'}
              </span>
              {addedSize ? (
                <button
                  type="button"
                  onClick={openCart}
                  className="font-mono-meta inline-flex items-center gap-1 text-xs font-medium text-[#1A2C5E] underline underline-offset-4"
                >
                  <Check className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span>Added {addedSize} · View bag</span>
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size) => {
                const sizeUnavailable = orderingBlocked || soldOutSet.has(size);
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={sizeUnavailable}
                    onClick={() => handleQuickAdd(size)}
                    className={`font-mono-meta h-9 min-w-10 border px-3 text-xs font-medium transition-colors duration-150 ${
                      sizeUnavailable
                        ? 'cursor-not-allowed border-[var(--color-border)] bg-[#F4F4F2] text-[var(--color-ink-muted)] line-through opacity-60'
                        : 'border-[var(--color-border-hover)] bg-[#FFFFFF] text-[#1A2C5E] hover:border-[#1A2C5E] hover:bg-[#1A2C5E] hover:text-[#FFFFFF]'
                    }`}
                    aria-label={`Quick add ${product.name} size ${size}`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => openProduct(product.slug)}
              className="inline-flex items-center gap-1 pt-1 text-xs font-medium text-[#1A2C5E] underline underline-offset-4 transition-opacity duration-150 hover:opacity-75"
            >
              <span>Details and size chart</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="flex h-full flex-col border border-[var(--color-border)] bg-[#FFFFFF] transition-colors duration-150 hover:border-[var(--color-border-hover)]">
      <button
        type="button"
        onClick={() => openProduct(product.slug)}
        className="group relative aspect-[4/3] w-full shrink-0 overflow-hidden border-b border-[var(--color-border)] bg-[#F4F4F2] transition-colors duration-150 hover:bg-[var(--color-mat-hover)]"
        aria-label={`Inspect ${product.name}`}
      >
        {isProductSoldOut ? (
          <span className="font-mono-meta absolute left-3 top-3 z-10 border border-[#1A2C5E] bg-[#1A2C5E] px-2 py-1 text-xs font-medium text-[#FFFFFF]">
            Sold out
          </span>
        ) : primaryImage.view === 'back' ? (
          <span className="font-mono-meta absolute left-3 top-3 z-10 border border-[var(--color-border)] bg-[#FFFFFF] px-2 py-1 text-xs text-[var(--color-ink-muted)]">
            Back view
          </span>
        ) : null}
        <img
          src={primaryImage.src}
          alt={primaryImage.alt}
          className="absolute inset-0 h-full w-full object-contain p-6 drop-shadow-[0_4px_10px_rgba(0,0,0,0.08)]"
          loading="lazy"
        />
      </button>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-1">
          <div className="font-mono-meta flex items-baseline justify-between gap-2 text-xs">
            <span className="text-[var(--color-ink-muted)]">
              {product.index} · {product.category}
            </span>
            <span className="font-medium text-[#1A2C5E]">
              {formatIdr(product.retailPriceIdr)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => openProduct(product.slug)}
            className="text-left hover:underline underline-offset-4"
          >
            <h3 className="text-base font-medium leading-snug text-[#1A2C5E]">
              {product.name}
            </h3>
          </button>

          <p className="text-xs text-[var(--color-ink-muted)]">
            {product.colorLabel} · {product.fitLabel}
          </p>
        </div>

        <div className="space-y-2 border-t border-[var(--color-border)] pt-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
              {isProductSoldOut
                ? 'Sold out'
                : !config.poOpen
                  ? 'PO closed'
                  : 'Quick add'}
            </span>
            {addedSize ? (
              <button
                type="button"
                onClick={openCart}
                className="font-mono-meta inline-flex items-center gap-1 text-xs font-medium text-[#1A2C5E] underline underline-offset-4"
              >
                <Check className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>{addedSize} added</span>
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2">
            {product.sizes.map((size) => {
              const sizeUnavailable = orderingBlocked || soldOutSet.has(size);
              return (
                <button
                  key={size}
                  type="button"
                  disabled={sizeUnavailable}
                  onClick={() => handleQuickAdd(size)}
                  className={`font-mono-meta h-8 min-w-9 border px-2 text-xs font-medium transition-colors duration-150 ${
                    sizeUnavailable
                      ? 'cursor-not-allowed border-[var(--color-border)] bg-[#F4F4F2] text-[var(--color-ink-muted)] line-through opacity-60'
                      : 'border-[var(--color-border-hover)] bg-[#FFFFFF] text-[#1A2C5E] hover:border-[#1A2C5E] hover:bg-[#1A2C5E] hover:text-[#FFFFFF]'
                  }`}
                  aria-label={`Quick add ${product.name} size ${size}`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </article>
  );
}
