import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { PRODUCT_BY_SLUG } from '../../data/products';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import { formatIdr } from '../../lib/currency';
import { useCart } from '../../state/cart';
import { useOverlay } from '../../state/overlay';
import { idr } from '../../types/catalog';
import { MockPaymentView } from './MockPaymentView';

export function CartDrawer() {
  const { overlay, closeOverlay } = useOverlay();
  const { state, subtotalIdr, totalCount, updateQty, removeItem, startMockCheckout } =
    useCart();
  const dialogRef = useRef<HTMLDivElement>(null);
  const isOpen = overlay.kind === 'cart';

  useDialogFocus(isOpen, dialogRef);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      ref={dialogRef}
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      tabIndex={-1}
    >
      <div
        className="absolute inset-0 bg-[#18223A]/50"
        onClick={closeOverlay}
        aria-hidden="true"
      />

      <div
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l"
        style={{
          backgroundColor: 'var(--color-canvas)',
          borderColor: 'var(--color-border-strong)',
        }}
      >
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--color-border-strong)' }}
        >
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <h2 className="font-mono-meta text-xs font-semibold uppercase tracking-[0.12em]">
              {state.checkout.step === 'mock-payment'
                ? 'Demo Checkout'
                : `Your Bag (${totalCount})`}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeOverlay}
            className="inline-flex h-8 w-8 items-center justify-center border border-[var(--color-border-strong)] bg-[var(--color-canvas)] text-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-[var(--color-canvas)]"
            aria-label="Close bag"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {state.checkout.step === 'mock-payment' ? (
          <MockPaymentView
            orderCode={state.checkout.orderCode}
            method={state.checkout.method}
            totalIdr={state.checkout.totalIdr}
          />
        ) : state.lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <p className="font-serif-editorial text-3xl italic" style={{ color: 'var(--color-accent-cobalt)' }}>
              Your bag is empty.
            </p>
            <p className="max-w-xs text-sm" style={{ color: 'var(--color-ink-muted)' }}>
              Pick a size on any WISPERIA garment to add it here. Your bag stays saved in this browser.
            </p>
            <Link
              to="/katalog"
              onClick={closeOverlay}
              className="font-display border border-[var(--color-border-strong)] bg-[var(--color-accent-magenta)] px-6 py-3 text-xl font-bold uppercase tracking-wider text-[var(--color-ink)]"
            >
              Browse Products ↗
            </Link>
          </div>
        ) : (
          <>
            <ul
              className="flex-1 divide-y overflow-y-auto px-5"
              style={{ borderColor: 'var(--color-border)' }}
            >
              {state.lines.map((line) => {
                const product = PRODUCT_BY_SLUG[line.productSlug];
                const thumb = product.images[0];
                const lineTotal = idr(product.retailPriceIdr * line.quantity);
                return (
                  <li
                    key={`${line.productSlug}-${line.size}`}
                    className="flex gap-3 py-4"
                    style={{ borderColor: 'var(--color-border)' }}
                  >
                    <div
                      className="dots-mat flex h-20 w-20 shrink-0 items-center justify-center border p-1.5"
                      style={{ borderColor: 'var(--color-border)' }}
                    >
                      <img
                        src={thumb.src}
                        alt={thumb.alt}
                        className="max-h-full w-full object-contain drop-shadow-[0_1px_4px_rgba(24,34,58,0.12)]"
                      />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-grotesk truncate text-sm font-semibold">
                            {product.name}
                          </h3>
                          <p className="font-mono-meta text-xs" style={{ color: 'var(--color-ink-muted)' }}>
                            Size {line.size} · {formatIdr(product.retailPriceIdr)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(line.productSlug, line.size)}
                          className="p-1 opacity-60 hover:opacity-100"
                          aria-label={`Remove ${product.name} size ${line.size}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="inline-flex items-center border" style={{ borderColor: 'var(--color-border-strong)' }}>
                          <button
                            type="button"
                            onClick={() =>
                              updateQty(line.productSlug, line.size, line.quantity - 1)
                            }
                            className="p-1.5 hover:bg-[var(--color-canvas-alt)]"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <span className="font-mono-meta min-w-[2rem] text-center text-xs font-semibold tabular-nums">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQty(line.productSlug, line.size, line.quantity + 1)
                            }
                            className="p-1.5 hover:bg-[var(--color-canvas-alt)]"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                        <span className="font-mono-meta text-xs font-semibold tabular-nums">
                          {formatIdr(lineTotal)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div
              className="space-y-3 border-t p-5"
              style={{
                borderColor: 'var(--color-border-strong)',
                backgroundColor: 'var(--color-canvas-alt)',
              }}
            >
              <div className="flex items-baseline justify-between">
                <span className="font-mono-meta text-xs uppercase tracking-wider">Subtotal</span>
                <span className="font-mono-meta text-xl font-bold tabular-nums">
                  {formatIdr(subtotalIdr)}
                </span>
              </div>
              <p className="text-xs" style={{ color: 'var(--color-ink-muted)' }}>
                Static preview checkout with Bank Transfer and mock QRIS instructions.
              </p>
              <button
                type="button"
                onClick={startMockCheckout}
                className="font-display w-full border border-[var(--color-border-strong)] bg-[var(--color-accent-magenta)] py-3.5 text-xl font-bold uppercase tracking-wider text-[var(--color-ink)] transition-opacity hover:opacity-90"
              >
                Proceed to Demo Checkout ↗
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
