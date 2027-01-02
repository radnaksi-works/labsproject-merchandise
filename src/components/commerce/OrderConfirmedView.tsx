import { Check, CheckCircle2, Copy } from 'lucide-react';
import { useState } from 'react';
import { formatIdr } from '../../lib/currency';
import { useCart } from '../../state/cart';
import { useOverlay } from '../../state/overlay';
import { useStorefront } from '../../state/storefront';
import type { CartLine, CheckoutCustomer, MidtransMode } from '../../types/cart';
import { idr, type IdrAmount } from '../../types/catalog';

interface OrderConfirmedViewProps {
  readonly orderCode: string;
  readonly totalIdr: IdrAmount;
  readonly customer: CheckoutCustomer;
  readonly paidViaLabel: string;
  readonly mode: MidtransMode;
  readonly items: readonly CartLine[];
}

export function OrderConfirmedView({
  orderCode,
  totalIdr,
  customer,
  paidViaLabel,
  mode,
  items,
}: OrderConfirmedViewProps) {
  const { getProductBySlug } = useStorefront();
  const { returnToBag } = useCart();
  const { closeOverlay } = useOverlay();
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  const handleCopySummary = async () => {
    const lines = items.map((line) => {
      const product = getProductBySlug(line.productSlug);
      return `- ${product ? product.name : line.productSlug} (${line.size}) x${line.quantity}`;
    });
    const summary = [
      `WISPERIA PO 1 Order Receipt (${mode === 'midtrans-live' ? 'LIVE' : 'PREVIEW'})`,
      `Order Ref: ${orderCode}`,
      `Buyer: ${customer.fullName} (${customer.phone})`,
      `Fulfillment: ${customer.fulfillment === 'pickup' ? 'Self-pickup (school or venue)' : 'Self-booked courier'}`,
      `Paid Via: ${paidViaLabel}`,
      `Total: ${formatIdr(totalIdr)}`,
      ...lines,
    ].join('\n');

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(summary);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
    window.setTimeout(() => setCopyStatus('idle'), 1800);
  };

  const handleFinish = () => {
    returnToBag();
    closeOverlay();
  };

  return (
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto bg-[#FFFFFF] p-5 text-[#1A2C5E]">
      <div className="border border-[#1A2C5E] bg-[#FBE773] p-4 text-[#1A2C5E]">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <p className="font-mono-meta text-xs font-semibold">
            {mode === 'midtrans-live'
              ? 'Payment confirmed'
              : 'Payment confirmed · Sandbox preview'}
          </p>
        </div>
        <p className="mt-2 text-xs leading-relaxed">
          {mode === 'midtrans-live'
            ? 'Your WISPERIA PO 1 order is recorded. Keep your Order Ref below for pickup or courier verification.'
            : 'Simulated Midtrans settlement completed. This shows the confirmation screen buyers receive once live keys are connected.'}
        </p>
      </div>

      <dl className="space-y-2 border border-[var(--color-border)] bg-[#F4F4F2] p-4 text-xs">
        <div className="font-mono-meta flex justify-between gap-3">
          <dt className="text-[var(--color-ink-muted)]">Order ref</dt>
          <dd className="font-semibold text-[#1A2C5E]">{orderCode}</dd>
        </div>
        <div className="font-mono-meta flex justify-between gap-3">
          <dt className="text-[var(--color-ink-muted)]">Payment</dt>
          <dd className="font-medium text-[#1A2C5E]">{paidViaLabel}</dd>
        </div>
        <div className="font-mono-meta flex justify-between gap-3">
          <dt className="text-[var(--color-ink-muted)]">Total paid</dt>
          <dd className="font-semibold text-[#1A2C5E]">{formatIdr(totalIdr)}</dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-[var(--color-border)] pt-2">
          <dt className="text-[var(--color-ink-muted)]">Buyer</dt>
          <dd className="text-right font-medium text-[#1A2C5E]">{customer.fullName}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-[var(--color-ink-muted)]">Contact</dt>
          <dd className="font-mono-meta text-right text-[#1A2C5E]">{customer.phone}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-[var(--color-ink-muted)]">Fulfillment</dt>
          <dd className="text-right font-medium text-[#1A2C5E]">
            {customer.fulfillment === 'pickup'
              ? 'Self-pickup (school or venue)'
              : 'Self-booked courier'}
          </dd>
        </div>
        {customer.pickupNote ? (
          <div className="flex justify-between gap-3">
            <dt className="text-[var(--color-ink-muted)]">Note</dt>
            <dd className="text-right text-[#1A2C5E]">{customer.pickupNote}</dd>
          </div>
        ) : null}
      </dl>

      <div className="space-y-2 border border-[var(--color-border)] p-4">
        <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
          Items ordered
        </p>
        <ul className="divide-y divide-[var(--color-border)] text-xs">
          {items.map((line) => {
            const product = getProductBySlug(line.productSlug);
            const label = product ? product.name : line.productSlug;
            const lineTotal = idr((product ? product.retailPriceIdr : 0) * line.quantity);
            return (
              <li
                key={`${line.productSlug}-${line.size}`}
                className="flex items-center justify-between gap-2 py-2"
              >
                <span className="truncate font-medium text-[#1A2C5E]">
                  {label} · {line.size} × {line.quantity}
                </span>
                <span className="font-mono-meta shrink-0 font-medium text-[#1A2C5E]">
                  {formatIdr(lineTotal)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
        {customer.fulfillment === 'pickup'
          ? 'Show your Order Ref at the LABSPROJECT 2027 pickup desk when PO 1 distribution opens.'
          : 'When PO 1 is ready, our committee will share the pickup time window and school pin via @labs.project so you can book your courier with this Order Ref.'}
      </p>

      <div className="mt-auto space-y-2 pt-2">
        <button
          type="button"
          onClick={() => {
            void handleCopySummary();
          }}
          className="inline-flex h-10 w-full items-center justify-center gap-2 border border-[var(--color-border-hover)] bg-[#FFFFFF] text-xs font-medium text-[#1A2C5E] transition-colors duration-150 hover:border-[#1A2C5E] hover:bg-[#F4F4F2]"
        >
          {copyStatus === 'copied' ? (
            <>
              <Check className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>Receipt copied</span>
            </>
          ) : copyStatus === 'failed' ? (
            <span>Copy failed</span>
          ) : (
            <>
              <Copy className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>Copy order receipt</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleFinish}
          className="h-12 w-full border border-[#1A2C5E] bg-[#1A2C5E] text-sm font-medium text-[#FFFFFF] transition-colors duration-150 hover:bg-[#FBE773] hover:text-[#1A2C5E]"
        >
          Done · Back to store
        </button>
      </div>
    </div>
  );
}
