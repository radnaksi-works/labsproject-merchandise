import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  QrCode,
  RefreshCw,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { formatIdr } from '../../lib/currency';
import { fetchMidtransOrderStatus } from '../../lib/midtrans';
import { getSafeMidtransRedirectUrl } from '../../lib/pendingOrderStorage';
import { useCart } from '../../state/cart';
import { useOverlay } from '../../state/overlay';
import { useStorefront } from '../../state/storefront';
import type {
  CartLine,
  CheckoutCustomer,
  MidtransChannel,
  MidtransMode,
  MidtransVaBank,
} from '../../types/cart';
import { idr, type IdrAmount } from '../../types/catalog';

interface MidtransPaymentViewProps {
  readonly orderCode: string;
  readonly totalIdr: IdrAmount;
  readonly customer: CheckoutCustomer;
  readonly mode: MidtransMode;
  readonly channel: MidtransChannel;
  readonly vaBank: MidtransVaBank;
  readonly items: readonly CartLine[];
  readonly redirectUrl?: string;
}

interface VaBankConfig {
  readonly id: MidtransVaBank;
  readonly label: string;
  readonly prefix: string;
  readonly companyCode?: string;
}

const VA_BANK_BY_ID: Record<MidtransVaBank, VaBankConfig> = {
  mandiri: { id: 'mandiri', label: 'Mandiri', prefix: '70012', companyCode: '70012' },
  bni: { id: 'bni', label: 'BNI VA', prefix: '98801' },
  bri: { id: 'bri', label: 'BRI VA', prefix: '26215' },
  permata: { id: 'permata', label: 'Permata', prefix: '85780' },
};

const VA_BANKS: readonly VaBankConfig[] = [
  VA_BANK_BY_ID.mandiri,
  VA_BANK_BY_ID.bni,
  VA_BANK_BY_ID.bri,
  VA_BANK_BY_ID.permata,
];

