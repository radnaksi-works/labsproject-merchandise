import { ArrowUpRight, Clock, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import { formatIdr } from '../../lib/currency';
import { useCart } from '../../state/cart';
import { useOverlay } from '../../state/overlay';
import { useStorefront } from '../../state/storefront';
import { idr } from '../../types/catalog';
import { CheckoutFormView } from './CheckoutFormView';
import { MidtransPaymentView } from './MidtransPaymentView';
import { OrderConfirmedView } from './OrderConfirmedView';

export function CartDrawer() {
  const { config, getProductBySlug } = useStorefront();
  const { overlay, closeOverlay } = useOverlay();
  const {
    state,
    subtotalIdr,
    totalCount,
    updateQty,
    removeItem,
    openCustomerForm,
    resumePendingOrder,
    dismissPendingOrder,
  } = useCart();
  const dialogRef = useRef<HTMLDivElement>(null);
  const isOpen = overlay.kind === 'cart';

  useDialogFocus(isOpen, dialogRef);

  if (!isOpen) {
    return null;
  }

  const showingSavedPending =
    state.checkout.step === 'bag' && state.lines.length === 0 && state.pendingOrder !== null;

  const drawerHeading =
    state.checkout.step === 'customer-form'
      ? 'Checkout details'
      : state.checkout.step === 'midtrans-payment' || showingSavedPending
        ? 'Midtrans payment'
        : state.checkout.step === 'confirmed'
          ? 'Order receipt'
          : `Your bag (${totalCount})`;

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
        <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-[#FFFFFF] px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-[var(--color-ink-muted)]" strokeWidth={1.5} aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[#1A2C5E]">
              {drawerHeading}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeOverlay}
            className="inline-flex h-8 w-8 items-center justify-center border border-[var(--color-border-hover)] bg-[#FFFFFF] text-[#1A2C5E] transition-colors duration-150 hover:border-[#1A2C5E] hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
            aria-label="Close bag"
          >
            <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        {state.checkout.step === 'customer-form' ? (
          <CheckoutFormView initialCustomer={state.checkout.draftCustomer} />
        ) : state.checkout.step === 'midtrans-payment' ? (
          <MidtransPaymentView
            orderCode={state.checkout.orderCode}
            totalIdr={state.checkout.totalIdr}
            customer={state.checkout.customer}
            mode={state.checkout.mode}
            channel={state.checkout.channel}
            vaBank={state.checkout.vaBank}
            items={state.checkout.items}
            redirectUrl={state.checkout.redirectUrl}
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
        ) : showingSavedPending && state.pendingOrder ? (
          <MidtransPaymentView
            orderCode={state.pendingOrder.orderCode}
            totalIdr={state.pendingOrder.totalIdr}
            customer={state.pendingOrder.customer}
            mode="midtrans-live"
            channel="qris"
            vaBank="mandiri"
            items={state.pendingOrder.items}
            redirectUrl={state.pendingOrder.redirectUrl}
          />
        ) : state.lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <p className="text-lg font-semibold text-[#1A2C5E]">
              Your bag is empty
            </p>
            <p className="max-w-xs text-sm leading-relaxed text-[var(--color-ink-muted)]">
              Pick a size on any WISPERIA garment to add it here. Your bag stays saved in this browser.
            </p>
            <Link
              to="/katalog"
              onClick={closeOverlay}
              className="inline-flex h-11 items-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] px-6 text-sm font-medium text-[#FFFFFF] transition-colors duration-150 hover:bg-[#FBE773] hover:text-[#1A2C5E]"
            >
              <span>Browse products</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <>
            {state.pendingOrder ? (
              <div className="border-b border-[#1A2C5E] bg-[#FBE773] px-5 py-3 text-xs text-[#1A2C5E]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-mono-meta font-semibold">
                    <Clock className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    <span>Unpaid order {state.pendingOrder.orderCode}</span>
                  </div>
                  <span className="font-mono-meta font-semibold">
                    {formatIdr(state.pendingOrder.totalIdr)}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={resumePendingOrder}
                    className="font-medium underline underline-offset-4 hover:opacity-80"
                  >
                    Resume or check status
                  </button>
                  <button
                    type="button"
                    onClick={dismissPendingOrder}
                    className="opacity-75 underline underline-offset-4 hover:opacity-100"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ) : null}

            <ul className="flex-1 divide-y divide-[var(--color-border)] overflow-y-auto px-5">
              {state.lines.map((line) => {
                const product = getProductBySlug(line.productSlug);
                if (!product) {
                  return null;
                }
                const thumb = product.images[0];
                const lineTotal = idr(product.retailPriceIdr * line.quantity);
                return (
                  <li
                    key={`${line.productSlug}-${line.size}`}
                    className="flex gap-4 py-4"
                  >
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center border border-[var(--color-border)] bg-[#F4F4F2] p-2">
                      <img
                        src={thumb.src}
                        alt={thumb.alt}
                        className="max-h-full w-full object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.08)]"
                      />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-medium text-[#1A2C5E]">
                            {product.name}
                          </h3>
                          <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                            Size {line.size} · {formatIdr(product.retailPriceIdr)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(line.productSlug, line.size)}
                          className="p-1 text-[var(--color-ink-muted)] transition-colors duration-150 hover:text-[#1A2C5E]"
                          aria-label={`Remove ${product.name} size ${line.size}`}
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="inline-flex items-center border border-[var(--color-border-hover)]">
                          <button
                            type="button"
                            onClick={() =>
                              updateQty(line.productSlug, line.size, line.quantity - 1)
                            }
                            className="inline-flex h-8 w-8 items-center justify-center bg-[#FFFFFF] text-[#1A2C5E] transition-colors duration-150 hover:bg-[#F4F4F2]"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                          </button>
                          <span className="font-mono-meta min-w-8 text-center text-xs font-medium text-[#1A2C5E]">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQty(line.productSlug, line.size, line.quantity + 1)
                            }
                            className="inline-flex h-8 w-8 items-center justify-center bg-[#FFFFFF] text-[#1A2C5E] transition-colors duration-150 hover:bg-[#F4F4F2]"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                          </button>
                        </div>
                        <span className="font-mono-meta text-xs font-medium text-[#1A2C5E]">
                          {formatIdr(lineTotal)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="space-y-3 border-t border-[var(--color-border)] bg-[#F4F4F2] p-5">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-medium text-[var(--color-ink-muted)]">
                  Subtotal
                </span>
                <span className="font-mono-meta text-xl font-semibold text-[#1A2C5E]">
                  {formatIdr(subtotalIdr)}
                </span>
              </div>
              <p className="text-xs text-[var(--color-ink-muted)]">
                {config.poOpen
                  ? 'Midtrans checkout with QRIS, Bank VA, and E-Wallet. Self-pickup or self-booked courier.'
                  : config.poClosedMessage}
              </p>
              <button
                type="button"
                disabled={!config.poOpen}
                onClick={() => openCustomerForm()}
                className="inline-flex h-12 w-full items-center justify-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] text-sm font-medium text-[#FFFFFF] transition-colors duration-150 hover:bg-[#FBE773] hover:text-[#1A2C5E] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>{config.poOpen ? 'Proceed to checkout' : 'Pre-order closed'}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
