import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatIdr } from '../../lib/currency';
import { useCart } from '../../state/cart';
import { useOverlay } from '../../state/overlay';
import type { Product, SizeCode } from '../../types/catalog';

interface ProductCardProps {
  readonly product: Product;
  readonly featured?: boolean;
}

export function ProductCard({ product, featured = false }: ProductCardProps) {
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

  const handleQuickAdd = (size: SizeCode) => {
    addItem(product.slug, size);
    setAddedSize(size);
  };

  if (featured) {
    return (
      <article className="grid grid-cols-1 border border-[#1A2C5E] bg-[#FFFFFF] md:col-span-2 md:grid-cols-12">
        <button
          type="button"
          onClick={() => openProduct(product.slug)}
          className="group flex items-center justify-center border-b border-[#1A2C5E] bg-[#F4F4F2] p-8 md:col-span-6 md:border-b-0 md:border-r"
          aria-label={`Inspect ${product.name}`}
        >
          <img
            src={primaryImage.src}
            alt={primaryImage.alt}
            className="max-h-72 w-full object-contain drop-shadow-[0_6px_16px_rgba(26,44,94,0.14)] transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        </button>

        <div className="flex flex-col justify-center gap-6 p-6 sm:p-8 md:col-span-6">
          <div className="space-y-3">
            <div className="font-mono-meta flex items-center justify-between gap-2 text-xs uppercase tracking-[0.12em]">
              <span className="border border-[#1A2C5E] bg-[#FBE773] px-2.5 py-0.5 font-semibold text-[#1A2C5E]">
                {product.index} · Flagship Piece
              </span>
              <span className="font-semibold text-[#1A2C5E]">
                {formatIdr(product.retailPriceIdr)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => openProduct(product.slug)}
              className="text-left hover:underline underline-offset-4"
            >
              <h3 className="text-2xl font-semibold uppercase tracking-[0.08em] text-[#1A2C5E] sm:text-3xl">
                {product.name}
              </h3>
            </button>

            <p className="text-sm font-light leading-relaxed text-[var(--color-ink-muted)]">
              {product.colorLabel} · {product.fitLabel} · {product.fabric}. {product.craftMethod}.
            </p>
            <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
              {product.artworkNote}
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono-meta text-xs uppercase tracking-[0.12em] text-[var(--color-ink-muted)]">
                Quick-add size
              </span>
              {addedSize ? (
                <button
                  type="button"
                  onClick={openCart}
                  className="font-mono-meta inline-flex items-center gap-1 text-xs font-semibold text-[#1A2C5E] underline underline-offset-4"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Added {addedSize} · View bag</span>
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => handleQuickAdd(size)}
                  className="font-mono-meta min-w-[2.6rem] border border-[#1A2C5E] bg-[#FFFFFF] px-2.5 py-2 text-xs font-medium uppercase text-[#1A2C5E] transition-colors hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
                  aria-label={`Quick add ${product.name} size ${size}`}
                >
                  {size}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => openProduct(product.slug)}
              className="font-mono-meta inline-flex items-center gap-1 pt-1 text-xs font-medium uppercase tracking-[0.12em] text-[#1A2C5E] underline underline-offset-4 transition-opacity hover:opacity-75"
            >
              Details and size chart ↗
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="flex h-full flex-col border border-[var(--color-border)] bg-[#FFFFFF] transition-colors hover:border-[#1A2C5E]">
      <button
        type="button"
        onClick={() => openProduct(product.slug)}
        className="group relative aspect-[4/3] w-full shrink-0 overflow-hidden border-b border-[var(--color-border)] bg-[#F4F4F2]"
        aria-label={`Inspect ${product.name}`}
      >
        {primaryImage.view === 'back' ? (
          <span className="font-mono-meta absolute left-3 top-3 z-10 border border-[#1A2C5E] bg-[#FFFFFF] px-2 py-0.5 text-[11px] font-medium uppercase tracking-[0.1em] text-[#1A2C5E]">
            Back art
          </span>
        ) : null}
        <img
          src={primaryImage.src}
          alt={primaryImage.alt}
          className="absolute inset-0 h-full w-full object-contain p-6 drop-shadow-[0_6px_14px_rgba(26,44,94,0.12)] transition-transform duration-300 group-hover:scale-[1.04]"
          loading="lazy"
        />
      </button>

      <div className="flex flex-1 flex-col justify-between gap-5 p-5">
        <div className="space-y-2">
          <div className="font-mono-meta flex items-baseline justify-between gap-2 text-xs">
            <span className="uppercase tracking-[0.1em] text-[var(--color-ink-muted)]">
              {product.index} · {product.category}
            </span>
            <span className="font-semibold text-[#1A2C5E]">
              {formatIdr(product.retailPriceIdr)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => openProduct(product.slug)}
            className="text-left hover:underline underline-offset-4"
          >
            <h3 className="text-base font-semibold uppercase tracking-[0.06em] leading-snug text-[#1A2C5E]">
              {product.name}
            </h3>
          </button>

          <p className="text-xs font-light text-[var(--color-ink-muted)]">
            {product.colorLabel} · {product.fitLabel}
          </p>
        </div>

        <div className="space-y-2.5 border-t border-[var(--color-border)] pt-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-meta text-[11px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)]">
              Quick add
            </span>
            {addedSize ? (
              <button
                type="button"
                onClick={openCart}
                className="font-mono-meta inline-flex items-center gap-1 text-xs font-semibold text-[#1A2C5E] underline underline-offset-4"
              >
                <Check className="h-3 w-3" aria-hidden="true" />
                <span>{addedSize} added</span>
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {product.sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => handleQuickAdd(size)}
                className="font-mono-meta min-w-[2.2rem] border border-[var(--color-border)] bg-[#FFFFFF] px-1.5 py-1.5 text-xs font-medium uppercase text-[#1A2C5E] transition-colors hover:border-[#1A2C5E] hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
                aria-label={`Quick add ${product.name} size ${size}`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
