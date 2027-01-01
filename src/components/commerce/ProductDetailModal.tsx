import { ChevronDown, ChevronUp, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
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
        className="absolute inset-0 bg-[#1A2C5E]/55"
        onClick={closeOverlay}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-4xl flex-col overflow-y-auto border border-[#1A2C5E] bg-[#FFFFFF] text-[#1A2C5E] sm:h-auto sm:max-h-[90vh]">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#1A2C5E] bg-[#FFFFFF] px-4 py-3.5 sm:px-6">
          <span className="font-mono-meta text-xs font-medium uppercase tracking-[0.16em] text-[var(--color-ink-muted)]">
            {product.index} · {product.category} · {product.fitLabel}
          </span>
          <button
            type="button"
            onClick={closeOverlay}
            className="inline-flex h-8 w-8 items-center justify-center border border-[#1A2C5E] bg-[#FFFFFF] text-[#1A2C5E] transition-colors hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
            aria-label="Close product details"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="flex flex-col justify-between border-b border-[#1A2C5E] bg-[#F4F4F2] p-6 md:col-span-6 md:border-b-0 md:border-r">
            {product.images.length > 1 ? (
              <div className="mb-4 flex items-center justify-center gap-2">
                {product.images.map((img, idx) => {
                  const isActive = idx === imageIndex;
                  return (
                    <button
                      key={img.view}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setImageIndex(idx)}
                      className={`font-mono-meta border border-[#1A2C5E] px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.12em] transition-colors ${
                        isActive
                          ? 'bg-[#1A2C5E] text-[#FFFFFF]'
                          : 'bg-[#FFFFFF] text-[#1A2C5E] hover:bg-[#FBE773]'
                      }`}
                    >
                      {img.view}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="font-mono-meta mb-4 text-center text-xs uppercase tracking-[0.12em] text-[var(--color-ink-muted)]">
                Front print only
              </p>
            )}

            <div className="flex flex-1 items-center justify-center py-4">
              <img
                src={activeImage.src}
                alt={activeImage.alt}
                className="max-h-64 w-full object-contain drop-shadow-[0_6px_16px_rgba(26,44,94,0.14)] sm:max-h-72"
              />
            </div>
          </div>

          <div className="flex flex-col gap-5 p-6 sm:p-7 md:col-span-6">
            <div className="space-y-1.5">
              <h2
                id="product-modal-title"
                className="text-2xl font-semibold uppercase tracking-[0.08em] text-[#1A2C5E]"
              >
                {product.name}
              </h2>
              <p className="font-mono-meta text-xl font-semibold text-[#1A2C5E]">
                {formatIdr(product.retailPriceIdr)}
              </p>
              <p className="text-xs font-light text-[var(--color-ink-muted)]">
                Placeholder Indonesian Rupiah retail price for preview.
              </p>
            </div>

            <dl className="grid grid-cols-1 gap-2.5 border-y border-[var(--color-border)] py-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="font-mono-meta text-xs uppercase text-[var(--color-ink-muted)]">
                  Color
                </dt>
                <dd className="text-right font-medium text-[#1A2C5E]">{product.colorLabel}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="font-mono-meta text-xs uppercase text-[var(--color-ink-muted)]">
                  Fit
                </dt>
                <dd className="text-right font-medium text-[#1A2C5E]">{product.fitLabel}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="font-mono-meta text-xs uppercase text-[var(--color-ink-muted)]">
                  Fabric
                </dt>
                <dd className="text-right font-medium text-[#1A2C5E]">{product.fabric}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="font-mono-meta text-xs uppercase text-[var(--color-ink-muted)]">
                  Craft
                </dt>
                <dd className="text-right font-medium text-[#1A2C5E]">{product.craftMethod}</dd>
              </div>
            </dl>

            <p className="text-xs font-light leading-relaxed text-[var(--color-ink-muted)]">
              {product.artworkNote}
            </p>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono-meta text-xs font-semibold uppercase tracking-[0.12em] text-[#1A2C5E]">
                  Select Size
                </span>
                <span className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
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
                      aria-pressed={active}
                      onClick={() => setSelectedSize(size)}
                      className={`font-mono-meta min-w-[2.75rem] border border-[#1A2C5E] px-3 py-2 text-xs font-semibold uppercase transition-colors ${
                        active
                          ? 'bg-[#1A2C5E] text-[#FFFFFF]'
                          : 'bg-[#FFFFFF] text-[#1A2C5E] hover:bg-[#FBE773]'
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
              className="w-full border border-[#1A2C5E] bg-[#1A2C5E] py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF] transition-colors hover:bg-[#FBE773] hover:text-[#1A2C5E]"
            >
              Add to Bag · <span className="font-mono-meta">{formatIdr(product.retailPriceIdr)}</span>
            </button>

            <div className="border-t border-[var(--color-border)] pt-4">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setShowChart((prev) => !prev)}
                  className="font-mono-meta flex flex-1 items-center justify-between py-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#1A2C5E]"
                  aria-expanded={showChart}
                >
                  <span>Size Chart in cm</span>
                  {showChart ? (
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
                <Link
                  to="/size-guide"
                  onClick={closeOverlay}
                  className="font-mono-meta shrink-0 text-[11px] uppercase tracking-[0.1em] text-[var(--color-ink-muted)] underline underline-offset-4 hover:text-[#1A2C5E]"
                >
                  Full guide ↗
                </Link>
              </div>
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
