import { ArrowLeft, Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { BRAND } from '../../data/brand';
import { formatIdr } from '../../lib/currency';
import { useCart } from '../../state/cart';
import type { PaymentMethod } from '../../types/cart';
import type { IdrAmount } from '../../types/catalog';

interface MockPaymentViewProps {
  readonly orderCode: string;
  readonly method: PaymentMethod;
  readonly totalIdr: IdrAmount;
}

function MockQrisSvg() {
  const cells: Array<{ x: number; y: number }> = [];
  const size = 15;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const inCorner =
        (r < 4 && c < 4) || (r < 4 && c >= size - 4) || (r >= size - 4 && c < 4);
      if (inCorner) {
        continue;
      }
      if ((r * 7 + c * 11 + r * c) % 3 === 0) {
        cells.push({ x: c, y: r });
      }
    }
  }

  return (
    <svg
      viewBox="0 0 150 150"
      className="h-36 w-36 border border-[#1A2C5E] bg-[#FFFFFF] p-2"
      role="img"
      aria-label="Static mock QRIS preview card"
    >
      <rect x="0" y="0" width="38" height="38" fill="#1A2C5E" />
      <rect x="6" y="6" width="26" height="26" fill="#FFFFFF" />
      <rect x="12" y="12" width="14" height="14" fill="#1A2C5E" />

      <rect x="112" y="0" width="38" height="38" fill="#1A2C5E" />
      <rect x="118" y="6" width="26" height="26" fill="#FFFFFF" />
      <rect x="124" y="12" width="14" height="14" fill="#1A2C5E" />

      <rect x="0" y="112" width="38" height="38" fill="#1A2C5E" />
      <rect x="6" y="118" width="26" height="26" fill="#FFFFFF" />
      <rect x="12" y="124" width="14" height="14" fill="#1A2C5E" />

      {cells.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x * 10}
          y={cell.y * 10}
          width="8"
          height="8"
          fill="#1A2C5E"
        />
      ))}
    </svg>
  );
}

export function MockPaymentView({ orderCode, method, totalIdr }: MockPaymentViewProps) {
  const { setPaymentMethod, returnToBag, clearCart } = useCart();
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  const handleCopy = async () => {
    const accountText = BRAND.demoPayment.accountNumber.replace(/\s+/g, '');
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(accountText);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
    window.setTimeout(() => setCopyStatus('idle'), 1800);
  };

  return (
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto bg-[#FFFFFF] p-5 text-[#1A2C5E]">
      <div className="border border-[#1A2C5E] bg-[#FBE773] p-3.5 text-[#1A2C5E]">
        <p className="font-mono-meta text-xs font-semibold uppercase tracking-[0.16em]">
          {BRAND.demoPayment.badge}
        </p>
        <p className="mt-1 text-xs leading-relaxed">
          {BRAND.demoPayment.notice}
        </p>
      </div>

      <div className="font-mono-meta flex items-center justify-between border-b border-[var(--color-border)] pb-3 text-xs">
        <span className="text-[var(--color-ink-muted)]">Order Ref</span>
        <span className="font-semibold text-[#1A2C5E]">{orderCode}</span>
      </div>

      <div className="flex items-baseline justify-between">
        <span className="font-mono-meta text-xs uppercase text-[var(--color-ink-muted)]">
          Total Due
        </span>
        <span className="font-mono-meta text-2xl font-semibold text-[#1A2C5E]">
          {formatIdr(totalIdr)}
        </span>
      </div>

      <div
        className="grid grid-cols-2 border border-[#1A2C5E]"
        role="group"
        aria-label="Payment method"
      >
        <button
          type="button"
          aria-pressed={method === 'bca-transfer'}
          onClick={() => setPaymentMethod('bca-transfer')}
          className={`font-mono-meta py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
            method === 'bca-transfer'
              ? 'bg-[#1A2C5E] text-[#FFFFFF]'
              : 'bg-[#FFFFFF] text-[#1A2C5E] hover:bg-[#F4F4F2]'
          }`}
        >
          Bank Transfer
        </button>
        <button
          type="button"
          aria-pressed={method === 'qris-mock'}
          onClick={() => setPaymentMethod('qris-mock')}
          className={`font-mono-meta border-l border-[#1A2C5E] py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
            method === 'qris-mock'
              ? 'bg-[#1A2C5E] text-[#FFFFFF]'
              : 'bg-[#FFFFFF] text-[#1A2C5E] hover:bg-[#F4F4F2]'
          }`}
        >
          Mock QRIS
        </button>
      </div>

      {method === 'bca-transfer' ? (
        <div className="space-y-3 border border-[#1A2C5E] bg-[#F4F4F2] p-4">
          <div className="font-mono-meta text-xs font-medium uppercase tracking-[0.12em] text-[var(--color-ink-muted)]">
            {BRAND.demoPayment.bankName}
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-meta text-lg font-semibold tracking-wider text-[#1A2C5E]">
              {BRAND.demoPayment.accountNumber}
            </span>
            <button
              type="button"
              onClick={() => {
                void handleCopy();
              }}
              className="font-mono-meta inline-flex items-center gap-1 border border-[#1A2C5E] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium uppercase text-[#1A2C5E] transition-colors hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
            >
              {copyStatus === 'copied' ? (
                <>
                  <Check className="h-3 w-3" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : copyStatus === 'failed' ? (
                <span>Copy failed</span>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <p className="text-xs text-[var(--color-ink-muted)]">
            Account Name: {BRAND.demoPayment.accountHolder}
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 border border-[#1A2C5E] bg-[#F4F4F2] p-5 text-center">
          <span className="font-mono-meta text-xs font-semibold uppercase tracking-[0.14em] text-[#1A2C5E]">
            {BRAND.demoPayment.qrisMerchant}
          </span>
          <MockQrisSvg />
          <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
            NMID: {BRAND.demoPayment.qrisNmid} · Test Preview
          </p>
        </div>
      )}

      <div className="mt-auto space-y-2 pt-3">
        <button
          type="button"
          onClick={returnToBag}
          className="font-mono-meta inline-flex w-full items-center justify-center gap-2 border border-[#1A2C5E] bg-[#FFFFFF] py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#1A2C5E] transition-colors hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Bag</span>
        </button>
        <button
          type="button"
          onClick={clearCart}
          className="font-mono-meta w-full py-2 text-xs uppercase tracking-[0.1em] text-[var(--color-ink-muted)] underline underline-offset-4 hover:text-[#1A2C5E]"
        >
          Reset Demo Bag
        </button>
      </div>
    </div>
  );
}
