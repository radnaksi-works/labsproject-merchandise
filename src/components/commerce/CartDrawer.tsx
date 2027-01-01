import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { PRODUCT_BY_SLUG } from '../../data/products';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import { formatIdr } from '../../lib/currency';
import { useCart } from '../../state/cart';
import { useOverlay } from '../../state/overlay';
import { idr } from '../../types/catalog';
import { CheckoutFormView } from './CheckoutFormView';
import { MidtransPaymentView } from './MidtransPaymentView';
import { OrderConfirmedView } from './OrderConfirmedView';

export function CartDrawer() {
  const { overlay, closeOverlay } = useOverlay();
  const { state, subtotalIdr, totalCount, updateQty, removeItem, openCustomerForm } =
    useCart();
  const dialogRef = useRef<HTMLDivElement>(null);
  const isOpen = overlay.kind === 'cart';

  useDialogFocus(isOpen, dialogRef);

  if (!isOpen) {
    return null;
  }

  const drawerHeading =
    state.checkout.step === 'customer-form'
      ? 'Checkout Details'
      : state.checkout.step === 'midtrans-payment'
        ? 'Midtrans Payment'
        : state.checkout.step === 'confirmed'
          ? 'Order Receipt'
          : `Your Bag (${totalCount})`;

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
        className="absolute inset-0 bg-[#1A2C5E]/50"
        onClick={closeOverlay}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#1A2C5E] bg-[#FFFFFF] text-[#1A2C5E]">
        <div className="flex items-center justify-between border-b border-[#1A2C5E] bg-[#FBE773] px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-[#1A2C5E]" aria-hidden="true" />
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1A2C5E]">
              {drawerHeading}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeOverlay}
            className="inline-flex h-8 w-8 items-center justify-center border border-[#1A2C5E] bg-[#FFFFFF] text-[#1A2C5E] transition-colors hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
            aria-label="Close bag"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {state.checkout.step === 'customer-form' ? (
          <CheckoutFormView />
        ) : state.checkout.step === 'midtrans-payment' ? (
          <MidtransPaymentView
            orderCode={state.checkout.orderCode}
            totalIdr={state.checkout.totalIdr}
            customer={state.checkout.customer}
            mode={state.checkout.mode}
            channel={state.checkout.channel}
            vaBank={state.checkout.vaBank}
          />
        ) : state.checkout.step === 'confirmed' ? (
          <OrderConfirmedView
            orderCode={state.checkout.orderCode}
            totalIdr={state.checkout.totalIdr}
            customer={state.checkout.customer}
            paidViaLabel={state.checkout.paidViaLabel}
            mode={state.checkout.mode}
            items={state.checkout.items}
          />
        ) : state.lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 p-8 text-center">
            <p className="text-xl font-semibold uppercase tracking-[0.1em] text-[#1A2C5E]">
              Your bag is empty.
            </p>
            <p className="max-w-xs text-sm font-light leading-relaxed text-[var(--color-ink-muted)]">
              Pick a size on any WISPERIA garment to add it here. Your bag stays saved in this browser.
            </p>
            <Link
              to="/katalog"
              onClick={closeOverlay}
              className="border border-[#1A2C5E] bg-[#1A2C5E] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF] transition-colors hover:bg-[#FBE773] hover:text-[#1A2C5E]"
            >
              Browse Products ↗
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-[var(--color-border)] overflow-y-auto px-5">
              {state.lines.map((line) => {
                const product = PRODUCT_BY_SLUG[line.productSlug];
                const thumb = product.images[0];
                const lineTotal = idr(product.retailPriceIdr * line.quantity);
                return (
                  <li
                    key={`${line.productSlug}-${line.size}`}
                    className="flex gap-3.5 py-4"
                  >
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center border border-[var(--color-border)] bg-[#F4F4F2] p-2">
                      <img
                        src={thumb.src}
                        alt={thumb.alt}
                        className="max-h-full w-full object-contain drop-shadow-[0_2px_6px_rgba(26,44,94,0.12)]"
                      />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-semibold uppercase tracking-[0.04em] text-[#1A2C5E]">
                            {product.name}
                          </h3>
                          <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                            Size {line.size} · {formatIdr(product.retailPriceIdr)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(line.productSlug, line.size)}
                          className="p-1 text-[#1A2C5E]/60 transition-colors hover:text-[#1A2C5E]"
                          aria-label={`Remove ${product.name} size ${line.size}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#1A2C5E]">
                          <button
                            type="button"
                            onClick={() =>
                              updateQty(line.productSlug, line.size, line.quantity - 1)
                            }
                            className="bg-[#FFFFFF] p-1.5 text-[#1A2C5E] transition-colors hover:bg-[#F4F4F2]"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <span className="font-mono-meta min-w-[2rem] text-center text-xs font-semibold text-[#1A2C5E]">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQty(line.productSlug, line.size, line.quantity + 1)
                            }
                            className="bg-[#FFFFFF] p-1.5 text-[#1A2C5E] transition-colors hover:bg-[#F4F4F2]"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                        <span className="font-mono-meta text-xs font-semibold text-[#1A2C5E]">
                          {formatIdr(lineTotal)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="space-y-3 border-t border-[#1A2C5E] bg-[#F4F4F2] p-5">
              <div className="flex items-baseline justify-between">
                <span className="font-mono-meta text-xs uppercase tracking-[0.14em] text-[#1A2C5E]">
                  Subtotal
                </span>
                <span className="font-mono-meta text-xl font-semibold text-[#1A2C5E]">
                  {formatIdr(subtotalIdr)}
                </span>
              </div>
              <p className="text-xs font-light text-[var(--color-ink-muted)]">
                Midtrans checkout with QRIS, Bank VA, and E-Wallet. Self-pickup or buyer-arranged courier.
              </p>
              <button
                type="button"
                onClick={openCustomerForm}
                className="w-full border border-[#1A2C5E] bg-[#1A2C5E] py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF] transition-colors hover:bg-[#FBE773] hover:text-[#1A2C5E]"
              >
                Proceed to Checkout ↗
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
