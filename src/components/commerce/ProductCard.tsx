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
      <article
        className="grid grid-cols-1 border md:col-span-2 md:grid-cols-12"
        style={{
          borderColor: 'var(--color-border-strong)',
          backgroundColor: 'var(--color-canvas)',
        }}
      >
        <button
          type="button"
          onClick={() => openProduct(product.slug)}
          className="dots-mat group flex items-center justify-center border-b p-6 md:col-span-6 md:border-b-0 md:border-r"
          style={{ borderColor: 'var(--color-border-strong)' }}
          aria-label={`Inspect ${product.name}`}
        >
          <img
            src={primaryImage.src}
            alt={primaryImage.alt}
            className="max-h-72 w-full object-contain drop-shadow-[0_2px_6px_rgba(24,34,58,0.12)] transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        </button>

        <div className="flex flex-col justify-center gap-5 p-5 sm:p-7 md:col-span-6">
          <div className="space-y-2.5">
            <div className="font-mono-meta flex items-center justify-between gap-2 text-xs uppercase tracking-wider">
              <span
                className="px-2 py-0.5 font-semibold"
                style={{
                  backgroundColor: 'var(--color-accent-cobalt)',
                  color: 'var(--color-canvas)',
                }}
              >
                {product.index} · Flagship Piece
              </span>
              <span className="tabular-nums font-semibold">
                {formatIdr(product.retailPriceIdr)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => openProduct(product.slug)}
              className="text-left hover:underline"
            >
              <h3 className="font-display text-3xl font-bold uppercase tracking-tight sm:text-4xl">
                {product.name}
              </h3>
            </button>

            <p className="text-sm leading-relaxed" style={{ color: 'var(--color-ink-muted)' }}>
              {product.colorLabel} · {product.fitLabel} · {product.fabric}. {product.craftMethod}.
            </p>
            <p className="font-mono-meta text-xs" style={{ color: 'var(--color-ink-muted)' }}>
              {product.artworkNote}
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono-meta text-xs uppercase tracking-wider" style={{ color: 'var(--color-ink-muted)' }}>
                Quick-add size
              </span>
              {addedSize ? (
                <button
                  type="button"
                  onClick={openCart}
                  className="font-mono-meta inline-flex items-center gap-1 text-xs font-semibold underline"
                  style={{ color: 'var(--color-accent-cobalt)' }}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Added {addedSize} · View bag
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => handleQuickAdd(size)}
                  className="font-mono-meta min-w-[2.5rem] border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-2.5 py-1.5 text-xs font-medium uppercase text-[var(--color-ink)] transition-colors hover:bg-[var(--color-ink)] hover:text-[var(--color-canvas)]"
                  aria-label={`Quick add ${product.name} size ${size}`}
                >
                  {size}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => openProduct(product.slug)}
              className="font-mono-meta inline-flex items-center gap-1 pt-1 text-xs font-semibold uppercase tracking-wider underline underline-offset-4"
              style={{ color: 'var(--color-accent-cobalt)' }}
            >
              Details and size chart ↗
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className="flex flex-col border"
      style={{
        borderColor: 'var(--color-border)',
        backgroundColor: 'var(--color-canvas)',
      }}
    >
      <button
        type="button"
        onClick={() => openProduct(product.slug)}
        className="dots-mat group relative flex aspect-[4/3] items-center justify-center border-b p-5"
        style={{ borderColor: 'var(--color-border)' }}
        aria-label={`Inspect ${product.name}`}
      >
        {primaryImage.view === 'back' ? (
          <span
            className="font-mono-meta absolute left-2.5 top-2.5 border px-1.5 py-0.5 text-xs uppercase"
            style={{
              backgroundColor: 'var(--color-canvas)',
              borderColor: 'var(--color-border)',
            }}
          >
            Back art
          </span>
        ) : null}
        <img
          src={primaryImage.src}
          alt={primaryImage.alt}
          className="max-h-full w-full object-contain drop-shadow-[0_2px_6px_rgba(24,34,58,0.12)] transition-transform duration-300 group-hover:scale-[1.04]"
          loading="lazy"
        />
      </button>

      <div className="flex flex-1 flex-col justify-between gap-4 p-4">
        <div className="space-y-1.5">
          <div className="font-mono-meta flex items-baseline justify-between gap-2 text-xs">
            <span className="uppercase" style={{ color: 'var(--color-accent-cobalt)' }}>
              {product.index} · {product.category}
            </span>
            <span className="tabular-nums font-semibold">
              {formatIdr(product.retailPriceIdr)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => openProduct(product.slug)}
            className="text-left hover:underline"
          >
            <h3 className="font-grotesk text-base font-semibold leading-snug">
              {product.name}
            </h3>
          </button>

          <p className="text-xs" style={{ color: 'var(--color-ink-muted)' }}>
            {product.colorLabel} · {product.fitLabel}
          </p>
        </div>

        <div className="space-y-2 border-t pt-3" style={{ borderColor: 'var(--color-border)' }}>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-meta text-xs uppercase" style={{ color: 'var(--color-ink-muted)' }}>
              Quick add
            </span>
            {addedSize ? (
              <button
                type="button"
                onClick={openCart}
                className="font-mono-meta inline-flex items-center gap-1 text-xs font-semibold underline"
                style={{ color: 'var(--color-accent-cobalt)' }}
              >
                <Check className="h-3 w-3" aria-hidden="true" />
                {addedSize} added
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-1">
            {product.sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => handleQuickAdd(size)}
                className="font-mono-meta min-w-[2.1rem] border border-[var(--color-border)] bg-[var(--color-canvas)] px-1.5 py-1 text-xs font-medium uppercase text-[var(--color-ink)] transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-ink)] hover:text-[var(--color-canvas)]"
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
