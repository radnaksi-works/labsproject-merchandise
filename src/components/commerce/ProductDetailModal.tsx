import { ChevronDown, ChevronUp, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PRODUCT_BY_SLUG } from '../../data/products';
import { SIZE_CHARTS } from '../../data/sizeCharts';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import { formatIdr } from '../../lib/currency';
import { useCart } from '../../state/cart';
import { useOverlay } from '../../state/overlay';
import type { SizeCode } from '../../types/catalog';
import { SizeChartTable } from './SizeChartTable';

export function ProductDetailModal() {
  const { overlay, closeOverlay, openCart } = useOverlay();
  const { addItem } = useCart();
  const dialogRef = useRef<HTMLDivElement>(null);

  const product =
    overlay.kind === 'product' ? PRODUCT_BY_SLUG[overlay.productSlug] : null;

  const [selectedSize, setSelectedSize] = useState<SizeCode>('M');
  const [imageIndex, setImageIndex] = useState(0);
  const [showChart, setShowChart] = useState(false);

  useDialogFocus(product !== null, dialogRef);

  useEffect(() => {
    if (!product) {
      return;
    }
    setImageIndex(0);
    setShowChart(false);
    setSelectedSize(product.sizes.includes('M') ? 'M' : product.sizes[0]);
  }, [product]);

  if (!product) {
    return null;
  }

  const activeImage = product.images[imageIndex] ?? product.images[0];
  const sizeChart = SIZE_CHARTS[product.silhouette];

  const handleAddToCart = () => {
    addItem(product.slug, selectedSize);
    openCart();
  };

  return (
    <div
      ref={dialogRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      tabIndex={-1}
    >
      <div
        className="absolute inset-0 bg-[#18223A]/55"
        onClick={closeOverlay}
        aria-hidden="true"
      />

      <div
        className="relative z-10 flex h-full w-full max-w-4xl flex-col overflow-y-auto border sm:h-auto sm:max-h-[90vh]"
        style={{
          backgroundColor: 'var(--color-canvas)',
          borderColor: 'var(--color-border-strong)',
        }}
      >
        <div
          className="sticky top-0 z-10 flex items-center justify-between border-b px-4 py-3 sm:px-6"
          style={{
            backgroundColor: 'var(--color-canvas)',
            borderColor: 'var(--color-border-strong)',
          }}
        >
          <span
            className="font-mono-meta text-xs font-semibold uppercase tracking-widest"
            style={{ color: 'var(--color-accent-cobalt)' }}
          >
            {product.index} · {product.category} · {product.fitLabel}
          </span>
          <button
            type="button"
            onClick={closeOverlay}
            className="inline-flex h-8 w-8 items-center justify-center border border-[var(--color-border-strong)] bg-[var(--color-canvas)] text-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-[var(--color-canvas)]"
            aria-label="Close product details"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12">
          <div
            className="dots-mat flex flex-col justify-between border-b p-5 md:col-span-6 md:border-b-0 md:border-r"
            style={{ borderColor: 'var(--color-border-strong)' }}
          >
            {product.images.length > 1 ? (
              <div className="mb-3 flex items-center justify-center gap-2">
                {product.images.map((img, idx) => {
                  const isActive = idx === imageIndex;
                  return (
                    <button
                      key={img.view}
                      type="button"
                      onClick={() => setImageIndex(idx)}
                      className="font-mono-meta border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors"
                      style={{
                        borderColor: 'var(--color-border-strong)',
                        backgroundColor: isActive
                          ? 'var(--color-ink)'
                          : 'var(--color-canvas)',
                        color: isActive
                          ? 'var(--color-canvas)'
                          : 'var(--color-ink)',
                      }}
                    >
                      {img.view}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p
                className="font-mono-meta mb-3 text-center text-xs uppercase"
                style={{ color: 'var(--color-ink-muted)' }}
              >
                Front print only
              </p>
            )}

            <div className="flex flex-1 items-center justify-center py-2">
              <img
                src={activeImage.src}
                alt={activeImage.alt}
                className="max-h-64 w-full object-contain drop-shadow-[0_2px_6px_rgba(24,34,58,0.12)] sm:max-h-72"
              />
            </div>
          </div>

          <div className="flex flex-col gap-5 p-5 sm:p-6 md:col-span-6">
            <div className="space-y-1.5">
              <h2
                id="product-modal-title"
                className="font-display text-3xl font-bold uppercase tracking-tight"
              >
                {product.name}
              </h2>
              <p className="font-mono-meta text-xl font-semibold tabular-nums">
                {formatIdr(product.retailPriceIdr)}
              </p>
              <p className="text-xs" style={{ color: 'var(--color-ink-muted)' }}>
                Placeholder Indonesian Rupiah retail price for preview.
              </p>
            </div>

            <dl
              className="grid grid-cols-1 gap-2 border-y py-4 text-sm"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <div className="flex justify-between gap-4">
                <dt className="font-mono-meta text-xs uppercase" style={{ color: 'var(--color-ink-muted)' }}>
                  Color
                </dt>
                <dd className="text-right font-medium">{product.colorLabel}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="font-mono-meta text-xs uppercase" style={{ color: 'var(--color-ink-muted)' }}>
                  Fit
                </dt>
                <dd className="text-right font-medium">{product.fitLabel}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="font-mono-meta text-xs uppercase" style={{ color: 'var(--color-ink-muted)' }}>
                  Fabric
                </dt>
                <dd className="text-right font-medium">{product.fabric}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="font-mono-meta text-xs uppercase" style={{ color: 'var(--color-ink-muted)' }}>
                  Craft
                </dt>
                <dd className="text-right font-medium">{product.craftMethod}</dd>
              </div>
            </dl>

            <p className="text-xs leading-relaxed" style={{ color: 'var(--color-ink-muted)' }}>
              {product.artworkNote}
            </p>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono-meta text-xs font-semibold uppercase tracking-wider">
                  Select Size
                </span>
                <span className="font-mono-meta text-xs" style={{ color: 'var(--color-accent-cobalt)' }}>
                  Selected: {selectedSize}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = size === selectedSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`font-mono-meta min-w-[2.75rem] border px-3 py-2 text-xs font-semibold uppercase transition-colors ${
                        active
                          ? 'border-[var(--color-accent-magenta)] bg-[var(--color-ink)] text-[var(--color-canvas)] shadow-[3px_3px_0_var(--color-accent-magenta)]'
                          : 'border-[var(--color-border-strong)] bg-[var(--color-canvas)] text-[var(--color-ink)]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              className="font-display w-full border border-[var(--color-border-strong)] bg-[var(--color-accent-magenta)] py-3.5 text-xl font-bold uppercase tracking-wider text-[var(--color-ink)] transition-opacity hover:opacity-90"
            >
              Add to Bag · {formatIdr(product.retailPriceIdr)}
            </button>

            <div className="border-t pt-4" style={{ borderColor: 'var(--color-border)' }}>
              <button
                type="button"
                onClick={() => setShowChart((prev) => !prev)}
                className="font-mono-meta flex w-full items-center justify-between py-1 text-xs font-semibold uppercase tracking-wider"
                aria-expanded={showChart}
              >
                <span>Size Chart in cm</span>
                {showChart ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
              {showChart ? (
                <div className="mt-3">
                  <SizeChartTable chart={sizeChart} />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