function MidtransQrisSvg() {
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
      className="h-36 w-36 border border-[var(--color-border)] bg-[#FFFFFF] p-2"
      role="img"
      aria-label="Midtrans sandbox QRIS preview code"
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

export function MidtransPaymentView({
  orderCode,
  totalIdr,
  customer,
  mode,
  channel,
  vaBank,
  items,
  redirectUrl,
}: MidtransPaymentViewProps) {
  const { getProductBySlug } = useStorefront();
  const {
    setMidtransChannel,
    setMidtransVaBank,
    completeOrder,
    openCustomerForm,
    dismissPendingOrder,
  } = useCart();
  const { closeOverlay } = useOverlay();
  const [selectedWallet, setSelectedWallet] = useState<'GoPay' | 'ShopeePay'>('GoPay');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  const handleCopyText = async (value: string) => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(value);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
    window.setTimeout(() => setCopyStatus('idle'), 1800);
  };

  if (mode === 'midtrans-live') {
    const safeRedirectUrl = getSafeMidtransRedirectUrl(redirectUrl);

    const handleCheckStatus = async () => {
      setIsCheckingStatus(true);
      setStatusFeedback(null);
      try {
        const result = await fetchMidtransOrderStatus(orderCode);
        if (!result.ok) {
          setStatusFeedback(result.message);
          return;
        }
        if (result.paymentStatus === 'paid') {
          completeOrder(
            orderCode,
            customer,
            result.paymentMethod,
            'midtrans-live',
            items,
            totalIdr,
          );
          return;
        }
        if (result.paymentStatus === 'failed') {
          setStatusFeedback(
            'This payment has expired or been cancelled. Dismiss it below to place a new order.',
          );
          return;
        }
        setStatusFeedback(
          'Still awaiting payment confirmation. Finish your transfer via Midtrans, then check again.',
        );
      } finally {
        setIsCheckingStatus(false);
      }
    };

    return (
      <div className="flex flex-1 flex-col gap-5 overflow-y-auto bg-[#FFFFFF] p-5 text-[#1A2C5E]">
        <div className="border border-[#1A2C5E] bg-[#FBE773] p-4 text-[#1A2C5E]">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <p className="font-mono-meta text-xs font-semibold">
              Payment pending · Midtrans
            </p>
          </div>
          <p className="mt-2 text-xs leading-relaxed">
            Your order is saved in this browser for 24 hours while awaiting Midtrans settlement. Complete your QRIS, Virtual Account, or e-wallet payment, then click Check payment status below.
          </p>
        </div>

        <dl className="space-y-2 border border-[var(--color-border)] bg-[#F4F4F2] p-4 text-xs">
          <div className="font-mono-meta flex justify-between gap-3">
            <dt className="text-[var(--color-ink-muted)]">Order ref</dt>
            <dd className="font-semibold text-[#1A2C5E]">{orderCode}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-[var(--color-ink-muted)]">Buyer</dt>
            <dd className="truncate text-right font-medium text-[#1A2C5E]">{customer.fullName}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-[var(--color-ink-muted)]">Fulfillment</dt>
            <dd className="text-right font-medium text-[#1A2C5E]">
              {customer.fulfillment === 'pickup' ? 'Self-pickup' : 'Self-booked courier'}
            </dd>
          </div>
          <div className="flex items-baseline justify-between border-t border-[var(--color-border)] pt-2">
            <dt className="text-[var(--color-ink-muted)]">Total due</dt>
            <dd className="font-mono-meta text-xl font-semibold text-[#1A2C5E]">
              {formatIdr(totalIdr)}
            </dd>
          </div>
        </dl>

        <div className="space-y-2 border border-[var(--color-border)] p-4">
          <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
            Reserved items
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

        <div className="mt-auto space-y-2 pt-2">
          {statusFeedback ? (
            <div
              role="status"
              className="border border-[var(--color-border-hover)] bg-[#F4F4F2] px-4 py-3 text-xs leading-relaxed text-[#1A2C5E]"
            >
              {statusFeedback}
            </div>
          ) : null}

          {safeRedirectUrl ? (
            <a
              href={safeRedirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 w-full items-center justify-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] text-sm font-medium text-[#FFFFFF] transition-colors duration-150 hover:bg-[#FBE773] hover:text-[#1A2C5E]"
            >
              <span>Open Midtrans payment page</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            </a>
          ) : null}

          <button
            type="button"
            disabled={isCheckingStatus}
            onClick={() => {
              void handleCheckStatus();
            }}
            className={
              safeRedirectUrl
                ? 'inline-flex h-10 w-full items-center justify-center gap-2 border border-[#1A2C5E] bg-[#FFFFFF] text-xs font-medium text-[#1A2C5E] transition-colors duration-150 hover:bg-[#FBE773] disabled:opacity-60'
                : 'inline-flex h-12 w-full items-center justify-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] text-sm font-medium text-[#FFFFFF] transition-colors duration-150 hover:bg-[#FBE773] hover:text-[#1A2C5E] disabled:opacity-60'
            }
          >
            <RefreshCw className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>{isCheckingStatus ? 'Checking status' : 'Check payment status'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              void handleCopyText(orderCode);
            }}
            className="inline-flex h-10 w-full items-center justify-center gap-2 border border-[var(--color-border-hover)] bg-[#FFFFFF] text-xs font-medium text-[#1A2C5E] transition-colors duration-150 hover:border-[#1A2C5E] hover:bg-[#F4F4F2]"
          >
            {copyStatus === 'copied' ? (
              <>
                <Check className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>Order ref copied</span>
              </>
            ) : copyStatus === 'failed' ? (
              <span>Copy failed</span>
            ) : (
              <>
                <Copy className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>Copy order ref</span>
              </>
            )}
          </button>

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={closeOverlay}
              className="py-1 text-xs text-[var(--color-ink-muted)] underline underline-offset-4 hover:text-[#1A2C5E]"
            >
              Keep browsing
            </button>
            <button
              type="button"
              onClick={dismissPendingOrder}
              className="py-1 text-xs text-[var(--color-ink-muted)] underline underline-offset-4 hover:text-[#1A2C5E]"
            >
              Dismiss &amp; start new order
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeBank = VA_BANK_BY_ID[vaBank];
  const numericOrderSuffix = orderCode.replace(/\D/g, '').padEnd(8, '0').slice(-8);
  const mockVaNumber = `${activeBank.prefix} ${numericOrderSuffix.slice(0, 4)} ${numericOrderSuffix.slice(4, 8)}`;

  const handleSimulateSuccess = () => {
    const label =
      channel === 'qris'
        ? 'Midtrans QRIS'
        : channel === 'va'
          ? `Midtrans ${activeBank.label}`
          : `Midtrans ${selectedWallet}`;
    completeOrder(orderCode, customer, label, 'midtrans-preview', items, totalIdr);
  };

  return (
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto bg-[#FFFFFF] p-5 text-[#1A2C5E]">
      <div className="border border-[var(--color-border)] bg-[#F4F4F2] p-4 text-[#1A2C5E]">
        <p className="font-mono-meta text-xs font-medium">
          Midtrans Snap · Sandbox preview
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-muted)]">
          Interactive checkout preview. No real funds are charged until live Midtrans keys are active.
        </p>
      </div>

      <div className="space-y-2 border-b border-[var(--color-border)] pb-4">
        <div className="font-mono-meta flex items-center justify-between text-xs">
          <span className="text-[var(--color-ink-muted)]">Order ref</span>
          <span className="font-semibold text-[#1A2C5E]">{orderCode}</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-[var(--color-ink-muted)]">Buyer</span>
          <span className="truncate font-medium text-[#1A2C5E]">{customer.fullName}</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-[var(--color-ink-muted)]">Fulfillment</span>
          <span className="font-medium text-[#1A2C5E]">
            {customer.fulfillment === 'pickup' ? 'Self-pickup' : 'Self-booked courier'}
          </span>
        </div>
        <div className="flex items-baseline justify-between pt-2">
          <span className="text-xs text-[var(--color-ink-muted)]">Total due</span>
          <span className="font-mono-meta text-2xl font-semibold text-[#1A2C5E]">
            {formatIdr(totalIdr)}
          </span>
        </div>
      </div>

      <div
        className="grid grid-cols-3 border border-[var(--color-border-hover)]"
        role="group"
        aria-label="Midtrans payment channel"
      >
        <button
          type="button"
          aria-pressed={channel === 'qris'}
          onClick={() => setMidtransChannel('qris')}
          className={`inline-flex h-10 items-center justify-center gap-2 text-xs font-medium transition-colors duration-150 ${
            channel === 'qris'
              ? 'bg-[#1A2C5E] text-[#FFFFFF]'
              : 'bg-[#FFFFFF] text-[#1A2C5E] hover:bg-[#F4F4F2]'
          }`}
        >
          <QrCode className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>QRIS</span>
        </button>
        <button
          type="button"
          aria-pressed={channel === 'va'}
          onClick={() => setMidtransChannel('va')}
          className={`inline-flex h-10 items-center justify-center gap-2 border-l border-[var(--color-border-hover)] text-xs font-medium transition-colors duration-150 ${
            channel === 'va'
              ? 'bg-[#1A2C5E] text-[#FFFFFF]'
              : 'bg-[#FFFFFF] text-[#1A2C5E] hover:bg-[#F4F4F2]'
          }`}
        >
          <Wallet className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>Bank VA</span>
        </button>
        <button
          type="button"
          aria-pressed={channel === 'ewallet'}
          onClick={() => setMidtransChannel('ewallet')}
          className={`inline-flex h-10 items-center justify-center gap-2 border-l border-[var(--color-border-hover)] text-xs font-medium transition-colors duration-150 ${
            channel === 'ewallet'
              ? 'bg-[#1A2C5E] text-[#FFFFFF]'
              : 'bg-[#FFFFFF] text-[#1A2C5E] hover:bg-[#F4F4F2]'
          }`}
        >
          <Smartphone className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>E-Wallet</span>
        </button>
      </div>

      {channel === 'qris' ? (
        <div className="flex flex-col items-center gap-3 border border-[var(--color-border)] bg-[#F4F4F2] p-5 text-center">
          <div className="space-y-1">
            <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
              Instant verification · QRIS
            </p>
            <p className="text-xs font-semibold text-[#1A2C5E]">
              LABSPROJECT 2027 WISPERIA
            </p>
          </div>
          <MidtransQrisSvg />
          <p className="max-w-xs text-xs leading-relaxed text-[var(--color-ink-muted)]">
            Scan using BCA mobile, myBCA, GoPay, OVO, DANA, or Livin&apos;. Payment confirms automatically through Midtrans.
          </p>
        </div>
      ) : channel === 'va' ? (
        <div className="space-y-3 border border-[var(--color-border)] bg-[#F4F4F2] p-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {VA_BANKS.map((bank) => {
              const active = bank.id === activeBank.id;
              return (
                <button
                  key={bank.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMidtransVaBank(bank.id)}
                  className={`font-mono-meta h-8 border text-xs font-medium transition-colors duration-150 ${
                    active
                      ? 'border-[#1A2C5E] bg-[#1A2C5E] text-[#FFFFFF]'
                      : 'border-[var(--color-border-hover)] bg-[#FFFFFF] text-[#1A2C5E] hover:border-[#1A2C5E]'
                  }`}
                >
                  {bank.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-2 border border-[var(--color-border)] bg-[#FFFFFF] p-4">
            <span className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
              {activeBank.label} Virtual Account (sandbox)
            </span>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-meta text-base font-semibold text-[#1A2C5E]">
                {mockVaNumber}
              </span>
              <button
                type="button"
                onClick={() => {
                  void handleCopyText(mockVaNumber.replace(/\s+/g, ''));
                }}
                className="inline-flex h-8 items-center gap-1 border border-[var(--color-border-hover)] bg-[#FFFFFF] px-3 text-xs font-medium text-[#1A2C5E] transition-colors duration-150 hover:border-[#1A2C5E] hover:bg-[#1A2C5E] hover:text-[#FFFFFF]"
              >
                {copyStatus === 'copied' ? (
                  <>
                    <Check className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : copyStatus === 'failed' ? (
                  <span>Failed</span>
                ) : (
                  <>
                    <Copy className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            {activeBank.companyCode ? (
              <p className="font-mono-meta text-xs text-[var(--color-ink-muted)]">
                Biller code: {activeBank.companyCode}
              </p>
            ) : null}
          </div>

          <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
            BCA mobile and myBCA users can pay directly via the QRIS tab or transfer via BI-FAST.
          </p>
        </div>
      ) : (
        <div className="space-y-3 border border-[var(--color-border)] bg-[#F4F4F2] p-4">
          <div className="grid grid-cols-2 gap-2">
            {(['GoPay', 'ShopeePay'] as const).map((wallet) => {
              const active = selectedWallet === wallet;
              return (
                <button
                  key={wallet}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedWallet(wallet)}
                  className={`h-10 border text-xs font-medium transition-colors duration-150 ${
                    active
                      ? 'border-[#1A2C5E] bg-[#1A2C5E] text-[#FFFFFF]'
                      : 'border-[var(--color-border-hover)] bg-[#FFFFFF] text-[#1A2C5E] hover:border-[#1A2C5E]'
                  }`}
                >
                  {wallet}
                </button>
              );
            })}
          </div>
          <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
            In live Midtrans Snap, selecting {selectedWallet} opens an instant app redirect or scannable QR code with automatic settlement.
          </p>
        </div>
      )}

      <div className="mt-auto space-y-2 pt-2">
        <button
          type="button"
          onClick={handleSimulateSuccess}
          className="inline-flex h-12 w-full items-center justify-center gap-2 border border-[#1A2C5E] bg-[#1A2C5E] text-sm font-medium text-[#FFFFFF] transition-colors duration-150 hover:bg-[#FBE773] hover:text-[#1A2C5E]"
        >
          <span>Simulate paid via Midtrans</span>
          <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => openCustomerForm(customer)}
          className="inline-flex h-10 w-full items-center justify-center gap-2 border border-[var(--color-border-hover)] bg-[#FFFFFF] text-xs font-medium text-[#1A2C5E] transition-colors duration-150 hover:border-[#1A2C5E] hover:bg-[#F4F4F2]"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>Edit buyer details</span>
        </button>
      </div>
    </div>
  );
}
