import { ArrowUpRight, ChevronDown, ChevronUp, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SIZE_CHARTS } from '../../data/sizeCharts';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import { formatIdr } from '../../lib/currency';
import { useCart } from '../../state/cart';
import { useOverlay } from '../../state/overlay';
import { useStorefront } from '../../state/storefront';
import type { SizeCode } from '../../types/catalog';
import { SizeChartTable } from './SizeChartTable';

export function ProductDetailModal() {
  const { config, getProductBySlug } = useStorefront();
  const { overlay, closeOverlay, openCart } = useOverlay();
  const { addItem } = useCart();
  const dialogRef = useRef<HTMLDivElement>(null);

  const product =
    overlay.kind === 'product' ? (getProductBySlug(overlay.productSlug) ?? null) : null;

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
    const soldOutSet = new Set(product.soldOutSizes ?? []);
    const firstAvailable =
      product.sizes.find((s) => !soldOutSet.has(s) && s === 'M') ??
      product.sizes.find((s) => !soldOutSet.has(s)) ??
      product.sizes[0];
    setSelectedSize(firstAvailable);
  }, [product]);

  if (!product) {
    return null;
  }

  const activeImage = product.images[imageIndex] ?? product.images[0];
  const sizeChart = SIZE_CHARTS[product.silhouette];
  const soldOutSet = new Set(product.soldOutSizes ?? []);
  const isProductSoldOut =
    Boolean(product.soldOut) || product.sizes.every((s) => soldOutSet.has(s));
  const selectedSizeUnavailable =
    !config.poOpen || isProductSoldOut || soldOutSet.has(selectedSize);

  const handleAddToCart = () => {
    if (selectedSizeUnavailable) {
      return;
    }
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
        className="absolute inset-0 bg-[#1A2C5E]/50"
        onClick={closeOverlay}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-4xl flex-col overflow-y-auto border border-[#1A2C5E] bg-[#FFFFFF] text-[#1A2C5E] sm:h-auto sm:max-h-[90vh] md:h-[min(640px,88vh)] md:overflow-hidden">
        <div className="sticky top-0 z-10 flex shrink-0 items-center justify-between border-b border-[var(--color-border)] bg-[#FFFFFF] px-4 py-3 sm:px-6">
          <span className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
            {product.index} · {product.category} · {product.fitLabel}
          </span>
          <button
            type="button"
            onClick={closeOverlay}
            className="inline-flex h-8 w-8 items-center justify-center border border-[var(--color-border-hover)] bg-[#FFFFFF] text-[#1A2C5E] transition-colors duration-150 hover:border-[#1A2C5E] hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
            aria-label="Close product details"
          >
            <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:min-h-0 md:flex-1 md:grid-cols-12">
          <div className="flex flex-col justify-between border-b border-[var(--color-border)] bg-[#F4F4F2] p-6 md:col-span-6 md:overflow-hidden md:border-b-0 md:border-r">
            {product.images.length > 1 ? (
              <div className="mb-4 flex items-center justify-center gap-2">
                {product.images.map((img, idx) => {
                  const isActive = idx === imageIndex;
                  return (
                    <button
                      key={`${img.view}-${idx}`}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setImageIndex(idx)}
                      className={`h-8 border px-4 text-xs font-medium capitalize transition-colors duration-150 ${
                        isActive
                          ? 'border-[#1A2C5E] bg-[#1A2C5E] text-[#FFFFFF]'
                          : 'border-[var(--color-border-hover)] bg-[#FFFFFF] text-[#1A2C5E] hover:border-[#1A2C5E]'
                      }`}
                    >
                      {img.view}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="font-mono-meta mb-4 text-center text-xs text-[var(--color-ink-muted)]">
                Front print only
              </p>
            )}

            <div className="flex flex-1 items-center justify-center py-4">
              <img
                src={activeImage.src}
                alt={activeImage.alt}
                className="max-h-64 w-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.08)] sm:max-h-80"
              />
            </div>
          </div>

          <div className="flex flex-col gap-5 p-6 md:col-span-6 md:overflow-y-auto">
            <div className="space-y-1">
              <h2
                id="product-modal-title"
                className="text-2xl font-semibold text-[#1A2C5E]"
              >
                {product.name}
              </h2>
              <p className="font-mono-meta text-xl font-medium text-[#1A2C5E]">
                {formatIdr(product.retailPriceIdr)}
              </p>
            </div>

            <dl className="grid grid-cols-1 gap-2 border-y border-[var(--color-border)] py-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-xs text-[var(--color-ink-muted)]">Color</dt>
                <dd className="text-right font-medium text-[#1A2C5E]">{product.colorLabel}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-xs text-[var(--color-ink-muted)]">Fit</dt>
                <dd className="text-right font-medium text-[#1A2C5E]">{product.fitLabel}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-xs text-[var(--color-ink-muted)]">Fabric</dt>
                <dd className="text-right font-medium text-[#1A2C5E]">{product.fabric}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-xs text-[var(--color-ink-muted)]">Craft</dt>
                <dd className="text-right font-medium text-[#1A2C5E]">{product.craftMethod}</dd>
              </div>
            </dl>

            <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
              {product.artworkNote}
            </p>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#1A2C5E]">Select size</span>
                <span className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                  {isProductSoldOut ? 'Sold out' : `Selected: ${selectedSize}`}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const isSizeSoldOut = isProductSoldOut || soldOutSet.has(size);
                  const active = size === selectedSize && !isSizeSoldOut;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={isSizeSoldOut}
                      aria-pressed={active}
                      onClick={() => setSelectedSize(size)}
                      className={`font-mono-meta h-10 min-w-11 border px-3 text-xs font-medium transition-colors duration-150 ${
                        isSizeSoldOut
                          ? 'cursor-not-allowed border-[var(--color-border)] bg-[#F4F4F2] text-[var(--color-ink-muted)] line-through opacity-60'
                          : active
                            ? 'border-[#1A2C5E] bg-[#1A2C5E] text-[#FFFFFF]'
                            : 'border-[var(--color-border-hover)] bg-[#FFFFFF] text-[#1A2C5E] hover:border-[#1A2C5E]'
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
              disabled={selectedSizeUnavailable}
              onClick={handleAddToCart}
              className="h-12 w-full border border-[#1A2C5E] bg-[#1A2C5E] text-sm font-medium text-[#FFFFFF] transition-colors duration-150 hover:bg-[#FBE773] hover:text-[#1A2C5E] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isProductSoldOut ? (
                'Sold out'
              ) : !config.poOpen ? (
                'Pre-order closed'
              ) : (
                <>
                  Add to bag ·{' '}
                  <span className="font-mono-meta">{formatIdr(product.retailPriceIdr)}</span>
                </>
              )}
            </button>

            <div className="border-t border-[var(--color-border)] pt-4">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setShowChart((prev) => !prev)}
                  className="flex flex-1 items-center justify-between py-1 text-xs font-medium text-[#1A2C5E]"
                  aria-expanded={showChart}
                >
                  <span>Size chart in cm</span>
                  {showChart ? (
                    <ChevronUp className="h-4 w-4 text-[var(--color-ink-muted)]" strokeWidth={1.5} aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-[var(--color-ink-muted)]" strokeWidth={1.5} aria-hidden="true" />
                  )}
                </button>
                <Link
                  to="/size-guide"
                  onClick={closeOverlay}
                  className="inline-flex shrink-0 items-center gap-1 text-xs text-[var(--color-ink-muted)] underline underline-offset-4 hover:text-[#1A2C5E]"
                >
                  <span>Full guide</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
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
