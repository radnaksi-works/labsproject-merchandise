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
      className="h-36 w-36 border p-2"
      style={{
        backgroundColor: '#FFFFFF',
        borderColor: 'var(--color-border-strong)',
      }}
      role="img"
      aria-label="Static mock QRIS preview card"
    >
      <rect x="0" y="0" width="38" height="38" fill="#18223A" />
      <rect x="6" y="6" width="26" height="26" fill="#FFFFFF" />
      <rect x="12" y="12" width="14" height="14" fill="#18223A" />

      <rect x="112" y="0" width="38" height="38" fill="#18223A" />
      <rect x="118" y="6" width="26" height="26" fill="#FFFFFF" />
      <rect x="124" y="12" width="14" height="14" fill="#18223A" />

      <rect x="0" y="112" width="38" height="38" fill="#18223A" />
      <rect x="6" y="118" width="26" height="26" fill="#FFFFFF" />
      <rect x="12" y="124" width="14" height="14" fill="#18223A" />

      {cells.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x * 10}
          y={cell.y * 10}
          width="8"
          height="8"
          fill="#18223A"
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
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-5">
      <div
        className="border-2 p-3"
        style={{
          borderColor: 'var(--color-accent-magenta)',
          backgroundColor: 'var(--color-canvas-alt)',
        }}
      >
        <p className="font-mono-meta text-xs font-semibold uppercase tracking-widest text-[var(--color-ink)]">
          {BRAND.demoPayment.badge}
        </p>
        <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--color-ink)' }}>
          {BRAND.demoPayment.notice}
        </p>
      </div>

      <div
        className="font-mono-meta flex items-center justify-between border-b pb-3 text-xs"
        style={{ borderColor: 'var(--color-border)' }}
      >
        <span style={{ color: 'var(--color-ink-muted)' }}>Order Ref</span>
        <span className="font-semibold">{orderCode}</span>
      </div>

      <div className="flex items-baseline justify-between">
        <span className="font-mono-meta text-xs uppercase" style={{ color: 'var(--color-ink-muted)' }}>
          Total Due
        </span>
        <span className="font-mono-meta text-2xl font-bold tabular-nums">
          {formatIdr(totalIdr)}
        </span>
      </div>

      <div
        className="grid grid-cols-2 border"
        style={{ borderColor: 'var(--color-border-strong)' }}
        role="group"
        aria-label="Payment method"
      >
        <button
          type="button"
          aria-pressed={method === 'bca-transfer'}
          onClick={() => setPaymentMethod('bca-transfer')}
          className="font-mono-meta py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors"
          style={{
            backgroundColor:
              method === 'bca-transfer' ? 'var(--color-ink)' : 'var(--color-canvas)',
            color: method === 'bca-transfer' ? 'var(--color-canvas)' : 'var(--color-ink)',
          }}
        >
          Bank Transfer
        </button>
        <button
          type="button"
          aria-pressed={method === 'qris-mock'}
          onClick={() => setPaymentMethod('qris-mock')}
          className="font-mono-meta border-l py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors"
          style={{
            borderColor: 'var(--color-border-strong)',
            backgroundColor:
              method === 'qris-mock' ? 'var(--color-ink)' : 'var(--color-canvas)',
            color: method === 'qris-mock' ? 'var(--color-canvas)' : 'var(--color-ink)',
          }}
        >
          Mock QRIS
        </button>
      </div>

      {method === 'bca-transfer' ? (
        <div
          className="space-y-3 border p-4"
          style={{
            borderColor: 'var(--color-border-strong)',
            backgroundColor: '#FFFFFF',
          }}
        >
          <div className="font-mono-meta text-xs uppercase" style={{ color: 'var(--color-accent-cobalt)' }}>
            {BRAND.demoPayment.bankName}
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-meta text-lg font-bold tracking-wider tabular-nums">
              {BRAND.demoPayment.accountNumber}
            </span>
            <button
              type="button"
              onClick={() => {
                void handleCopy();
              }}
              className="font-mono-meta inline-flex items-center gap-1 border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-2.5 py-1 text-xs font-medium uppercase text-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-[var(--color-canvas)]"
            >
              {copyStatus === 'copied' ? (
                <>
                  <Check className="h-3 w-3" aria-hidden="true" />
                  Copied
                </>
              ) : copyStatus === 'failed' ? (
                <span>Copy failed</span>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  Copy
                </>
              )}
            </button>
          </div>
          <p className="text-xs" style={{ color: 'var(--color-ink-muted)' }}>
            Account Name: {BRAND.demoPayment.accountHolder}
          </p>
        </div>
      ) : (
        <div
          className="flex flex-col items-center gap-3 border p-5 text-center"
          style={{
            borderColor: 'var(--color-border-strong)',
            backgroundColor: '#FFFFFF',
          }}
        >
          <span
            className="font-mono-meta text-xs font-semibold uppercase tracking-widest"
            style={{ color: 'var(--color-accent-cobalt)' }}
          >
            {BRAND.demoPayment.qrisMerchant}
          </span>
          <MockQrisSvg />
          <p className="font-mono-meta text-xs" style={{ color: 'var(--color-ink-muted)' }}>
            NMID: {BRAND.demoPayment.qrisNmid} · Test Preview
          </p>
        </div>
      )}

      <div className="mt-auto space-y-2 pt-3">
        <button
          type="button"
          onClick={returnToBag}
          className="font-mono-meta inline-flex w-full items-center justify-center gap-2 border py-2.5 text-xs font-semibold uppercase tracking-wider"
          style={{ borderColor: 'var(--color-border-strong)' }}
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Bag
        </button>
        <button
          type="button"
          onClick={clearCart}
          className="font-mono-meta w-full py-2 text-xs uppercase underline"
          style={{ color: 'var(--color-ink-muted)' }}
        >
          Reset Demo Bag
        </button>
      </div>
    </div>
  );
}
